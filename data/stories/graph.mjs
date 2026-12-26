// Write a story's graph as keasy writes it, without keasy's stack: `npm run graph -- <story> <example>`,
// where <example> is the story's folder in a keasy checkout (`infra/dev/examples/<story>`) after its
// `fetch.sh` has run. The graph lands in public/stories/<story>/graph/, the files the page attaches.
//
// The steps are keasy's own run (`runInto`, web/src/lib/fossil/run.ts): fossil opens the program,
// describes its sources on a DuckDB, compiles its plan, and `@kanzo-tech/graphar/write` writes the
// plan's tables as GraphAr on the same DuckDB. Two things differ, and neither reaches the graph:
//
// - The engine is DuckDB's native binding rather than DuckDB-WASM, with each answer handed over as
//   Arrow (the community `nanoarrow` extension's `to_arrow_ipc`), as the page's engine answers.
// - The program reads its connection (`@<name>/…`) from a local HTTP server over <example>, since
//   fossil reads http(s) with no credential; the shape document is handed over as keasy hands over
//   the documents it keeps. keasy's own stack reads the same files from its bucket.
//
// What would reverse it: a keasy that exports a graph from the command line, which is this script.

import { DuckDBInstance } from "@duckdb/node-api";
import { initFossilStorage } from "@fossil-lang/storage";
import { initFossilWasm, open } from "@fossil-lang/wasm";
import { initWriter, write } from "@kanzo-tech/graphar/write";
import { tableFromIPC } from "apache-arrow";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const [story, example] = process.argv.slice(2);
if (!story || !example) {
  console.error("usage: npm run graph -- <story> <keasy example folder>");
  process.exit(2);
}
const root = path.resolve(example);
const site = path.resolve(import.meta.dirname, "../..");
const out = path.join(site, "public/stories", story, "graph");
const wasm = (p) => fs.readFileSync(path.join(site, "node_modules", p));
await initFossilWasm(wasm("@fossil-lang/wasm/pkg/fossil_wasm_bg.wasm"));
await initFossilStorage(
  wasm("@fossil-lang/storage/pkg/fossil_storage_wasm_bg.wasm"),
);
await initWriter(wasm("@kanzo-tech/graphar/pkg/graphar_rdf_wasm_bg.wasm"));

// The example's folder over HTTP, on a port of the system's choosing.
const server = http.createServer((req, res) => {
  const file = path.join(
    root,
    decodeURIComponent(new URL(req.url, "http://x").pathname),
  );
  if (
    !file.startsWith(root) ||
    !fs.existsSync(file) ||
    fs.statSync(file).isDirectory()
  ) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-length": fs.statSync(file).size });
  fs.createReadStream(file).pipe(res);
});
await new Promise((ready) => server.listen(0, "127.0.0.1", ready));
const base = `http://127.0.0.1:${server.address().port}/`;

// DuckDB reads and writes a bare name under the process's directory, as the page's engine does
// under its own: the writer's chunks pass through here on their way to `put`.
const work = fs.mkdtempSync(
  path.join(fs.realpathSync("/tmp"), `${story}-graph-`),
);
process.chdir(work);
const db = await DuckDBInstance.create(":memory:");
const connection = await db.connect();
for (const q of [
  "INSTALL httpfs",
  "LOAD httpfs",
  "INSTALL nanoarrow FROM community",
  "LOAD nanoarrow",
])
  await connection.run(q);
const ipc = async (sql) =>
  (await connection.runAndReadAll(`SELECT ipc FROM to_arrow_ipc((${sql}))`))
    .getRowObjectsJS()
    .map((row) => new Uint8Array(row.ipc));
const READS = /^(select|with|from|values|describe|summarize|pragma|show)\b/i;
const engine = {
  async query(sql) {
    const body = sql.trim().replace(/;\s*$/, "");
    if (!READS.test(body)) {
      await connection.run(sql);
      return tableFromIPC([]);
    }
    const batches = await ipc(body);
    if (batches.length) return tableFromIPC(batches);
    // An empty answer carries no batch, so its schema is read off one row of NULLs, then dropped.
    return tableFromIPC(
      await ipc(
        `SELECT q.* FROM (SELECT 1) AS one LEFT JOIN (${body}) AS q ON true`,
      ),
    ).slice(0, 0);
  },
  async registerFileBuffer(name, bytes) {
    fs.writeFileSync(path.join(work, name), bytes);
  },
  async copyFileToBuffer(name) {
    return new Uint8Array(fs.readFileSync(path.join(work, name)));
  },
  async dropFiles(names) {
    for (const name of names)
      fs.rmSync(path.join(work, name), { force: true, recursive: true });
  },
};

try {
  const script = fs.readFileSync(path.join(root, "mapping.fossil"), "utf8");
  const [, name] = /"@([^"/]+)\//.exec(script) ?? [];
  const local = (text) => text.replaceAll(`"@${name}/`, `"${base}`);
  const shapes = `${base}shapes/shapes.shex`;
  const program = await open("run.fossil", {
    host: { connections: async () => ({}), credentials: async () => [] },
    text: local(script),
    documents: {
      [shapes]: fs.readFileSync(path.join(root, "shapes.shex"), "utf8"),
    },
  });
  const { undescribed } = await program.describe({
    engine,
    options: { depth: "types" },
  });
  if (undescribed[0]) throw new Error(JSON.stringify(undescribed, null, 1));
  const plan = await program.compile();
  program.close();
  const named = plan.shapes.find((s) => s.syntax);
  fs.rmSync(out, { recursive: true, force: true });
  await write(
    engine,
    async (file, bytes) => {
      fs.mkdirSync(path.dirname(path.join(out, file)), { recursive: true });
      fs.writeFileSync(path.join(out, file), bytes);
    },
    { shapes: { syntax: named.syntax, text: named.text }, tables: plan },
    { name: "graph" },
  );
  console.log(`graph: ${path.relative(site, out)}`);
} finally {
  server.close();
  fs.rmSync(work, { recursive: true, force: true });
}

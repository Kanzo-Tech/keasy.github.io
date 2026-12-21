#!/bin/sh
# Downloads the story's source files into raw/ and checks each against the sha256 in sources.csv.
#
# The files are not committed (the census table alone is 19 MB); the manifest is. A mismatch means
# the INE changed what it serves since the figures were last computed: nothing is rebuilt on top of
# it until someone reads what changed and updates the row on purpose. What would reverse this: a
# source that serves the same data with different bytes on every request (timestamps, key order),
# where a hash says nothing; then the check moves to the parsed rows.
set -eu
cd "$(dirname "$0")"
mkdir -p raw
tail -n +2 sources.csv | while IFS= read -r line; do
  file=$(printf '%s' "$line" | cut -d, -f1)
  url=$(printf '%s' "$line" | cut -d, -f2)
  want=$(printf '%s' "$line" | awk -F, '{print $NF}')
  curl -sSfL -A "Mozilla/5.0" "$url" -o "raw/$file"
  got=$( (sha256sum "raw/$file" 2>/dev/null || shasum -a 256 "raw/$file") | cut -d' ' -f1)
  if [ "$got" != "$want" ]; then
    echo "raw/$file: sha256 $got, sources.csv says $want — the source changed" >&2
    exit 1
  fi
  echo "raw/$file ok"
done

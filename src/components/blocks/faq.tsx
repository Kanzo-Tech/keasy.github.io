import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/ui";
import { cn } from "@/lib/utils";

const CATEGORIES_EN = [
  {
    title: "Product",
    questions: [
      {
        question: "What is Keasy?",
        answer:
          "Keasy is a visual data exploration platform with AI. Connect your data, and every column gets a chart you can filter with a click. Follow relationships in a graph or on a map, ask questions in plain words, build dashboards and check your data against quality rules.",
      },
      {
        question: "Who is Keasy for?",
        answer:
          "For the people who know the data best — analysts, researchers, operations and domain experts — who want answers without waiting on an engineering team.",
      },
      {
        question: "Do I need to know SQL, SPARQL or RDF?",
        answer:
          "No. You pick, click and ask. Keasy writes the queries behind the scenes; open standards are there for portability, not as homework.",
      },
    ],
  },
  {
    title: "Data & security",
    questions: [
      {
        question: "Where does my data live?",
        answer:
          "Where it already is. Keasy connects to your storage with credentials scoped to what it needs, and mapping runs in your browser, so files are not copied to our servers.",
      },
      {
        question: "How does the AI work, and what does it see?",
        answer:
          "Every answer is a query over what is in view, shown with its result. Keasy itself never holds a model key: requests go through an AI gateway, each one tied to your organization.",
      },
      {
        question: "Can several teams or organizations use it?",
        answer:
          "Yes. Each organization has its own workspace, and people get reader, editor or admin roles. Your instance can also wear your own branding.",
      },
      {
        question: "How does Keasy check data quality?",
        answer:
          "You write rules once (SHACL) and Keasy shows every record that breaks them, over all your data or just the part you have selected.",
      },
    ],
  },
  {
    title: "Getting started",
    questions: [
      {
        question: "How can I try Keasy?",
        answer:
          "Book a demo and we will walk you through it on data like yours, and talk about how Keasy fits your team.",
      },
    ],
  },
];

const CATEGORIES_ES: typeof CATEGORIES_EN = [
  {
    title: "Producto",
    questions: [
      {
        question: "¿Qué es Keasy?",
        answer:
          "Keasy es una plataforma de exploración visual de datos con IA. Conecta tus datos y cada columna tiene un gráfico que filtras con un clic. Sigue las relaciones en un grafo o en un mapa, pregunta con tus palabras, monta paneles y comprueba tus datos con reglas de calidad.",
      },
      {
        question: "¿Para quién es Keasy?",
        answer:
          "Para quien mejor conoce los datos (analistas, investigadores, operaciones y expertos de cada dominio) y quiere respuestas sin esperar a un equipo de ingeniería.",
      },
      {
        question: "¿Necesito saber SQL, SPARQL o RDF?",
        answer:
          "No. Eliges, pulsas y preguntas. Keasy escribe las consultas por detrás; los estándares abiertos están para que todo sea portable, no como deberes.",
      },
    ],
  },
  {
    title: "Datos y seguridad",
    questions: [
      {
        question: "¿Dónde viven mis datos?",
        answer:
          "Donde ya están. Keasy se conecta a tu almacenamiento con credenciales limitadas a lo que necesita, y el mapping se ejecuta en tu navegador, así que los ficheros no se copian a nuestros servidores.",
      },
      {
        question: "¿Cómo funciona la IA y qué ve?",
        answer:
          "Cada respuesta es una consulta sobre lo que tienes a la vista, mostrada con su resultado. Keasy nunca guarda una clave de modelo: las peticiones pasan por una pasarela de IA, cada una ligada a tu organización.",
      },
      {
        question: "¿Pueden usarlo varios equipos u organizaciones?",
        answer:
          "Sí. Cada organización tiene su propio espacio, y las personas tienen roles de lector, editor o administrador. Tu instancia puede llevar también tu propia marca.",
      },
      {
        question: "¿Cómo comprueba Keasy la calidad de los datos?",
        answer:
          "Escribes las reglas una vez (SHACL) y Keasy muestra cada registro que las incumple, sobre todos tus datos o solo sobre la parte que has seleccionado.",
      },
    ],
  },
  {
    title: "Primeros pasos",
    questions: [
      {
        question: "¿Cómo puedo probar Keasy?",
        answer:
          "Pide una demo y te lo enseñamos con datos como los tuyos, y hablamos de cómo encaja Keasy en tu equipo.",
      },
    ],
  },
];

const COPY = {
  en: {
    title: "Got questions?",
    lead: "If you can't find what you're looking for, ",
    contact: "get in touch",
    categories: CATEGORIES_EN,
  },
  es: {
    title: "¿Tienes preguntas?",
    lead: "Si no encuentras lo que buscas, ",
    contact: "escríbenos",
    categories: CATEGORIES_ES,
  },
};

export const FAQ = ({
  headerTag = "h2",
  className,
  className2,
  lang = DEFAULT_LOCALE,
}: {
  headerTag?: "h1" | "h2";
  className?: string;
  className2?: string;
  lang?: Locale;
}) => {
  const { categories, ...copy } = COPY[lang];
  return (
    <section id="faq" className={cn("py-28 lg:py-32", className)}>
      <div className="container max-w-5xl">
        <div className={cn("mx-auto grid gap-16 lg:grid-cols-2", className2)}>
          <div className="space-y-4">
            {headerTag === "h1" ? (
              <h1 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
                {copy.title}
              </h1>
            ) : (
              <h2 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
                {copy.title}
              </h2>
            )}
            <p className="text-muted-foreground max-w-md leading-snug lg:mx-auto">
              {copy.lead}
              <a
                href="mailto:contact@kanzo.tech"
                className="underline underline-offset-4"
              >
                {copy.contact}
              </a>
              .
            </p>
          </div>

          <div className="grid gap-6 text-start">
            {categories.map((category, categoryIndex) => (
              <div key={category.title} className="">
                <h3 className="text-muted-foreground border-b py-4">
                  {category.title}
                </h3>
                <Accordion type="single" collapsible className="w-full">
                  {category.questions.map((item, i) => (
                    <AccordionItem key={i} value={`${categoryIndex}-${i}`}>
                      <AccordionTrigger>{item.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

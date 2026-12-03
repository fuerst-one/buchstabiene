import type { Metadata } from "next";
import Link from "next/link";
import { ContentArticle } from "@/components/Layout/ContentArticle";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Spielanleitung, Regeln & Tipps",
  description:
    "So funktioniert BuchstaBiene: Regeln, Punktewertung, Pangramme und Tipps für das tägliche deutsche Buchstabenrätsel mit sieben Buchstaben.",
  alternates: { canonical: "/spielanleitung" },
};

const faq = [
  {
    question: "Ist BuchstaBiene kostenlos?",
    answer:
      "Ja. Du kannst jedes Rätsel ohne Anmeldung kostenlos spielen. Mit einem kostenlosen Konto werden deine gefundenen Wörter gespeichert und du erscheinst in den Highscores.",
  },
  {
    question: "Wann gibt es ein neues Rätsel?",
    answer:
      "Jeden Tag um Mitternacht (deutsche Zeit) wartet eine neue Buchstabenwabe auf dich. Ältere Rätsel kannst du jederzeit über den Kalender auf der Startseite nachspielen.",
  },
  {
    question: "Zählen Umlaute und ß als eigene Buchstaben?",
    answer:
      "Ja. Ä, Ö, Ü und ß sind eigenständige Buchstaben. Ein Wort mit „ä“ lässt sich also nur bilden, wenn „ä“ in der Wabe vorkommt – „ae“ zählt nicht als Ersatz.",
  },
  {
    question: "Warum wird ein echtes Wort nicht akzeptiert?",
    answer:
      "Die Wortliste enthält gebräuchliche deutsche Wörter samt Beugungsformen, aber keine Eigennamen, Abkürzungen oder sehr seltene Fachbegriffe. Fehlt dir trotzdem ein Wort, kannst du es eingeloggt über „Wörter vorschlagen“ einreichen.",
  },
  {
    question: "Was bedeutet „Spiel gewonnen“?",
    answer:
      "Du hast die Tageswertung erreicht, sobald deine Punkte der Summe aller Lösungswörter mit höchstens sieben Buchstaben entsprechen. Danach kannst du weiter nach den restlichen, längeren Wörtern suchen.",
  },
  {
    question: "Kann ich mir die Lösungen anzeigen lassen?",
    answer:
      "Ja, unter „Lösungen“. Danach werden für dieses Rätsel allerdings keine weiteren Wörter mehr für die Highscores gewertet.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function Spielanleitung() {
  return (
    <ContentArticle
      title="Spielanleitung: So spielst du BuchstaBiene"
      lead="BuchstaBiene ist ein tägliches deutsches Worträtsel: Aus sieben Buchstaben in einer Bienenwabe bildest du so viele Wörter wie möglich."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section>
        <h2>Die Regeln</h2>
        <ul>
          <li>Jedes Wort muss mindestens vier Buchstaben lang sein.</li>
          <li>
            Der <strong>Hauptbuchstabe</strong> in der Mitte der Wabe muss in
            jedem Wort vorkommen.
          </li>
          <li>
            Du darfst nur Buchstaben aus der Wabe verwenden, jeden davon aber
            beliebig oft.
          </li>
          <li>
            Gesucht sind deutsche Wörter – auch gebeugte Formen wie Plural oder
            konjugierte Verben zählen.
          </li>
          <li>Eigennamen, Abkürzungen und Bindestrich-Wörter zählen nicht.</li>
        </ul>
      </section>

      <section>
        <h2>Punkte</h2>
        <ul>
          <li>Wörter mit vier Buchstaben bringen 1 Punkt.</li>
          <li>
            Längere Wörter bringen einen Punkt pro Buchstabe – „Bienen“ zählt
            also 6 Punkte.
          </li>
          <li>
            Ein <strong>Pangramm</strong> nutzt alle sieben Buchstaben der Wabe
            mindestens einmal und bringt 7 Bonuspunkte.
          </li>
        </ul>
        <p>
          Jedes Rätsel hat mindestens ein Pangramm. Hast du die Tageswertung
          erreicht, gilt das Spiel als gewonnen – wer alle Wörter findet, hat
          das Rätsel komplett gelöst.
        </p>
      </section>

      <section>
        <h2>Tipps für mehr Punkte</h2>
        <ul>
          <li>
            Suche zuerst nach dem Pangramm: Es bringt die meisten Punkte auf
            einmal und zeigt oft, welche Wortfamilien in der Wabe stecken.
          </li>
          <li>
            Denke in Wortfamilien: Hast du „lesen“ gefunden, probiere „Leser“,
            „Lesern“ oder „erlesen“.
          </li>
          <li>
            Nutze Endungen wie -en, -er, -ern, -est und -ung sowie Vorsilben wie
            be-, ge- und er-, wenn die Buchstaben es zulassen.
          </li>
          <li>
            Tippe auf „Zufall“, um die Wabe neu zu mischen: Eine andere
            Anordnung der Buchstaben bringt dich oft auf neue Ideen.
          </li>
          <li>
            Mach eine Pause. Mit frischem Blick fallen dir später häufig Wörter
            auf, die vorher unsichtbar waren.
          </li>
        </ul>
      </section>

      <section>
        <h2>Highscores und Wortvorschläge</h2>
        <p>
          Mit einem kostenlosen Konto werden deine Wörter auf allen Geräten
          gespeichert, und du kannst dich in den täglichen Highscores mit
          anderen messen. Fehlt ein Wort in der Wortliste oder ist eines
          fragwürdig, kannst du darüber abstimmen. So wird die Wortliste mit
          jedem Tag besser.
        </p>
      </section>

      <section>
        <h2>Häufige Fragen</h2>
        {faq.map(({ question, answer }) => (
          <div key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </section>

      <div className="flex justify-center pt-4">
        <Button asChild size="lg">
          <Link href="/spielen/heute">Heutiges Rätsel spielen</Link>
        </Button>
      </div>
    </ContentArticle>
  );
}

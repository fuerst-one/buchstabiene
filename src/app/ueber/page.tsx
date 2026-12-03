import type { Metadata } from "next";
import Link from "next/link";
import { ContentArticle } from "@/components/Layout/ContentArticle";

export const metadata: Metadata = {
  title: {
    absolute: "Über BuchstaBiene – das tägliche Worträtsel auf Deutsch",
  },
  description:
    "BuchstaBiene ist ein kostenloses tägliches Worträtsel auf Deutsch – ohne Werbung und ohne Tracking. Ein Projekt von FUERST.ONE.",
  alternates: { canonical: "/ueber" },
};

export default function Ueber() {
  return (
    <ContentArticle
      title="Über BuchstaBiene"
      lead="Ein tägliches Worträtsel auf Deutsch: kostenlos, ohne Werbung und ohne Tracking."
    >
      <section>
        <h2>Die Idee</h2>
        <p>
          Sieben Buchstaben, ein Hauptbuchstabe in der Mitte, und die Frage: Wie
          viele Wörter stecken darin? BuchstaBiene überträgt das beliebte
          Prinzip der Buchstabenwabe auf die deutsche Sprache – mit Umlauten, ß
          und all den langen Wörtern, die das Deutsche so besonders machen.
        </p>
        <p>
          Seit dem 27. November 2024 erscheint jeden Tag ein neues Rätsel. Alle
          bisherigen Rätsel bleiben über den Kalender auf der Startseite
          spielbar.
        </p>
      </section>

      <section>
        <h2>Die Wortliste</h2>
        <p>
          Grundlage ist eine Liste mit über 250.000 deutschen Wörtern und
          Wortformen. Weil keine Wortliste perfekt ist, können angemeldete
          Spielerinnen und Spieler fehlende Wörter vorschlagen und unpassende
          Wörter melden. Diese Stimmen werden geprüft und fließen in die
          Wortliste ein.
        </p>
        <p>
          Wie das Spiel funktioniert, erfährst du in der{" "}
          <Link href="/spielanleitung">Spielanleitung</Link>.
        </p>
      </section>

      <section>
        <h2>Ein Projekt von FUERST.ONE</h2>
        <p>
          BuchstaBiene wird von Alexander Fürst entwickelt und betrieben. Mehr
          über ihn und seine Arbeit findest du auf{" "}
          <a href="https://fuerst.one/de">fuerst.one</a>.
        </p>
      </section>
    </ContentArticle>
  );
}

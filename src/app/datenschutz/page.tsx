import type { Metadata } from "next";
import { ContentArticle } from "@/components/Layout/ContentArticle";

export const metadata: Metadata = {
  title: "Datenschutzerklärung",
  description:
    "Welche Daten BuchstaBiene verarbeitet: Hosting, Spielkonto, Highscores, Cookies und lokaler Speicher.",
  alternates: { canonical: "/datenschutz" },
};

export default function Datenschutz() {
  return (
    <ContentArticle
      title="Datenschutzerklärung"
      lead="Stand: Dezember 2026. Diese Erklärung gilt für das Worträtsel BuchstaBiene unter buchstabiene.fuerst.one."
    >
      <section>
        <h2>Verantwortlicher</h2>
        <p>
          Alexander Fürst
          <br />
          FUERST.ONE — Webdesign &amp; E-Commerce
          <br />
          Grombühlstraße 37, 97080 Würzburg, Deutschland
          <br />
          E-Mail: <a href="mailto:alexander@fuerst.one">alexander@fuerst.one</a>
        </p>
      </section>

      <section>
        <h2>Kurz zusammengefasst</h2>
        <ul>
          <li>Keine Werbung, keine Besucheranalyse, keine Tracking-Cookies.</li>
          <li>
            Ohne Konto bleibt dein Spielstand ausschließlich in deinem Browser.
          </li>
          <li>
            Mit Konto speichern wir E-Mail-Adresse, Benutzername, ein
            verschlüsseltes Passwort, deine gefundenen Wörter und deine
            Wortvorschläge.
          </li>
          <li>
            Dein Benutzername und deine Punktzahl erscheinen in den Highscores.
          </li>
        </ul>
      </section>

      <section>
        <h2>Hosting und Zugriffsdaten</h2>
        <p>
          Die Website wird von Vercel Inc., 440 N Barranca Ave #4133, Covina, CA
          91723, USA, ausgeliefert. Beim Aufruf verarbeitet Vercel technisch
          notwendige Zugriffsdaten: IP-Adresse, aufgerufene URL, Zeitpunkt,
          Browser- und Betriebssystemangaben sowie gegebenenfalls die
          verweisende URL. Diese Daten dienen der Auslieferung, Sicherheit und
          Fehleranalyse. Rechtsgrundlage ist unser berechtigtes Interesse an
          einem sicheren und zuverlässigen Betrieb (Art. 6 Abs. 1 lit. f DSGVO).
          Mit Vercel besteht ein Vertrag zur Auftragsverarbeitung;
          Übermittlungen in die USA stützen sich auf das EU-US Data Privacy
          Framework sowie EU-Standardvertragsklauseln.
        </p>
        <p>
          Die Datenbank mit Spielkonten und Spielständen liegt auf unserem
          Server bei der Hetzner Online GmbH in Nürnberg, Deutschland. Mit
          Hetzner besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28
          DSGVO.
        </p>
      </section>

      <section>
        <h2>Spielen ohne Konto</h2>
        <p>
          Spielst du ohne Anmeldung, speichern wir deinen aktuellen Spielstand
          (Datum des Rätsels und gefundene Wörter) im lokalen Speicher
          (localStorage) deines Browsers. Diese Daten verlassen dein Gerät nicht
          und werden nicht an uns übertragen. Die Speicherung ist für die von
          dir gewünschte Funktion unbedingt erforderlich (§ 25 Abs. 2 Nr. 2
          TDDDG). Du kannst sie jederzeit über die Einstellungen deines Browsers
          löschen.
        </p>
      </section>

      <section>
        <h2>Spielkonto</h2>
        <p>
          Für ein Konto verarbeiten wir deine E-Mail-Adresse, deinen
          Benutzernamen und dein Passwort, das wir ausschließlich als
          kryptografischen Hash (bcrypt) speichern. Während du spielst,
          speichern wir zu jedem Rätsel deine gefundenen Wörter, den Zeitpunkt
          einer Lösungsanzeige sowie deine Vorschläge und Bewertungen zu
          Wörtern.
        </p>
        <p>
          Dein Benutzername wird zusammen mit Punktzahl, Anzahl gefundener
          Wörter und der Angabe, ob du die Lösungen angezeigt hast, öffentlich
          in den Highscores des jeweiligen Rätsels angezeigt. Wähle daher einen
          Benutzernamen, der nicht deinen vollen Namen enthält, wenn du das
          nicht möchtest.
        </p>
        <p>
          Rechtsgrundlage ist die Erfüllung des Nutzungsverhältnisses (Art. 6
          Abs. 1 lit. b DSGVO). Wir speichern die Daten, solange dein Konto
          besteht. Möchtest du dein Konto löschen, schreib uns eine E-Mail an
          die oben genannte Adresse. Wir löschen dann Konto, Spielstände und
          Wortbewertungen.
        </p>
      </section>

      <section>
        <h2>Cookies</h2>
        <p>
          Nur wenn du dich anmeldest, setzen wir technisch notwendige Cookies
          für die Anmeldung (Sitzungs-Token sowie ein Schutz-Token gegen
          Cross-Site-Request-Forgery). Das Sitzungs-Cookie bleibt bis zum
          Abmelden, höchstens 30 Tage, gespeichert. Diese Cookies sind für den
          Login unbedingt erforderlich und bedürfen keiner Einwilligung (§ 25
          Abs. 2 Nr. 2 TDDDG; Art. 6 Abs. 1 lit. b DSGVO). Andere Cookies
          verwenden wir nicht.
        </p>
      </section>

      <section>
        <h2>Schriften und externe Inhalte</h2>
        <p>
          Schriftarten liegen auf unserem eigenen Server. Es werden keine
          Inhalte von Drittanbietern wie Google Fonts, Werbenetzwerken oder
          Social-Media-Diensten eingebunden.
        </p>
      </section>

      <section>
        <h2>Deine Rechte</h2>
        <p>
          Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art.
          16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18),
          Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen
          auf Grundlage berechtigter Interessen (Art. 21). Wende dich dazu
          einfach per E-Mail an uns.
        </p>
        <p>
          Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde
          beschweren, zum Beispiel beim Bayerischen Landesamt für
          Datenschutzaufsicht (BayLDA), Promenade 18, 91522 Ansbach.
        </p>
      </section>

      <section>
        <h2>Weitere Informationen</h2>
        <p>
          Für die Website fuerst.one gilt deren eigene{" "}
          <a href="https://fuerst.one/de/datenschutz">Datenschutzerklärung</a>.
          Anbieterangaben findest du im{" "}
          <a href="https://fuerst.one/de/impressum">Impressum</a>.
        </p>
      </section>
    </ContentArticle>
  );
}

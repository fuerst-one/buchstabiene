import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  calendarDate,
  gameDateFromCalendar,
  gameDateString,
} from "@/lib/DateFormat";
import { Calendar } from "@/components/ui/calendar";
import { userGetPlayedGames } from "@/server/api/game";
import { redirect } from "next/navigation";
import { GLOBAL_CONFIG } from "@/config";

export const metadata: Metadata = {
  title: { absolute: "BuchstaBiene — tägliches deutsches Worträtsel" },
  description:
    "Spiele BuchstaBiene: Finde deutsche Wörter aus sieben Buchstaben. Jeden Tag wartet ein neues kostenloses Worträtsel auf dich.",
  alternates: { canonical: "https://buchstabiene.fuerst.one/" },
  robots: { index: true, follow: true },
};

export default async function Home() {
  const playedGames = await userGetPlayedGames();

  return (
    <div className="container flex h-full flex-col items-center justify-center gap-12">
      <div className="flex flex-col items-center justify-center gap-4">
        <h1 className="px-4 text-center text-2xl font-bold">
          Das tägliche Worträtsel auf Deutsch
        </h1>
        <Button asChild variant="default" size="lg">
          <Link href="/spielen/heute">Heutiges Spiel</Link>
        </Button>
        <div className="mt-4 flex flex-col items-center justify-center gap-2">
          <h2 className="text-lg font-bold">Letzte Spiele</h2>
          <Calendar
            mode="multiple"
            selected={playedGames.map(calendarDate)}
            disabled={{
              before: calendarDate(GLOBAL_CONFIG.firstGameDate),
              after: calendarDate(gameDateString()),
            }}
            onDayClick={async (date) => {
              "use server";
              redirect(`/spielen/${gameDateFromCalendar(date)}`);
            }}
          />
        </div>
      </div>
      <section className="max-w-prose space-y-3 px-4 text-white/70">
        <h2 className="text-lg font-bold text-white">So geht&apos;s</h2>
        <p>
          Jeden Tag gibt es sieben neue Buchstaben in einer Bienenwabe. Bilde
          daraus so viele deutsche Wörter wie möglich: Jedes Wort braucht
          mindestens vier Buchstaben und muss den Hauptbuchstaben in der Mitte
          enthalten. Buchstaben dürfen mehrfach vorkommen.
        </p>
        <p>
          Lange Wörter bringen mehr Punkte, und wer ein Pangramm mit allen
          sieben Buchstaben findet, bekommt einen Bonus. Kostenlos, ohne
          Werbung, ohne Anmeldung – mit Konto speicherst du deinen Fortschritt
          und trittst in den Highscores gegen andere an.
        </p>
        <p>
          <Link
            href="/spielanleitung"
            className="text-yellow-400 underline-offset-2 hover:underline"
          >
            Zur ausführlichen Spielanleitung mit Tipps
          </Link>
        </p>
      </section>
    </div>
  );
}

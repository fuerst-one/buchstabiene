import { getServerSessionUser } from "@/zustand/useServerAuth";
import Link from "next/link";
import { ReactNode } from "react";
import { Button } from "../ui/button";
import { LogoutButton } from "./LogoutButton";
import { Info } from "lucide-react";

export const _Layout = async ({ children }: { children: ReactNode }) => {
  const user = await getServerSessionUser();
  return (
    <div className="flex min-h-screen flex-col justify-stretch">
      <div className="flex h-12 items-center justify-between border-b border-white/10 px-4 py-2">
        <Link href="/" className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.png" alt="" width={32} height={32} />
          <span className="text-2xl font-bold">BuchstaBiene</span>
        </Link>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <div className="hidden text-sm lg:inline">{user.name}</div>
              {user.isAdmin && (
                <Link href="/admin">
                  <Button variant="outline" size="sm">
                    Admin
                  </Button>
                </Link>
              )}
              <LogoutButton>Logout</LogoutButton>
            </>
          ) : (
            <Link href="/login">
              <Button variant="outline" size="sm">
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
      {!user && (
        <div className="mb-6 flex items-center justify-center gap-2 border-y border-white/10 bg-white/10 px-2 py-1 text-sm">
          <Info className="inline-block size-4" />
          <span>
            <span className="font-semibold">Info:</span> Um Spiele zu speichern,
            musst du dich registrieren.
          </span>
          <Link href="/signup">
            <Button variant="link" size="sm">
              Zur Registrierung
            </Button>
          </Link>
        </div>
      )}
      <main className="container mx-auto flex h-full max-w-screen-sm flex-col items-center justify-center py-6 md:py-12">
        {children}
      </main>
      <footer className="flex items-center justify-center border-t border-white/10 px-4 py-4">
        <div className="text-center text-white/60 [&_a]:inline-block [&_a]:py-1 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-white">
          <nav
            aria-label="Weitere Seiten"
            className="mb-2 flex flex-wrap justify-center gap-x-4 text-sm"
          >
            <Link href="/spielanleitung">Spielanleitung</Link>
            <Link href="/ueber">Über BuchstaBiene</Link>
          </nav>
          <div className="mb-2 text-sm">
            &copy; {new Date().getFullYear()} Ein Projekt von{" "}
            <a href="https://fuerst.one/de">fuerst.one</a>
          </div>
          <div className="text-xs">
            <a href="https://fuerst.one/de/impressum">Impressum</a>
            {" - "}
            <Link href="/datenschutz">Datenschutz</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

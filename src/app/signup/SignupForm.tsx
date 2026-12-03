"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { signUp } from "@/server/api/auth";

export function SignupForm() {
  const [error, formAction, pending] = useActionState(signUp, undefined);
  const errorId = error ? "signup-error" : undefined;

  return (
    <form action={formAction} aria-busy={pending}>
      <CardContent>
        <div className="grid w-full items-center gap-4">
          <div className="flex flex-col space-y-1.5">
            <Label htmlFor="email">E-Mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="E-Mail"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby={errorId}
              required
            />
          </div>
          <div className="flex flex-col space-y-1.5">
            <Label htmlFor="username">Benutzername</Label>
            <Input
              id="username"
              name="username"
              type="text"
              placeholder="Benutzername"
              autoComplete="nickname"
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby={errorId}
              required
            />
          </div>
          <div className="flex flex-col space-y-1.5">
            <Label htmlFor="password">Passwort</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Passwort"
              autoComplete="new-password"
              aria-describedby={errorId}
              required
            />
          </div>
          <div className="flex flex-col space-y-1.5">
            <Label htmlFor="passwordRepeat">Passwort wiederholen</Label>
            <Input
              id="passwordRepeat"
              name="passwordRepeat"
              type="password"
              placeholder="Passwort wiederholen"
              autoComplete="new-password"
              aria-describedby={errorId}
              required
            />
          </div>
          {error && (
            <p id="signup-error" role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        <Button className="w-full" type="submit" disabled={pending}>
          {pending ? "Registrieren…" : "Registrieren"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Mit der Registrierung akzeptierst du die{" "}
          <Link href="/datenschutz" className="underline">
            Datenschutzerklärung
          </Link>
          .
        </p>
        <div className="mt-4 space-y-2 text-center text-sm">
          <Link href="/login" className="block text-blue-500 hover:underline">
            Bereits ein Konto?
          </Link>
        </div>
      </CardFooter>
    </form>
  );
}

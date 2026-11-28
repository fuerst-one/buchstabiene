"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { logIn } from "./actions";

export function LoginForm() {
  const [error, formAction, pending] = useActionState(logIn, undefined);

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
              aria-describedby={error ? "login-error" : undefined}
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
              autoComplete="current-password"
              aria-describedby={error ? "login-error" : undefined}
              required
            />
          </div>
          {error && (
            <p id="login-error" role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Button className="w-full" type="submit" disabled={pending}>
          {pending ? "Anmelden…" : "Login"}
        </Button>
        <div className="flex flex-col gap-2 text-center text-sm">
          <Link
            href="/forgot-password"
            className="block text-blue-500 hover:underline"
          >
            Passwort vergessen?
          </Link>
          <span>
            Kein Konto?{" "}
            <Link href="/signup" className="text-blue-500 hover:underline">
              Registrieren
            </Link>
          </span>
        </div>
      </CardFooter>
    </form>
  );
}

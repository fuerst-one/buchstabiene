"use server";

import { signIn } from "@/auth";
import { signInSchema } from "@/zod/auth";
import { AuthError } from "next-auth";

export async function logIn(
  _previousError: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  const credentials = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!credentials.success) {
    return "Bitte gib eine gültige E-Mail-Adresse und dein Passwort ein.";
  }

  try {
    await signIn("credentials", {
      ...credentials.data,
      redirectTo: "/spielen/heute",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return error.type === "CredentialsSignin"
        ? "E-Mail oder Passwort ist falsch. Bitte versuche es erneut."
        : "Die Anmeldung ist gerade nicht möglich. Bitte versuche es später erneut.";
    }
    // Next.js also throws for a successful redirect; let it finish navigation.
    throw error;
  }
}

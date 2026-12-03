import { z } from "zod";

export const emailSchema = z
  .string({ required_error: "E-Mail ist erforderlich" })
  .trim()
  .toLowerCase()
  .min(1, "E-Mail ist erforderlich")
  .email("Ungültige E-Mail-Adresse");

export const usernameSchema = z
  .string({ required_error: "Benutzername ist erforderlich" })
  .min(1, "Benutzername ist erforderlich")
  .regex(
    /^[a-zA-Z0-9\.\-\_]+$/,
    "Nur Buchstaben, Zahlen, Punkte, Bindestriche und Unterstriche sind erlaubt",
  );

export const passwordSchema = z
  .string({ required_error: "Passwort ist erforderlich" })
  .min(1, "Passwort ist erforderlich")
  .min(8, "Passwort muss mindestens 8 Zeichen lang sein");

export const signInSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const signUpSchema = z.object({
  email: emailSchema,
  username: usernameSchema,
  password: passwordSchema,
  passwordRepeat: passwordSchema,
});

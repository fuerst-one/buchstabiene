"use server";
import { signOut } from "@/auth";
import { db } from "@/server/db/db";
import { users } from "@/server/db/schema";
import bcrypt from "bcrypt";
import { signUpSchema } from "@/zod/auth";
import { formDataToObject } from "@/lib/formDataToObject";
import { redirect } from "next/navigation";
import { eq, or, sql } from "drizzle-orm";

const POSTGRES_UNIQUE_VIOLATION = "23505";

export const signUp = async (
  _previousError: string | undefined,
  formData: FormData,
): Promise<string | undefined> => {
  const parsed = signUpSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) {
    return parsed.error.issues[0].message;
  }
  const { email, username, password, passwordRepeat } = parsed.data;

  if (password !== passwordRepeat) {
    return "Die Passwörter stimmen nicht überein.";
  }

  const existingUser = await db.query.users.findFirst({
    where: or(eq(sql`lower(${users.email})`, email), eq(users.name, username)),
  });
  if (existingUser?.email.toLowerCase() === email) {
    return "Diese E-Mail-Adresse ist bereits registriert.";
  }
  if (existingUser) {
    return "Dieser Benutzername ist bereits vergeben.";
  }

  try {
    await db.insert(users).values({
      email,
      name: username,
      password: await hashPassword(password),
    });
  } catch (error) {
    if ((error as { code?: string }).code === POSTGRES_UNIQUE_VIOLATION) {
      return "E-Mail-Adresse oder Benutzername ist bereits vergeben.";
    }
    throw error;
  }

  redirect("/login");
};

export const logOut = async () => {
  return await signOut({ redirect: true, redirectTo: "/login" });
};

export const hashPassword = async (password: string) => {
  return bcrypt.hash(password, 10);
};

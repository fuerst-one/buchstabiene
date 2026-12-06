import "server-only";
import { db } from "@/server/db/db";
import { users as usersTable } from "@/server/db/schema";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcrypt";
import { InvalidCredentialsError, UserNotFoundError } from "@/lib/errors";

export const checkCredentials = async (email: string, password: string) => {
  // lower() also matches accounts registered before emails were normalized.
  const users = await db.query.users.findMany({
    where: eq(sql`lower(${usersTable.email})`, email.trim().toLowerCase()),
  });

  if (users.length === 0) {
    throw new UserNotFoundError();
  }

  // Legacy accounts may differ only by email case, so the password decides.
  for (const user of users) {
    if (await bcrypt.compare(password, user.password)) {
      return user;
    }
  }
  throw new InvalidCredentialsError();
};

import "server-only";
import NextAuth from "next-auth";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "@/server/db/db";
import Credentials from "next-auth/providers/credentials";
import { signInSchema } from "@/zod/auth";
import { accounts, users } from "@/server/db/schema";
import { checkCredentials } from "@/server/api/checkCredentials";
import { InvalidCredentialsError, UserNotFoundError } from "@/lib/errors";
import { ZodError } from "zod";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
  }),
  session: { strategy: "jwt" },
  callbacks: {
    session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.sub === "string" ? token.sub : "";
      }
      return session;
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      authorize: async (credentials) => {
        try {
          const { email, password } =
            await signInSchema.parseAsync(credentials);
          const user = await checkCredentials(email, password);
          return user;
        } catch (error) {
          if (
            error instanceof ZodError ||
            error instanceof UserNotFoundError ||
            error instanceof InvalidCredentialsError
          ) {
            return null;
          }
          throw error;
        }
      },
    }),
  ],
});

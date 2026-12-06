import "server-only";
import { cache } from "react";
import type { User } from "@/server/db/schema";
import { getSessionData } from "@/server/api/session";
import { NoSessionError, UnauthorizedError } from "@/lib/errors";

export type AuthSession = {
  user: Pick<User, "id" | "name" | "email" | "image" | "isAdmin">;
};

// Cached per request only, so role changes and deleted accounts apply on the
// next request instead of living on in a warm server instance.
const getServerSession = cache(getSessionData);

export const serverAdminGuard = async () => {
  const session = await getServerSession();
  if (session?.user.isAdmin !== true) {
    throw new UnauthorizedError();
  }
  return session;
};

export const serverSessionGuard = async () => {
  const session = await getServerSession();
  if (!session) {
    throw new NoSessionError();
  }
  return session;
};

export const getServerSessionUser = async () => {
  const session = await getServerSession();
  return session?.user ?? null;
};

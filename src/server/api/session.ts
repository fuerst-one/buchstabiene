import "server-only";
import { auth } from "@/auth";
import type { AuthSession } from "@/zustand/useServerAuth";
import { db } from "../db/db";

export const getSessionData = async (): Promise<AuthSession | null> => {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return null;
  }
  const user = await db.query.users.findFirst({
    columns: { id: true, name: true, email: true, image: true, isAdmin: true },
    where: (users, { eq }) => eq(users.id, userId),
  });
  if (!user) {
    return null;
  }
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      isAdmin: user.isAdmin,
    },
  };
};

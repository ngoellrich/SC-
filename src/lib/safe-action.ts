import { createSafeActionClient } from "next-safe-action";
import { auth } from "@clerk/nextjs/server";
import { db } from "./db";

export const actionClient = createSafeActionClient();

export const authedActionClient = createSafeActionClient().use(async ({ next }) => {
  const { userId, orgId } = await auth();

  if (!userId || !orgId) {
    throw new Error("Unauthorized");
  }

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: { id: true, role: true, companyId: true },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return next({ ctx: { userId, orgId, user, companyId: user.companyId } });
});

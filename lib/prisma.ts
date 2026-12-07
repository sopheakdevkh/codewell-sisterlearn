import { PrismaClient } from "@prisma/client";

declare global {
  var prisma: PrismaClient | undefined;
}

const REQUIRED_DELEGATES = [
  "user",
  "uploadedFile",
  "subject",
  "chapter",
  "videoLesson",
  "studentLessonProgress",
  "studentLessonBookmark",
] as const;

function hasDelegate(client: PrismaClient, key: (typeof REQUIRED_DELEGATES)[number]) {
  const delegate = (client as unknown as Record<string, unknown>)[key];
  return (
    typeof delegate === "object" &&
    delegate !== null &&
    typeof (delegate as { findMany?: unknown }).findMany === "function"
  );
}

/** True when the cached client predates the current schema (e.g. after `prisma generate`). */
function isStalePrismaClient(client: PrismaClient | undefined): boolean {
  if (!client) return true;
  return REQUIRED_DELEGATES.some((key) => !hasDelegate(client, key));
}

async function disposePrismaClient(client: PrismaClient | undefined) {
  if (!client) return;
  try {
    await client.$disconnect();
  } catch {
    // ignore disconnect errors while replacing a stale singleton
  }
}

function getPrismaClient(forceNew = false): PrismaClient {
  if (!forceNew && !isStalePrismaClient(globalThis.prisma) && globalThis.prisma) {
    return globalThis.prisma;
  }

  if (globalThis.prisma) {
    void disposePrismaClient(globalThis.prisma);
    globalThis.prisma = undefined;
  }

  const client = new PrismaClient();

  if (process.env.NODE_ENV !== "production") {
    globalThis.prisma = client;
  }

  return client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    let client = getPrismaClient();
    let value = Reflect.get(client, prop, client);

    if (
      value === undefined &&
      typeof prop === "string" &&
      (REQUIRED_DELEGATES as readonly string[]).includes(prop)
    ) {
      client = getPrismaClient(true);
      value = Reflect.get(client, prop, client);

      if (value === undefined) {
        throw new Error(
          `Prisma client is missing the "${prop}" model. Run "npx prisma generate" and restart the dev server.`,
        );
      }
    }

    return typeof value === "function" ? value.bind(client) : value;
  },
});

import { PrismaClient } from "@prisma/client"

// Neon's serverless Postgres suspends/recycles idle connections, which surfaces to Prisma
// as "terminating connection due to administrator command" or "Can't reach database server"
// on the first query after a period of inactivity. Retrying once transparently recovers
// from this instead of the whole request crashing with an unhandled exception.
function isTransientConnectionError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err)
  return (
    message.includes("terminating connection due to administrator command") ||
    message.includes("Can't reach database server") ||
    message.includes("Connection reset by peer") ||
    message.includes("Connection terminated unexpectedly")
  )
}

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  }).$extends({
    query: {
      async $allOperations({ args, query }) {
        try {
          return await query(args)
        } catch (err) {
          if (isTransientConnectionError(err)) return await query(args)
          throw err
        }
      },
    },
  })
}

const globalForPrisma = globalThis as unknown as { prisma?: ReturnType<typeof createPrismaClient> }

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

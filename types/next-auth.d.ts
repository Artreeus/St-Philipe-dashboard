import { DefaultSession } from "next-auth"
import { RoleName } from "@prisma/client"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: RoleName
      orgId: string | null
    } & DefaultSession["user"]
  }

  interface User {
    role: RoleName
    orgId: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: RoleName
    orgId: string | null
  }
}

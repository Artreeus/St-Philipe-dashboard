import { DefaultSession } from "next-auth"
import { RoleName } from "@prisma/client"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: RoleName
      orgId: string | null
      isMultiOrg: boolean
    } & DefaultSession["user"]
  }

  interface User {
    role: RoleName
    orgId: string | null
    isMultiOrg: boolean
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: RoleName
    orgId: string | null
    isMultiOrg: boolean
  }
}

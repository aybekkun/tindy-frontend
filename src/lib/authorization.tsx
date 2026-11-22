import * as React from "react"

import { useAuthStore } from "@/stores/auth-store"
import { ROLES, type Role, type Todo, type User } from "@/types/api"

export { ROLES, type Role }

export const POLICIES = {
  "todo:manage": (user: User, todo: Todo) => {
    if (user.role === ROLES.ADMIN) {
      return true
    }

    return todo.userId === user.id
  },
}

export function useAuthorization() {
  const user = useAuthStore((state) => state.user)

  const checkAccess = React.useCallback(
    ({ allowedRoles }: { allowedRoles: Role[] }) => {
      if (!user) {
        return false
      }

      if (allowedRoles.length > 0) {
        return allowedRoles.includes(user.role)
      }

      return true
    },
    [user]
  )

  return {
    checkAccess,
    role: user?.role ?? null,
    user,
  }
}

type AuthorizationProps = {
  forbiddenFallback?: React.ReactNode
  children: React.ReactNode
} & (
  | {
      allowedRoles: Role[]
      policyCheck?: never
    }
  | {
      allowedRoles?: never
      policyCheck: boolean
    }
)

export function Authorization({
  policyCheck,
  allowedRoles,
  forbiddenFallback = null,
  children,
}: AuthorizationProps) {
  const { checkAccess } = useAuthorization()

  let canAccess = false

  if (allowedRoles) {
    canAccess = checkAccess({ allowedRoles })
  }

  if (typeof policyCheck !== "undefined") {
    canAccess = policyCheck
  }

  return <>{canAccess ? children : forbiddenFallback}</>
}

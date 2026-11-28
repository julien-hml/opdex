// Better Auth's admin plugin stores roles comma-separated ("admin,user").
export const isAdmin = (user: { role?: string | null }) =>
  user.role?.split(",").some((role) => role.trim() === "admin") ?? false

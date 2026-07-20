import { prisma } from "@/lib/db";

export const USER_ROLES = ["user", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export function isUserRole(value: unknown): value is UserRole {
  return value === "user" || value === "admin";
}

/** All users with their order count, newest first. Never exposes passwordHash. */
export function getAllUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isBlocked: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
  });
}

export function updateUserRole(id: string, role: UserRole) {
  return prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, role: true },
  });
}

export function setUserBlocked(id: string, isBlocked: boolean) {
  return prisma.user.update({
    where: { id },
    data: { isBlocked },
    select: { id: true, isBlocked: true },
  });
}

/** Number of admins currently in the system — used to protect the last admin. */
export function countAdmins() {
  return prisma.user.count({ where: { role: "admin" } });
}

export function countUserOrders(id: string) {
  return prisma.order.count({ where: { userId: id } });
}

export function deleteUser(id: string) {
  return prisma.user.delete({ where: { id } });
}

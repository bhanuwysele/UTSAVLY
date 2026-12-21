import type { UserRole } from "./types";

export const APP_NAME = "UTSAVLY";

export const USER_ROLES: readonly UserRole[] = [
  "customer",
  "vendor",
  "organizer",
  "admin",
  "superadmin",
] as const;

export const API_V1_PREFIX = "/api/v1";

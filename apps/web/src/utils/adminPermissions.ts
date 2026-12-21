import { UserRole } from "../types";
import {
  AdminPermissionAction,
  AdminPermissionModule,
  AdminPermissions,
  GeneralAdminAccount,
  ModulePermissions,
} from "../types/admin";

export const PERMISSION_MODULES: {
  key: AdminPermissionModule;
  label: string;
}[] = [
  { key: "user_management", label: "User Management" },
  { key: "vendor_management", label: "Vendor Management" },
  { key: "event_management", label: "Event Management" },
  { key: "service_management", label: "Service Management" },
  { key: "booking_management", label: "Booking Management" },
  { key: "complaints", label: "Complaints" },
  { key: "reports", label: "Reports" },
];

export const PERMISSION_ACTIONS: {
  key: AdminPermissionAction;
  label: string;
}[] = [
  { key: "view", label: "View" },
  { key: "add", label: "Add" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "approve_reject", label: "Approve / Reject" },
  { key: "activate_deactivate", label: "Activate / Deactivate" },
];

export function createEmptyModulePermissions(): ModulePermissions {
  return {
    view: false,
    add: false,
    edit: false,
    delete: false,
    approve_reject: false,
    activate_deactivate: false,
  };
}

export function createDefaultAdminPermissions(): AdminPermissions {
  return {
    user_management: {
      view: true,
      add: false,
      edit: true,
      delete: false,
      approve_reject: false,
      activate_deactivate: false,
    },
    vendor_management: {
      view: true,
      add: false,
      edit: true,
      delete: false,
      approve_reject: true,
      activate_deactivate: false,
    },
    event_management: {
      view: true,
      add: false,
      edit: true,
      delete: false,
      approve_reject: false,
      activate_deactivate: false,
    },
    service_management: {
      view: true,
      add: true,
      edit: true,
      delete: false,
      approve_reject: false,
      activate_deactivate: false,
    },
    booking_management: {
      view: true,
      add: false,
      edit: true,
      delete: false,
      approve_reject: false,
      activate_deactivate: false,
    },
    complaints: {
      view: true,
      add: false,
      edit: true,
      delete: false,
      approve_reject: false,
      activate_deactivate: false,
    },
    reports: {
      view: true,
      add: false,
      edit: false,
      delete: false,
      approve_reject: false,
      activate_deactivate: false,
    },
  };
}

export function hasAdminPermission(
  role: UserRole,
  activeAdminAccount: GeneralAdminAccount | undefined,
  module: AdminPermissionModule,
  action: AdminPermissionAction,
): boolean {
  if (role === "superadmin") return true;
  if (role !== "admin") return false;
  if (!activeAdminAccount || activeAdminAccount.status !== "active")
    return false;
  return Boolean(activeAdminAccount.permissions?.[module]?.[action]);
}

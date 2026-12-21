import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { AdminPermissionAction, AdminPermissionModule } from "../types/admin";
import { hasAdminPermission } from "../utils/adminPermissions";

export function useAdminPermissions() {
  const { user } = useAuth();
  const { role, generalAdmins } = useApp();

  const effectiveRole = user?.role ?? role;
  const isSuperAdmin = effectiveRole === "superadmin";
  const isGeneralAdmin = effectiveRole === "admin";

  // Match the logged-in General Admin by email (falls back to first admin if demo-switched)
  const activeAdminAccount = isGeneralAdmin
    ? (generalAdmins.find(
        (a) => a.email.toLowerCase() === (user?.email ?? "").toLowerCase(),
      ) ?? generalAdmins[0])
    : undefined;

  const can = (
    module: AdminPermissionModule,
    action: AdminPermissionAction,
  ): boolean => {
    return hasAdminPermission(
      effectiveRole,
      activeAdminAccount,
      module,
      action,
    );
  };

  return {
    effectiveRole,
    isSuperAdmin,
    isGeneralAdmin,
    activeAdminAccount,
    can,
  };
}

import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAdminPermissions } from '../../hooks/useAdminPermissions';
import { AdminPermissionAction, AdminPermissionModule } from '../../types/admin';

interface PermissionGuardProps {
  module?: AdminPermissionModule;
  action?: AdminPermissionAction;
  superAdminOnly?: boolean;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  module,
  action = 'view',
  superAdminOnly = false,
  children,
}) => {
  const { isSuperAdmin, can } = useAdminPermissions();

  const allowed = superAdminOnly
    ? isSuperAdmin
    : module
    ? can(module, action)
    : true;

  if (!allowed) {
    return (
      <div className="bg-white rounded-2xl border border-[#EFE6DF] p-8 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#FDF2F4] text-[#762C40] flex items-center justify-center mx-auto mb-3">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="font-serif-editorial text-xl font-semibold text-[#2C161D]">
          Access Restricted
        </h2>
        <p className="text-sm text-[#6E5058] max-w-md mx-auto mt-1.5">
          {superAdminOnly
            ? 'This section is restricted to Super Admin accounts only.'
            : 'You do not have the required permission to access this module. Contact your Super Admin to request access.'}
        </p>
        <Link
          to="/dashboard/admin"
          className="inline-flex items-center justify-center mt-5 px-4 py-2 rounded-xl bg-[#762C40] text-white text-xs font-semibold hover:bg-[#5E2232] transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return <>{children}</>;
};

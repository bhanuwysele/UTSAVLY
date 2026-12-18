export type AdminPermissionModule =
  | 'user_management'
  | 'vendor_management'
  | 'event_management'
  | 'service_management'
  | 'booking_management'
  | 'complaints'
  | 'reports';

export type AdminPermissionAction =
  | 'view'
  | 'add'
  | 'edit'
  | 'delete'
  | 'approve_reject'
  | 'activate_deactivate';

export type ModulePermissions = Record<AdminPermissionAction, boolean>;
export type AdminPermissions = Record<AdminPermissionModule, ModulePermissions>;

export interface GeneralAdminAccount {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
  permissions: AdminPermissions;
  createdAt: string;
  lastActive?: string;
}

export interface ManagedUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'vendor' | 'organizer';
  status: 'active' | 'inactive';
  city?: string;
  phone?: string;
  joinedAt: string;
}

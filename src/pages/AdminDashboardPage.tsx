import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../components/admin/AdminLayout';
import { PermissionGuard } from '../components/admin/PermissionGuard';
import { AdminOverviewPage } from './admin/AdminOverviewPage';
import { UserManagementPage } from './admin/UserManagementPage';
import { VendorManagementPage } from './admin/VendorManagementPage';
import { EventManagementPage } from './admin/EventManagementPage';
import { ServiceManagementPage } from './admin/ServiceManagementPage';
import { BookingManagementPage } from './admin/BookingManagementPage';
import { RevenueEarningsPage } from './admin/RevenueEarningsPage';
import { ComplaintsPage } from './admin/ComplaintsPage';
import { AdminManagementPage } from './admin/AdminManagementPage';
import { RolePermissionsPage } from './admin/RolePermissionsPage';
import { ActivityLogsPage } from './admin/ActivityLogsPage';
import { ReportsPage } from './admin/ReportsPage';
import { PlatformSettingsPage } from './admin/PlatformSettingsPage';
import { ProfileSettingsPage } from './admin/ProfileSettingsPage';

export const AdminDashboardPage: React.FC = () => {
  return (
    <Routes>
      <Route
        index
        element={
          <AdminLayout
            title="Dashboard"
            subtitle="Platform-wide overview, pending registrations, and recent activity."
          >
            <AdminOverviewPage />
          </AdminLayout>
        }
      />
      <Route
        path="users"
        element={
          <AdminLayout
            title="User Management"
            subtitle="Manage customers, vendors, and event organisers."
          >
            <PermissionGuard module="user_management">
              <UserManagementPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="vendors"
        element={
          <AdminLayout
            title="Vendor Management"
            subtitle="Review vendor registrations, verification badges, and account statuses."
          >
            <PermissionGuard module="vendor_management">
              <VendorManagementPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="events"
        element={
          <AdminLayout
            title="Event Management"
            subtitle="Monitor events, manage visibility, and remove inappropriate listings."
          >
            <PermissionGuard module="event_management">
              <EventManagementPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="services"
        element={
          <AdminLayout
            title="Service Management"
            subtitle="Manage UTSAVLY service categories and pricing."
          >
            <PermissionGuard module="service_management">
              <ServiceManagementPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="bookings"
        element={
          <AdminLayout
            title="Booking Management"
            subtitle="Track bookings, update statuses, and handle cancellations."
          >
            <PermissionGuard module="booking_management">
              <BookingManagementPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="revenue"
        element={
          <AdminLayout
            title="Revenue & Earnings"
            subtitle="Platform revenue, booking value, transactions, and vendor payouts."
          >
            <PermissionGuard superAdminOnly>
              <RevenueEarningsPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="complaints"
        element={
          <AdminLayout
            title="Complaints"
            subtitle="Review, escalate, and resolve customer, vendor, and organiser complaints."
          >
            <PermissionGuard module="complaints">
              <ComplaintsPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="admins"
        element={
          <AdminLayout
            title="Admin Management"
            subtitle="Create General Admin accounts and manage their profiles."
          >
            <PermissionGuard superAdminOnly>
              <AdminManagementPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="permissions"
        element={
          <AdminLayout
            title="Role & Permissions"
            subtitle="Configure module-level permissions for each General Admin."
          >
            <PermissionGuard superAdminOnly>
              <RolePermissionsPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="activity-logs"
        element={
          <AdminLayout
            title="Activity Logs"
            subtitle="Complete audit trail of administrative actions across the platform."
          >
            <PermissionGuard superAdminOnly>
              <ActivityLogsPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="reports"
        element={
          <AdminLayout
            title="Reports"
            subtitle="Platform statistics across users, vendors, bookings, and events."
          >
            <PermissionGuard module="reports">
              <ReportsPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="settings"
        element={
          <AdminLayout
            title="Platform Settings"
            subtitle="Configure commission rates, convenience fees, and refund policies."
          >
            <PermissionGuard superAdminOnly>
              <PlatformSettingsPage />
            </PermissionGuard>
          </AdminLayout>
        }
      />
      <Route
        path="profile"
        element={
          <AdminLayout
            title="Profile & Settings"
            subtitle="Manage your administrator profile, password, and session."
          >
            <ProfileSettingsPage />
          </AdminLayout>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard/admin" replace />} />
    </Routes>
  );
};

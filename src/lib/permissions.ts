import type { AuthUser } from '@/features/auth/types'

export type Role = 'owner' | 'admin' | 'member'

/**
 * Permission matrix — what each role can do.
 * owner  : full access
 * admin  : manage data, cannot change org billing/danger zone, can manage members but not owner
 * member : read-only on most things, can manage own tasks/leads assigned to them
 */
export const PERMISSIONS = {
  // Organization
  org_settings_view: ['owner', 'admin'],
  org_settings_edit: ['owner'],

  // Team
  team_view: ['owner', 'admin'],
  team_invite: ['owner', 'admin'],
  team_remove: ['owner'],
  team_change_role: ['owner'],

  // Customers
  customers_view: ['owner', 'admin', 'member'],
  customers_create: ['owner', 'admin'],
  customers_edit: ['owner', 'admin'],
  customers_delete: ['owner', 'admin'],

  // Leads
  leads_view: ['owner', 'admin', 'member'],
  leads_create: ['owner', 'admin', 'member'],
  leads_edit: ['owner', 'admin', 'member'],
  leads_delete: ['owner', 'admin'],

  // Tasks
  tasks_view: ['owner', 'admin', 'member'],
  tasks_create: ['owner', 'admin', 'member'],
  tasks_edit: ['owner', 'admin', 'member'],
  tasks_delete: ['owner', 'admin'],

  // Workflows
  workflows_view: ['owner', 'admin', 'member'],
  workflows_edit: ['owner', 'admin'],

  // Quotations
  quotations_view: ['owner', 'admin'],
  quotations_create: ['owner', 'admin'],
  quotations_edit: ['owner', 'admin'],
  quotations_delete: ['owner'],

  // Invoices
  invoices_view: ['owner', 'admin'],
  invoices_create: ['owner', 'admin'],
  invoices_edit: ['owner', 'admin'],
  invoices_delete: ['owner'],

  // Reports
  reports_view: ['owner', 'admin'],

  // Settings tabs
  settings_profile: ['owner', 'admin', 'member'],
  settings_notifications: ['owner', 'admin', 'member'],
  settings_appearance: ['owner', 'admin', 'member'],
  settings_security: ['owner', 'admin', 'member'],
  settings_organization: ['owner', 'admin'],
  settings_team: ['owner', 'admin'],
  settings_roles: ['owner'],
} as const

export type Permission = keyof typeof PERMISSIONS

export function hasPermission(user: AuthUser | null, permission: Permission): boolean {
  if (!user) return false
  return (PERMISSIONS[permission] as readonly string[]).includes(user.role)
}

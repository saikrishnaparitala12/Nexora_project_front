import { useState } from 'react'
import { AppLayout } from '@/app/layouts/AppLayout'
import { PageHeader } from '@/components/common/PageHeader'
import { ReadOnlyNotice } from '@/components/common/PermissionGate'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input, TextArea, Select } from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/app/providers/AuthProvider'
import { useToast } from '@/app/providers/ToastProvider'
import { useRole } from '@/hooks/usePermission'
import { hasPermission } from '@/lib/permissions'
import { cn } from '@/lib/utils'
import { User, Building2, Users, Shield, Bell, Palette, Lock, Crown, ShieldCheck, Trash2 } from 'lucide-react'

const TEAM_MEMBERS = [
  { id: '1', name: 'Alex Johnson', email: 'alex@nexora.demo', role: 'owner', status: 'active' },
  { id: '2', name: 'Sarah Kim', email: 'sarah@nexora.demo', role: 'admin', status: 'active' },
  { id: '3', name: 'Marcus Webb', email: 'marcus@nexora.demo', role: 'member', status: 'invited' },
]

const ROLE_ICON = { owner: Crown, admin: ShieldCheck, member: User }
const ROLE_COLOR = {
  owner: 'bg-warning-50 text-warning-700',
  admin: 'bg-brand-50 text-brand-700',
  member: 'bg-neutral-100 text-neutral-600',
}

interface SettingsTab {
  id: string
  label: string
  icon: React.ElementType
  permission?: Parameters<typeof hasPermission>[1]
}

const ALL_TABS: SettingsTab[] = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'organization', label: 'Organization', icon: Building2, permission: 'settings_organization' },
  { id: 'team', label: 'Team', icon: Users, permission: 'settings_team' },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Security', icon: Lock },
]

export function SettingsPage() {
  const { user } = useAuth()
  const { success, error: showError } = useToast()
  const { isOwner, isAtLeastAdmin } = useRole()

  const visibleTabs = ALL_TABS.filter(t => !t.permission || hasPermission(user, t.permission))
  const [activeTab, setActiveTab] = useState(visibleTabs[0]?.id ?? 'profile')

  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [orgName, setOrgName] = useState(user?.organizationName ?? '')
  const [theme, setTheme] = useState('light')

  function handleSave() {
    success('Settings saved', 'Demo — no real data is persisted.')
  }

  function handleDangerAction(action: string) {
    if (!isOwner) {
      showError('Permission denied', 'Only the organization owner can perform this action.')
      return
    }
    success(`${action} initiated`, 'Demo — this action is simulated.')
  }

  return (
    <AppLayout title="Settings">
      <div className="mx-auto max-w-5xl p-4 sm:p-6">
        <PageHeader title="Settings" description="Manage your account and workspace" />

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar nav */}
          <div className="shrink-0 lg:w-52">
            <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {visibleTabs.map(tab => {
                const Icon = tab.icon
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors lg:w-full',
                      activeTab === tab.id ? 'bg-brand-50 text-brand-700' : 'text-neutral-600 hover:bg-neutral-50'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />{tab.label}
                  </button>
                )
              })}
            </nav>

            {/* Role info box */}
            <div className="mt-4 hidden rounded-xl border border-neutral-200 bg-white p-3 shadow-card lg:block">
              <p className="text-xs font-medium text-neutral-500 mb-1">Your role</p>
              <div className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold capitalize', ROLE_COLOR[user?.role ?? 'member'])}>
                {user?.role && (() => { const Icon = ROLE_ICON[user.role]; return <Icon className="h-3 w-3" /> })()}
                {user?.role}
              </div>
              <p className="text-xs text-neutral-400 mt-1.5 leading-snug">
                {isOwner && 'Full access to all settings.'}
                {!isOwner && isAtLeastAdmin && 'Can manage team and view org settings.'}
                {!isAtLeastAdmin && 'Can update your own profile and preferences.'}
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">

            {/* PROFILE — all roles */}
            {activeTab === 'profile' && (
              <Card>
                <h2 className="mb-4 text-sm font-semibold text-neutral-900">Profile settings</h2>
                <div className="flex items-center gap-4 mb-6">
                  <Avatar name={user?.name ?? 'User'} size="lg" />
                  <div>
                    <p className="text-sm font-medium text-neutral-900">{user?.name}</p>
                    <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full capitalize', ROLE_COLOR[user?.role ?? 'member'])}>
                      {user?.role && (() => { const Icon = ROLE_ICON[user.role]; return <Icon className="h-3 w-3" /> })()}
                      {user?.role}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <Input label="Full name" value={name} onChange={e => setName(e.target.value)} />
                  <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
                  <Input label="Role" value={user?.role ?? ''} disabled hint="Role is assigned by your organization owner." />
                  <div className="flex justify-end">
                    <Button onClick={handleSave}>Save Changes</Button>
                  </div>
                </div>
              </Card>
            )}

            {/* ORGANIZATION — owner + admin, but only owner can edit */}
            {activeTab === 'organization' && (
              <Card>
                <h2 className="mb-4 text-sm font-semibold text-neutral-900">Organization settings</h2>
                {!isOwner && (
                  <ReadOnlyNotice message="Only the organization owner can edit these settings. You have read-only access." />
                )}
                <div className="space-y-4">
                  <Input label="Organization name" value={orgName} onChange={e => setOrgName(e.target.value)} disabled={!isOwner} />
                  <Input label="Organization ID" value={user?.organizationId ?? ''} disabled hint="Unique identifier — cannot be changed." />
                  <Select label="Industry" disabled={!isOwner} options={[
                    { label: 'Technology', value: 'tech' },
                    { label: 'Consulting', value: 'consulting' },
                    { label: 'Agency', value: 'agency' },
                    { label: 'Coaching', value: 'coaching' },
                    { label: 'Legal', value: 'legal' },
                    { label: 'Other', value: 'other' },
                  ]} defaultValue="tech" />
                  <TextArea label="Description" placeholder="Brief description of your organization…" rows={3} disabled={!isOwner} />

                  {isOwner && (
                    <div className="flex justify-end">
                      <Button onClick={handleSave}>Save Changes</Button>
                    </div>
                  )}

                  {/* Danger zone — owner only */}
                  {isOwner && (
                    <div className="mt-6 rounded-xl border border-danger-100 bg-danger-50/60 p-4">
                      <h3 className="mb-1 text-sm font-semibold text-danger-700">Danger zone</h3>
                      <p className="mb-3 text-xs text-danger-600">These actions are irreversible. Proceed with caution.</p>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <Button variant="danger" size="sm" onClick={() => handleDangerAction('Organization transfer')}>
                          Transfer Ownership
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDangerAction('Organization deletion')}>
                          Delete Organization
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* TEAM — owner + admin, but role changes and removal are owner-only */}
            {activeTab === 'team' && (
              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-neutral-900">Team Members</h2>
                  {isAtLeastAdmin && (
                    <Button size="sm" onClick={() => success('Invite sent', 'Demo: invitation email would be sent.')}>
                      Invite Member
                    </Button>
                  )}
                </div>

                {!isOwner && isAtLeastAdmin && (
                  <ReadOnlyNotice message="You can invite members but only the owner can change roles or remove members." />
                )}

                <div className="space-y-1 divide-y divide-neutral-100">
                  {TEAM_MEMBERS.map(member => {
                    const RoleIcon = ROLE_ICON[member.role as keyof typeof ROLE_ICON]
                    const isSelf = member.email === user?.email
                    return (
                      <div key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={member.name} size="sm" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-medium text-neutral-900">{member.name}</p>
                              {isSelf && <span className="text-xs text-neutral-400">(you)</span>}
                            </div>
                            <p className="text-xs text-neutral-500">{member.email}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge variant={member.status === 'active' ? 'success' : 'warning'}>
                            {member.status}
                          </Badge>

                          {/* Role selector — owner only, not for self */}
                          {isOwner && !isSelf ? (
                            <select
                              aria-label={`Role for ${member.name}`}
                              defaultValue={member.role}
                              onChange={() => success('Role updated', 'Demo: role change simulated.')}
                              className="rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-xs text-neutral-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
                            >
                              <option value="owner">Owner</option>
                              <option value="admin">Admin</option>
                              <option value="member">Member</option>
                            </select>
                          ) : (
                            <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full capitalize', ROLE_COLOR[member.role as keyof typeof ROLE_COLOR])}>
                              <RoleIcon className="h-3 w-3" />
                              {member.role}
                            </span>
                          )}

                          {/* Remove — owner only, not self */}
                          {isOwner && !isSelf && (
                            <button
                              onClick={() => success('Member removed', 'Demo: removal simulated.')}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-danger-50 hover:text-danger-600"
                              title="Remove member"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </Card>
            )}

            {/* NOTIFICATIONS — all roles */}
            {activeTab === 'notifications' && (
              <Card>
                <h2 className="text-sm font-semibold text-neutral-900 mb-4">Notification Preferences</h2>
                <div className="space-y-4">
                  {[
                    { label: 'New lead assigned', desc: 'Get notified when a lead is assigned to you' },
                    { label: 'Task due reminders', desc: 'Receive reminders before task due dates' },
                    { label: 'Invoice paid', desc: 'Get notified when an invoice is paid', adminOnly: true },
                    { label: 'Quotation accepted', desc: 'Get notified when a quotation is accepted', adminOnly: true },
                    { label: 'Weekly summary', desc: 'Receive a weekly business summary email' },
                  ]
                    .filter(item => !item.adminOnly || isAtLeastAdmin)
                    .map(item => (
                      <div key={item.label} className="flex items-center justify-between gap-4 border-b border-neutral-100 py-3 last:border-0">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-neutral-900">{item.label}</p>
                          <p className="text-xs text-neutral-500">{item.desc}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" aria-label={item.label} defaultChecked className="sr-only peer" />
                          <div className="relative h-5 w-9 rounded-full bg-neutral-200 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400 peer-focus-visible:ring-offset-2 peer-checked:bg-brand-600 peer-checked:after:translate-x-full" />
                        </label>
                      </div>
                    ))}
                  <div className="flex justify-end pt-2">
                    <Button onClick={handleSave}>Save Preferences</Button>
                  </div>
                </div>
              </Card>
            )}

            {/* APPEARANCE — all roles */}
            {activeTab === 'appearance' && (
              <Card>
                <h2 className="text-sm font-semibold text-neutral-900 mb-4">Appearance</h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-neutral-700 mb-2">Theme</p>
                    <div className="flex gap-3">
                      {['light', 'dark', 'system'].map(t => (
                        <button key={t} onClick={() => setTheme(t)}
                          className={cn(
                            'flex-1 rounded-lg border-2 p-3 text-sm font-medium capitalize transition-colors',
                            theme === t ? 'border-brand-600 text-brand-700 bg-brand-50' : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
                          )}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Select label="Language" options={[{ label: 'English (US)', value: 'en-US' }, { label: 'English (UK)', value: 'en-GB' }]} defaultValue="en-US" />
                  <Select label="Date format" options={[{ label: 'MM/DD/YYYY', value: 'us' }, { label: 'DD/MM/YYYY', value: 'eu' }, { label: 'YYYY-MM-DD', value: 'iso' }]} defaultValue="us" />
                  <div className="flex justify-end">
                    <Button onClick={handleSave}>Save Preferences</Button>
                  </div>
                </div>
              </Card>
            )}

            {/* SECURITY — all roles */}
            {activeTab === 'security' && (
              <Card>
                <h2 className="text-sm font-semibold text-neutral-900 mb-4">Security Settings</h2>
                <div className="rounded-lg bg-yellow-50 border border-yellow-100 px-4 py-3 mb-4">
                  <p className="text-xs text-yellow-700 font-medium flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5" />
                    Demo mode — security settings are not functional in Phase 1.
                  </p>
                </div>
                <div className="space-y-4">
                  <Input label="Current password" type="password" placeholder="••••••••" />
                  <Input label="New password" type="password" placeholder="Min. 8 characters" />
                  <Input label="Confirm new password" type="password" placeholder="Repeat new password" />
                  <div className="flex justify-end">
                    <Button onClick={() => success('Password updated', 'Demo: password change simulated.')}>
                      Update Password
                    </Button>
                  </div>
                </div>
              </Card>
            )}

          </div>
        </div>
      </div>
    </AppLayout>
  )
}

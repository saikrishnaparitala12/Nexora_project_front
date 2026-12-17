import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { CustomersPage } from '@/features/customers/pages/CustomersPage'
import { CustomerDetailPage } from '@/features/customers/pages/CustomerDetailPage'
import { LeadsPage } from '@/features/leads/pages/LeadsPage'
import { TasksPage } from '@/features/tasks/pages/TasksPage'
import { WorkflowsPage } from '@/features/workflows/pages/WorkflowsPage'
import { WorkflowDetailPage } from '@/features/workflows/pages/WorkflowDetailPage'
import { QuotationsPage } from '@/features/quotations/pages/QuotationsPage'
import { InvoicesPage } from '@/features/invoices/pages/InvoicesPage'
import { ReportsPage } from '@/features/reports/pages/ReportsPage'
import { SettingsPage } from '@/features/settings/pages/SettingsPage'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/dashboard', element: <DashboardPage /> },
  { path: '/customers', element: <CustomersPage /> },
  { path: '/customers/:id', element: <CustomerDetailPage /> },
  { path: '/leads', element: <LeadsPage /> },
  { path: '/tasks', element: <TasksPage /> },
  { path: '/workflows', element: <WorkflowsPage /> },
  { path: '/workflows/:id', element: <WorkflowDetailPage /> },
  { path: '/quotations', element: <QuotationsPage /> },
  { path: '/invoices', element: <InvoicesPage /> },
  { path: '/reports', element: <ReportsPage /> },
  { path: '/settings', element: <SettingsPage /> },
  { path: '/settings/:section', element: <SettingsPage /> },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])

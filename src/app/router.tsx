import { createBrowserRouter, Navigate } from 'react-router-dom'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  {
    path: '/login',
    lazy: async () => {
      const { LoginPage } = await import('@/features/auth/pages/LoginPage')
      return { Component: LoginPage }
    },
  },
  {
    path: '/register',
    lazy: async () => {
      const { RegisterPage } = await import('@/features/auth/pages/RegisterPage')
      return { Component: RegisterPage }
    },
  },
  {
    path: '/forgot-password',
    lazy: async () => {
      const { ForgotPasswordPage } = await import('@/features/auth/pages/ForgotPasswordPage')
      return { Component: ForgotPasswordPage }
    },
  },
  {
    path: '/dashboard',
    lazy: async () => {
      const { DashboardPage } = await import('@/features/dashboard/pages/DashboardPage')
      return { Component: DashboardPage }
    },
  },
  {
    path: '/customers',
    lazy: async () => {
      const { CustomersPage } = await import('@/features/customers/pages/CustomersPage')
      return { Component: CustomersPage }
    },
  },
  {
    path: '/customers/:id',
    lazy: async () => {
      const { CustomerDetailPage } = await import('@/features/customers/pages/CustomerDetailPage')
      return { Component: CustomerDetailPage }
    },
  },
  {
    path: '/leads',
    lazy: async () => {
      const { LeadsPage } = await import('@/features/leads/pages/LeadsPage')
      return { Component: LeadsPage }
    },
  },
  {
    path: '/tasks',
    lazy: async () => {
      const { TasksPage } = await import('@/features/tasks/pages/TasksPage')
      return { Component: TasksPage }
    },
  },
  {
    path: '/workflows',
    lazy: async () => {
      const { WorkflowsPage } = await import('@/features/workflows/pages/WorkflowsPage')
      return { Component: WorkflowsPage }
    },
  },
  {
    path: '/workflows/:id',
    lazy: async () => {
      const { WorkflowDetailPage } = await import('@/features/workflows/pages/WorkflowDetailPage')
      return { Component: WorkflowDetailPage }
    },
  },
  {
    path: '/quotations',
    lazy: async () => {
      const { QuotationsPage } = await import('@/features/quotations/pages/QuotationsPage')
      return { Component: QuotationsPage }
    },
  },
  {
    path: '/quotations/:id',
    lazy: async () => {
      const { QuotationDetailPage } = await import('@/features/quotations/pages/QuotationDetailPage')
      return { Component: QuotationDetailPage }
    },
  },
  {
    path: '/invoices',
    lazy: async () => {
      const { InvoicesPage } = await import('@/features/invoices/pages/InvoicesPage')
      return { Component: InvoicesPage }
    },
  },
  {
    path: '/invoices/:id',
    lazy: async () => {
      const { InvoiceDetailPage } = await import('@/features/invoices/pages/InvoiceDetailPage')
      return { Component: InvoiceDetailPage }
    },
  },
  {
    path: '/reports',
    lazy: async () => {
      const { ReportsPage } = await import('@/features/reports/pages/ReportsPage')
      return { Component: ReportsPage }
    },
  },
  {
    path: '/settings',
    lazy: async () => {
      const { SettingsPage } = await import('@/features/settings/pages/SettingsPage')
      return { Component: SettingsPage }
    },
  },
  {
    path: '/settings/:section',
    lazy: async () => {
      const { SettingsPage } = await import('@/features/settings/pages/SettingsPage')
      return { Component: SettingsPage }
    },
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])

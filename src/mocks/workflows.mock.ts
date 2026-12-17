import type { Workflow } from '@/features/workflows/types'

export const mockWorkflows: Workflow[] = [
  {
    id: 'wf-001',
    name: 'Sales Pipeline',
    description: 'Track deals from initial contact to close.',
    stages: [
      { id: 'stage-1', name: 'Prospecting', order: 1, color: '#94a3b8' },
      { id: 'stage-2', name: 'Discovery', order: 2, color: '#60a5fa' },
      { id: 'stage-3', name: 'Proposal', order: 3, color: '#f59e0b' },
      { id: 'stage-4', name: 'Negotiation', order: 4, color: '#a78bfa' },
      { id: 'stage-5', name: 'Closed Won', order: 5, color: '#22c55e' },
    ],
    cards: [
      { id: 'card-1', title: 'GlobalTech Deal', description: 'Enterprise CRM implementation', stageId: 'stage-3', assignedTo: 'Alex Johnson', dueDate: '2024-12-10T00:00:00Z', priority: 'high', createdAt: '2024-11-01T09:00:00Z' },
      { id: 'card-2', title: 'Monroe Marketing', description: 'Agency onboarding package', stageId: 'stage-2', assignedTo: 'Sarah Kim', dueDate: '2024-12-15T00:00:00Z', priority: 'medium', createdAt: '2024-11-05T10:00:00Z' },
      { id: 'card-3', title: 'Pierce Consulting', description: 'Workflow automation', stageId: 'stage-1', assignedTo: 'Sarah Kim', dueDate: '2024-12-20T00:00:00Z', priority: 'high', createdAt: '2024-11-15T14:00:00Z' },
      { id: 'card-4', title: 'Torres Realty', description: 'CRM + invoicing', stageId: 'stage-2', assignedTo: 'Alex Johnson', dueDate: '2024-12-18T00:00:00Z', priority: 'medium', createdAt: '2024-11-10T09:00:00Z' },
      { id: 'card-5', title: 'Lane Coaching', description: 'Platform upgrade', stageId: 'stage-3', assignedTo: 'Sarah Kim', dueDate: '2024-12-08T00:00:00Z', priority: 'medium', createdAt: '2024-11-12T11:00:00Z' },
      { id: 'card-6', title: 'ShopBrooks', description: 'E-commerce operations', stageId: 'stage-5', assignedTo: 'Alex Johnson', priority: 'medium', createdAt: '2024-10-10T09:00:00Z' },
    ],
    createdAt: '2024-10-01T09:00:00Z',
    updatedAt: '2024-11-25T10:00:00Z',
  },
  {
    id: 'wf-002',
    name: 'Client Onboarding',
    description: 'Standard onboarding process for new clients.',
    stages: [
      { id: 'stage-6', name: 'Kickoff', order: 1, color: '#60a5fa' },
      { id: 'stage-7', name: 'Setup', order: 2, color: '#f59e0b' },
      { id: 'stage-8', name: 'Training', order: 3, color: '#a78bfa' },
      { id: 'stage-9', name: 'Go Live', order: 4, color: '#22c55e' },
    ],
    cards: [
      { id: 'card-7', title: 'Acme Corp Onboarding', description: 'Full enterprise setup', stageId: 'stage-9', assignedTo: 'Alex Johnson', priority: 'high', createdAt: '2024-11-01T09:00:00Z' },
      { id: 'card-8', title: 'Priya Sharma Setup', description: 'Individual account setup', stageId: 'stage-8', assignedTo: 'Sarah Kim', dueDate: '2024-12-05T00:00:00Z', priority: 'medium', createdAt: '2024-11-21T09:00:00Z' },
    ],
    createdAt: '2024-10-15T09:00:00Z',
    updatedAt: '2024-11-20T14:00:00Z',
  },
]

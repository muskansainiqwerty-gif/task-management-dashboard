export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'blocked', label: 'Blocked' },
]

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

export const STATUS_STYLES = {
  pending: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  in_progress: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  blocked: 'bg-red-50 text-red-700 ring-red-600/20',
}

export const PRIORITY_STYLES = {
  low: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  medium: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  high: 'bg-orange-50 text-orange-700 ring-orange-600/20',
  urgent: 'bg-red-50 text-red-700 ring-red-600/20',
}

export function statusLabel(value) {
  return STATUS_OPTIONS.find((o) => o.value === value)?.label || value
}

export function priorityLabel(value) {
  return PRIORITY_OPTIONS.find((o) => o.value === value)?.label || value
}

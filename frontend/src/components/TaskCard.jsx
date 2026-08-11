import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import PriorityBadge from './PriorityBadge'
import { formatDate, isOverdue } from '../utils/format'

export default function TaskCard({ task }) {
  const navigate = useNavigate()
  const overdue = isOverdue(task.dueDate, task.status)

  return (
    <button
      type="button"
      onClick={() => navigate(`/tasks/${task.id}`)}
      className="flex w-full flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
        <PriorityBadge priority={task.priority} />
      </div>
      {task.description && <p className="line-clamp-2 text-xs text-slate-500">{task.description}</p>}
      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
        <StatusBadge status={task.status} />
        <span className={overdue ? 'font-medium text-red-600' : ''}>Due {formatDate(task.dueDate)}</span>
      </div>
      {task.assignee && (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-[10px] font-semibold text-brand-700">
            {task.assignee.name?.charAt(0)}
          </span>
          {task.assignee.name}
        </div>
      )}
    </button>
  )
}

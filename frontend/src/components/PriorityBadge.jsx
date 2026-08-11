import clsx from 'clsx'
import { PRIORITY_STYLES, priorityLabel } from '../utils/badges'

export default function PriorityBadge({ priority, className }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium,
        className,
      )}
    >
      {priorityLabel(priority)}
    </span>
  )
}

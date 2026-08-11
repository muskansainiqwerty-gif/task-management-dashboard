import clsx from 'clsx'
import { STATUS_STYLES, statusLabel } from '../utils/badges'

export default function StatusBadge({ status, className }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
        STATUS_STYLES[status] || STATUS_STYLES.pending,
        className,
      )}
    >
      {statusLabel(status)}
    </span>
  )
}

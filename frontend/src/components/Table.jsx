import clsx from 'clsx'

export default function Table({ columns, data, rowKey, onRowClick, sortBy, sortOrder, onSort }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={clsx(
                  'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500',
                  col.sortKey && 'cursor-pointer select-none hover:text-slate-700',
                )}
                onClick={() => col.sortKey && onSort?.(col.sortKey)}
              >
                <span className="inline-flex items-center gap-1">
                  {col.header}
                  {col.sortKey && sortBy === col.sortKey && <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {data.map((row) => (
            <tr
              key={row[rowKey]}
              className={clsx('transition-colors', onRowClick && 'cursor-pointer hover:bg-slate-50')}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-sm text-slate-700">
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

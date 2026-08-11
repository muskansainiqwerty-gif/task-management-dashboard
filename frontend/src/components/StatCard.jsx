import clsx from 'clsx'

export default function StatCard({ label, value, accent = 'slate', isLoading }) {
  const accents = {
    slate: 'text-slate-900',
    blue: 'text-blue-600',
    emerald: 'text-emerald-600',
    red: 'text-red-600',
    amber: 'text-amber-600',
    brand: 'text-brand-600',
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      {isLoading ? (
        <div className="mt-2 h-7 w-12 animate-pulse rounded bg-slate-200" />
      ) : (
        <p className={clsx('mt-1 text-2xl font-semibold', accents[accent])}>{value}</p>
      )}
    </div>
  )
}

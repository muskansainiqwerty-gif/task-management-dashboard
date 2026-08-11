import { useQuery } from '@tanstack/react-query'
import { externalService } from '../services/externalService'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import { extractErrorMessage } from '../services/api'

export default function ExternalDirectoryPage() {
  const directoryQuery = useQuery({ queryKey: ['external', 'users'], queryFn: externalService.getDirectory })

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">External Directory</h1>
        <p className="mt-1 text-sm text-slate-500">
          Live contact data pulled from the JSONPlaceholder public API — demonstrates the external integration.
        </p>
      </div>

      {directoryQuery.isError ? (
        <ErrorState message={extractErrorMessage(directoryQuery.error)} onRetry={directoryQuery.refetch} />
      ) : directoryQuery.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-lg bg-slate-200" />
          ))}
        </div>
      ) : directoryQuery.data.length === 0 ? (
        <EmptyState title="No external contacts found" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {directoryQuery.data.map((person) => (
            <div key={person.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                  {person.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{person.name}</p>
                  <p className="text-xs text-slate-500">{person.email}</p>
                </div>
              </div>
              {person.company?.name && (
                <p className="mt-3 text-xs text-slate-500">Company: {person.company.name}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

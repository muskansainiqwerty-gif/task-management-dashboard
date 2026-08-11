import { Link } from 'react-router-dom'
import { useDashboard } from '../hooks/useDashboard'
import { useTasks } from '../hooks/useTasks'
import StatCard from '../components/StatCard'
import TaskCard from '../components/TaskCard'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import { extractErrorMessage } from '../services/api'

export default function DashboardPage() {
  const summaryQuery = useDashboard()
  const recentTasksQuery = useTasks({ page: 1, limit: 6, sortBy: 'createdAt', sortOrder: 'desc' })

  const summary = summaryQuery.data

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Overview of your team&apos;s work.</p>
      </div>

      {summaryQuery.isError ? (
        <ErrorState message={extractErrorMessage(summaryQuery.error)} onRetry={summaryQuery.refetch} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard label="Total Tasks" value={summary?.total ?? 0} isLoading={summaryQuery.isLoading} />
          <StatCard label="Pending" value={summary?.pending ?? 0} accent="slate" isLoading={summaryQuery.isLoading} />
          <StatCard label="In Progress" value={summary?.inProgress ?? 0} accent="blue" isLoading={summaryQuery.isLoading} />
          <StatCard label="Completed" value={summary?.completed ?? 0} accent="emerald" isLoading={summaryQuery.isLoading} />
          <StatCard label="Overdue" value={summary?.overdue ?? 0} accent="red" isLoading={summaryQuery.isLoading} />
          <StatCard label="Assigned to Me" value={summary?.assignedToMe ?? 0} accent="brand" isLoading={summaryQuery.isLoading} />
        </div>
      )}

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent tasks</h2>
          <Link to="/tasks" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            View all
          </Link>
        </div>

        {recentTasksQuery.isError ? (
          <ErrorState message={extractErrorMessage(recentTasksQuery.error)} onRetry={recentTasksQuery.refetch} />
        ) : recentTasksQuery.isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-lg bg-slate-200" />
            ))}
          </div>
        ) : recentTasksQuery.data.data.length === 0 ? (
          <EmptyState title="No tasks yet" description="Create your first task to get started." />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentTasksQuery.data.data.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

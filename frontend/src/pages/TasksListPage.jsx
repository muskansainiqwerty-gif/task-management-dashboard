import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useTasks } from '../hooks/useTasks'
import { useUsers } from '../hooks/useUsers'
import { useDebounce } from '../hooks/useDebounce'
import { taskService } from '../services/taskService'
import { extractErrorMessage } from '../services/api'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import Table from '../components/Table'
import Pagination from '../components/Pagination'
import StatusBadge from '../components/StatusBadge'
import PriorityBadge from '../components/PriorityBadge'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import TaskFormModal from '../components/TaskFormModal'
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../utils/badges'
import { formatDate, isOverdue } from '../utils/format'

const LIMIT = 10

export default function TasksListPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const usersQuery = useUsers()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [assignee, setAssignee] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('desc')
  const [page, setPage] = useState(1)
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const debouncedSearch = useDebounce(search, 400)

  const params = useMemo(
    () => ({
      page,
      limit: LIMIT,
      sortBy,
      sortOrder,
      ...(status && { status }),
      ...(priority && { priority }),
      ...(assignee && { assignee }),
      ...(debouncedSearch && { search: debouncedSearch }),
    }),
    [page, sortBy, sortOrder, status, priority, assignee, debouncedSearch],
  )

  const tasksQuery = useTasks(params)

  const createMutation = useMutation({
    mutationFn: taskService.create,
    onSuccess: () => {
      toast.success('Task created')
      setIsCreateOpen(false)
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  const updateFilter = (setter) => (e) => {
    setter(e.target.value)
    setPage(1)
  }

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(key)
      setSortOrder('asc')
    }
    setPage(1)
  }

  const columns = [
    { key: 'title', header: 'Task', sortKey: 'title', render: (row) => <span className="font-medium text-slate-900">{row.title}</span> },
    { key: 'assignee', header: 'Assignee', render: (row) => row.assignee?.name || <span className="text-slate-400">Unassigned</span> },
    { key: 'priority', header: 'Priority', sortKey: 'priority', render: (row) => <PriorityBadge priority={row.priority} /> },
    { key: 'status', header: 'Status', sortKey: 'status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'dueDate',
      header: 'Due date',
      sortKey: 'dueDate',
      render: (row) => (
        <span className={isOverdue(row.dueDate, row.status) ? 'font-medium text-red-600' : ''}>
          {formatDate(row.dueDate)}
        </span>
      ),
    },
    { key: 'createdAt', header: 'Created', sortKey: 'createdAt', render: (row) => formatDate(row.createdAt) },
    { key: 'updatedAt', header: 'Updated', sortKey: 'updatedAt', render: (row) => formatDate(row.updatedAt) },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">Search, filter, and manage every task in one place.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>+ New task</Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Input placeholder="Search tasks..." value={search} onChange={updateFilter(setSearch)} />
        <Select placeholder="All statuses" value={status} onChange={updateFilter(setStatus)} options={STATUS_OPTIONS} />
        <Select placeholder="All priorities" value={priority} onChange={updateFilter(setPriority)} options={PRIORITY_OPTIONS} />
        <Select
          placeholder="All assignees"
          value={assignee}
          onChange={updateFilter(setAssignee)}
          options={(usersQuery.data || []).map((u) => ({ value: String(u.id), label: u.name }))}
        />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        {tasksQuery.isError ? (
          <div className="p-6">
            <ErrorState message={extractErrorMessage(tasksQuery.error)} onRetry={tasksQuery.refetch} />
          </div>
        ) : tasksQuery.isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ) : tasksQuery.data.data.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No tasks match your filters" description="Try adjusting search or filters, or create a new task." />
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={tasksQuery.data.data}
              rowKey="id"
              onRowClick={(row) => navigate(`/tasks/${row.id}`)}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
            />
            <Pagination page={page} limit={LIMIT} total={tasksQuery.data.total} onPageChange={setPage} />
          </>
        )}
      </div>

      <TaskFormModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={(payload) => createMutation.mutateAsync(payload)}
        isSubmitting={createMutation.isPending}
      />
    </div>
  )
}

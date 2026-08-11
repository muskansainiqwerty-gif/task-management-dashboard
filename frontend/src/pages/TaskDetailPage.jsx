import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { taskService } from '../services/taskService'
import { extractErrorMessage } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useUsers } from '../hooks/useUsers'
import StatusBadge from '../components/StatusBadge'
import PriorityBadge from '../components/PriorityBadge'
import Select from '../components/Select'
import Input from '../components/Input'
import Textarea from '../components/Textarea'
import Button from '../components/Button'
import ConfirmDialog from '../components/ConfirmDialog'
import ErrorState from '../components/ErrorState'
import { FullPageSpinner } from '../components/Spinner'
import { STATUS_OPTIONS, PRIORITY_OPTIONS, statusLabel, priorityLabel } from '../utils/badges'
import { formatDate, formatDateTime, isOverdue, toDateInputValue } from '../utils/format'

const FIELD_LABELS = {
  status: 'status',
  priority: 'priority',
  assigned_to: 'assignee',
  due_date: 'due date',
}

export default function TaskDetailPage() {
  const { id } = useParams()
  const taskId = Number(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user, isAdmin } = useAuth()
  const usersQuery = useUsers()

  const [isEditingDetails, setIsEditingDetails] = useState(false)
  const [titleDraft, setTitleDraft] = useState('')
  const [descriptionDraft, setDescriptionDraft] = useState('')
  const [commentDraft, setCommentDraft] = useState('')
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const taskQuery = useQuery({ queryKey: ['tasks', taskId], queryFn: () => taskService.getById(taskId) })
  const commentsQuery = useQuery({ queryKey: ['tasks', taskId, 'comments'], queryFn: () => taskService.getComments(taskId) })
  const activitiesQuery = useQuery({ queryKey: ['tasks', taskId, 'activities'], queryFn: () => taskService.getActivities(taskId) })

  const invalidateTask = () => {
    queryClient.invalidateQueries({ queryKey: ['tasks', taskId] })
    queryClient.invalidateQueries({ queryKey: ['tasks'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }

  const updateMutation = useMutation({
    mutationFn: (payload) => taskService.update(taskId, payload),
    onSuccess: () => {
      invalidateTask()
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId, 'activities'] })
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  })

  const deleteMutation = useMutation({
    mutationFn: () => taskService.remove(taskId),
    onSuccess: () => {
      toast.success('Task deleted')
      invalidateTask()
      navigate('/tasks')
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error))
      setIsDeleteOpen(false)
    },
  })

  const commentMutation = useMutation({
    mutationFn: (comment) => taskService.addComment(taskId, comment),
    onSuccess: () => {
      setCommentDraft('')
      queryClient.invalidateQueries({ queryKey: ['tasks', taskId, 'comments'] })
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  })

  const task = taskQuery.data

  const canModify = useMemo(() => {
    if (!task || !user) return false
    return isAdmin || task.createdBy === user.id || task.assignedTo === user.id
  }, [task, user, isAdmin])

  const canDelete = useMemo(() => {
    if (!task || !user) return false
    return isAdmin || task.createdBy === user.id
  }, [task, user, isAdmin])

  const timeline = useMemo(() => {
    const commentItems = (commentsQuery.data || []).map((c) => ({
      type: 'comment',
      id: `comment-${c.id}`,
      createdAt: c.createdAt,
      user: c.user,
      comment: c.comment,
    }))
    const activityItems = (activitiesQuery.data || []).map((a) => ({
      type: 'activity',
      id: `activity-${a.id}`,
      createdAt: a.createdAt,
      user: a.user,
      fieldChanged: a.fieldChanged,
      oldValue: a.oldValue,
      newValue: a.newValue,
    }))
    return [...commentItems, ...activityItems].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  }, [commentsQuery.data, activitiesQuery.data])

  if (taskQuery.isLoading) return <FullPageSpinner />
  if (taskQuery.isError) return <ErrorState message={extractErrorMessage(taskQuery.error)} onRetry={taskQuery.refetch} />

  const startEditingDetails = () => {
    setTitleDraft(task.title)
    setDescriptionDraft(task.description || '')
    setIsEditingDetails(true)
  }

  const saveDetails = async () => {
    await updateMutation.mutateAsync({ title: titleDraft, description: descriptionDraft })
    setIsEditingDetails(false)
  }

  const overdue = isOverdue(task.dueDate, task.status)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button onClick={() => navigate('/tasks')} className="text-sm font-medium text-slate-500 hover:text-slate-700">
        ← Back to tasks
      </button>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          {isEditingDetails ? (
            <div className="flex-1 space-y-3">
              <Input value={titleDraft} onChange={(e) => setTitleDraft(e.target.value)} />
              <Textarea value={descriptionDraft} onChange={(e) => setDescriptionDraft(e.target.value)} />
              <div className="flex gap-2">
                <Button size="sm" onClick={saveDetails} isLoading={updateMutation.isPending}>
                  Save
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setIsEditingDetails(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex-1">
              <h1 className="text-xl font-semibold text-slate-900">{task.title}</h1>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                {task.description || <span className="text-slate-400">No description provided.</span>}
              </p>
            </div>
          )}

          {canModify && !isEditingDetails && (
            <Button size="sm" variant="secondary" onClick={startEditingDetails}>
              Edit
            </Button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <FieldControl label="Status">
            {canModify ? (
              <Select
                value={task.status}
                options={STATUS_OPTIONS}
                disabled={updateMutation.isPending}
                onChange={(e) => updateMutation.mutate({ status: e.target.value })}
              />
            ) : (
              <StatusBadge status={task.status} />
            )}
          </FieldControl>

          <FieldControl label="Priority">
            {canModify ? (
              <Select
                value={task.priority}
                options={PRIORITY_OPTIONS}
                disabled={updateMutation.isPending}
                onChange={(e) => updateMutation.mutate({ priority: e.target.value })}
              />
            ) : (
              <PriorityBadge priority={task.priority} />
            )}
          </FieldControl>

          <FieldControl label="Assignee">
            {canModify ? (
              <Select
                value={task.assignedTo ? String(task.assignedTo) : ''}
                placeholder="Unassigned"
                options={(usersQuery.data || []).map((u) => ({ value: String(u.id), label: u.name }))}
                disabled={updateMutation.isPending}
                onChange={(e) => updateMutation.mutate({ assignedTo: e.target.value ? Number(e.target.value) : undefined })}
              />
            ) : (
              <p className="text-sm text-slate-700">{task.assignee?.name || 'Unassigned'}</p>
            )}
          </FieldControl>

          <FieldControl label="Due date">
            {canModify ? (
              <Input
                type="date"
                value={toDateInputValue(task.dueDate)}
                disabled={updateMutation.isPending}
                onChange={(e) => updateMutation.mutate({ dueDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
              />
            ) : (
              <p className={overdue ? 'text-sm font-medium text-red-600' : 'text-sm text-slate-700'}>{formatDate(task.dueDate)}</p>
            )}
          </FieldControl>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span>
            Created by {task.creator?.name || 'Unknown'} on {formatDate(task.createdAt)}
          </span>
          {canDelete && (
            <Button variant="danger" size="sm" onClick={() => setIsDeleteOpen(true)}>
              Delete task
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">Activity &amp; comments</h2>

        <div className="space-y-4">
          {timeline.length === 0 && <p className="text-sm text-slate-400">No activity yet.</p>}
          {timeline.map((item) => (
            <div key={item.id} className="flex gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                {item.user?.name?.charAt(0) || '?'}
              </div>
              <div className="flex-1">
                {item.type === 'comment' ? (
                  <div className="rounded-md bg-slate-50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-900">{item.user?.name}</span>
                      <span className="text-xs text-slate-400">{formatDateTime(item.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{item.comment}</p>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    <span className="font-medium text-slate-700">{item.user?.name}</span> changed{' '}
                    {FIELD_LABELS[item.fieldChanged] || item.fieldChanged} from{' '}
                    <span className="font-medium">{formatFieldValue(item.fieldChanged, item.oldValue, usersQuery.data)}</span> to{' '}
                    <span className="font-medium">{formatFieldValue(item.fieldChanged, item.newValue, usersQuery.data)}</span>
                    <span className="ml-2 text-xs text-slate-400">{formatDateTime(item.createdAt)}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <form
          className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (!commentDraft.trim()) return
            commentMutation.mutate(commentDraft.trim())
          }}
        >
          <Textarea
            placeholder="Add a comment..."
            rows={2}
            value={commentDraft}
            onChange={(e) => setCommentDraft(e.target.value)}
          />
          <div>
            <Button type="submit" size="sm" isLoading={commentMutation.isPending}>
              Add comment
            </Button>
          </div>
        </form>
      </div>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={() => deleteMutation.mutate()}
        title="Delete task"
        description="This will permanently delete this task and its comments/activity. This cannot be undone."
        confirmLabel="Delete"
        isLoading={deleteMutation.isPending}
      />
    </div>
  )
}

function FieldControl({ label, children }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      {children}
    </div>
  )
}

function formatFieldValue(field, value, users) {
  if (value === null || value === undefined || value === '') return '—'
  if (field === 'status') return statusLabel(value)
  if (field === 'priority') return priorityLabel(value)
  if (field === 'due_date') return formatDate(value)
  if (field === 'assigned_to') return users?.find((u) => String(u.id) === String(value))?.name || value
  return value
}

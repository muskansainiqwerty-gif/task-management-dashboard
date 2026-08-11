import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Modal from './Modal'
import Input from './Input'
import Textarea from './Textarea'
import Select from './Select'
import Button from './Button'
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../utils/badges'
import { useUsers } from '../hooks/useUsers'
import { extractErrorMessage } from '../services/api'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  assignedTo: z.string().optional(),
  dueDate: z.string().optional(),
})

export default function TaskFormModal({ isOpen, onClose, onSubmit, isSubmitting }) {
  const usersQuery = useUsers()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { status: 'pending', priority: 'medium' },
  })

  const handleClose = () => {
    reset()
    onClose()
  }

  const submit = async (values) => {
    try {
      await onSubmit({
        title: values.title,
        description: values.description || undefined,
        status: values.status || undefined,
        priority: values.priority || undefined,
        assignedTo: values.assignedTo ? Number(values.assignedTo) : undefined,
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
      })
      reset()
    } catch (error) {
      toast.error(extractErrorMessage(error))
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New task" size="lg">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Input label="Title" placeholder="e.g. Set up staging environment" error={errors.title?.message} {...register('title')} />
        <Textarea label="Description" placeholder="Add more detail about this task" {...register('description')} />
        <div className="grid grid-cols-2 gap-4">
          <Select label="Status" options={STATUS_OPTIONS} {...register('status')} />
          <Select label="Priority" options={PRIORITY_OPTIONS} {...register('priority')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Assignee"
            placeholder="Unassigned"
            options={(usersQuery.data || []).map((u) => ({ value: String(u.id), label: u.name }))}
            {...register('assignedTo')}
          />
          <Input label="Due date" type="date" {...register('dueDate')} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Create task
          </Button>
        </div>
      </form>
    </Modal>
  )
}

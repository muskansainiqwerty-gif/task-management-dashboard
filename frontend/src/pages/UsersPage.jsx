import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useUsers } from '../hooks/useUsers'
import { userService } from '../services/userService'
import { extractErrorMessage } from '../services/api'
import Table from '../components/Table'
import Button from '../components/Button'
import Modal from '../components/Modal'
import Input from '../components/Input'
import Select from '../components/Select'
import ErrorState from '../components/ErrorState'
import { formatDate } from '../utils/format'

const ROLE_OPTIONS = [
  { value: 'member', label: 'Member' },
  { value: 'admin', label: 'Admin' },
]

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.string().min(1),
})

export default function UsersPage() {
  const usersQuery = useUsers()
  const queryClient = useQueryClient()
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { role: 'member' } })

  const createMutation = useMutation({
    mutationFn: userService.create,
    onSuccess: () => {
      toast.success('User created')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setIsCreateOpen(false)
      reset()
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  })

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => userService.updateRole(id, role),
    onSuccess: () => {
      toast.success('Role updated')
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  })

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <Select
          value={row.role}
          options={ROLE_OPTIONS}
          className="w-32"
          onChange={(e) => roleMutation.mutate({ id: row.id, role: e.target.value })}
        />
      ),
    },
    { key: 'createdAt', header: 'Joined', render: (row) => formatDate(row.createdAt) },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Users</h1>
          <p className="mt-1 text-sm text-slate-500">Manage team members and their roles.</p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)}>+ New user</Button>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        {usersQuery.isError ? (
          <div className="p-6">
            <ErrorState message={extractErrorMessage(usersQuery.error)} onRetry={usersQuery.refetch} />
          </div>
        ) : usersQuery.isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-slate-100" />
            ))}
          </div>
        ) : (
          <Table columns={columns} data={usersQuery.data} rowKey="id" />
        )}
      </div>

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="New user">
        <form
          onSubmit={handleSubmit((values) => createMutation.mutate(values))}
          className="space-y-4"
        >
          <Input label="Full name" error={errors.name?.message} {...register('name')} />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
          <Input label="Temporary password" type="password" error={errors.password?.message} {...register('password')} />
          <Select label="Role" options={ROLE_OPTIONS} {...register('role')} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Create user
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

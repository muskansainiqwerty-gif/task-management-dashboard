import { useQuery } from '@tanstack/react-query'
import { taskService } from '../services/taskService'

export function useTasks(params) {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => taskService.list(params),
    placeholderData: (previousData) => previousData,
  })
}

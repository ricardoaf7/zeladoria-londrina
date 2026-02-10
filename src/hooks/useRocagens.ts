import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

// Hook para buscar rocagens de uma área
export function useRocagens(areaId: number) {
  return useQuery({
    queryKey: ['rocagens', areaId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('rocagens')
        .select('*')
        .eq('area_id', areaId)
        .order('data_rocagem', { ascending: false })

      if (error) throw error
      return data
    },
    enabled: !!areaId
  })
}

// Hook para criar nova rocagem
export function useCreateRocagem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (rocagemData: {
      area_id: number
      data_rocagem: string
      proxima_rocagem?: string
      responsavel?: string
      equipamento?: string
      tempo_execucao?: number
      observacoes?: string
      status?: string
    }) => {
      const { data, error } = await supabase
        .from('rocagens')
        .insert(rocagemData)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['rocagens', data.area_id] })
      queryClient.invalidateQueries({ queryKey: ['areas'] })
      queryClient.invalidateQueries({ queryKey: ['areas', 'stats'] })
    }
  })
}

// Hook para atualizar rocagem
export function useUpdateRocagem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: {
      id: string
      data_rocagem?: string
      proxima_rocagem?: string
      responsavel?: string
      equipamento?: string
      tempo_execucao?: number
      observacoes?: string
      status?: string
    }) => {
      const { data, error } = await supabase
        .from('rocagens')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['rocagens', data.area_id] })
      queryClient.invalidateQueries({ queryKey: ['areas'] })
      queryClient.invalidateQueries({ queryKey: ['areas', 'stats'] })
    }
  })
}

// Hook para deletar rocagem
export function useDeleteRocagem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, areaId }: { id: string; areaId: number }) => {
      const { error } = await supabase
        .from('rocagens')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { id, areaId }
    },
    onSuccess: ({ areaId }) => {
      queryClient.invalidateQueries({ queryKey: ['rocagens', areaId] })
      queryClient.invalidateQueries({ queryKey: ['areas'] })
      queryClient.invalidateQueries({ queryKey: ['areas', 'stats'] })
    }
  })
}
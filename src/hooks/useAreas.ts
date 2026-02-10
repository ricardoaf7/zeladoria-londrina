import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

// Hook para buscar todas as áreas
export function useAreas() {
  return useQuery({
    queryKey: ['areas'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('areas')
        .select('*')
        .order('bairro', { ascending: true })

      if (error) throw error
      return data
    }
  })
}

// Hook para buscar área por ID
export function useArea(id: number) {
  return useQuery({
    queryKey: ['areas', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('areas')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return data
    },
    enabled: !!id
  })
}

// Hook para buscar áreas por bairro
export function useAreasByBairro(bairro: string) {
  return useQuery({
    queryKey: ['areas', 'bairro', bairro],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('areas')
        .select('*')
        .eq('bairro', bairro)
        .order('endereco', { ascending: true })

      if (error) throw error
      return data
    },
    enabled: !!bairro
  })
}

// Hook para buscar áreas por status
export function useAreasByStatus(status: string) {
  return useQuery({
    queryKey: ['areas', 'status', status],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('areas')
        .select('*')
        .eq('status', status)
        .order('proxima_previsao', { ascending: true })

      if (error) throw error
      return data
    },
    enabled: !!status
  })
}

// Hook para buscar estatísticas das áreas
export function useAreasStats() {
  return useQuery({
    queryKey: ['areas', 'stats'],
    queryFn: async () => {
      // Buscar todas as áreas para calcular estatísticas
      const { data: allAreas, error: areasError } = await supabase
        .from('areas')
        .select('*')

      if (areasError) throw areasError

      if (!allAreas) {
        return {
          total: 0,
          byStatus: [],
          pendingCount: 0,
          pendingAreas: []
        }
      }

      // Calcular estatísticas manualmente
      const total = allAreas.length
      
      // Agrupar por status
      const statusCounts = allAreas.reduce((acc, area) => {
        const status = area.status || 'Pendente'
        acc[status] = (acc[status] || 0) + 1
        return acc
      }, {} as Record<string, number>)

      const byStatus = Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count
      }))

      // Buscar áreas pendentes (próximas a vencer)
      const today = new Date().toISOString().split('T')[0]
      const pendingAreas = allAreas.filter(area => 
        area.status === 'Pendente' && 
        area.proxima_previsao && 
        area.proxima_previsao <= today
      )

      return {
        total,
        byStatus,
        pendingCount: pendingAreas.length,
        pendingAreas
      }
    }
  })
}
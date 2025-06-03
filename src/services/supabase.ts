// supabase.ts - Configuração do cliente Supabase
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos para o banco de dados
export interface FlowRecord {
  id: string
  title: string
  description?: string
  nodes: any[] // JSON array
  edges: any[] // JSON array
  metadata: {
    version: string
    created_at: string
    updated_at: string
    node_count: number
    edge_count: number
    has_interactive_nodes: boolean
    interactive_nodes_count: number
    used_shapes: string[]
    flow_complexity: 'simple' | 'medium' | 'complex'
  }
  settings: {
    background_variant?: string
    snap_to_grid?: boolean
    snap_grid_size?: number[]
    default_node_style?: any
    default_edge_style?: any
  }
  created_at: string
  updated_at: string
  published_at: string
  user_id?: string
  is_public: boolean
  tags?: string[]
  category?: string
}
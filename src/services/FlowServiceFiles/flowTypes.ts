// PainelResumo/flowTypes.ts - Tipos e interfaces para flows
import type { Node, Edge } from 'reactflow'

export interface FlowData {
  id: string
  title: string
  nodes: Node[]
  edges: Edge[]
  publishedAt: Date
  description?: string
  tags?: string[]
  category?: string
  isPublic?: boolean
}

export interface FlowRecord {
  id: string
  title: string
  description: string
  nodes: any[]
  edges: any[]
  metadata: any
  settings: any
  published_at: string
  is_public: boolean
  tags: string[]
  category: string
  created_at?: string
  updated_at?: string
}

export interface FlowResult<T = any> {
  success: boolean
  error?: string
  data?: T
}

export interface FlowLoadResult extends FlowResult<FlowData> {
  flow?: FlowData
}

export interface FlowListResult extends FlowResult<FlowData[]> {
  flows?: FlowData[]
}

export interface FlowSaveResult extends FlowResult {
  id?: string
}

export interface FlowPublicResult extends FlowResult {
  publicUrl?: string
}

export interface FlowDuplicateResult extends FlowResult {
  newFlowId?: string
}

export interface FlowAnalytics {
  totalViews: number
  uniqueIps: number
  recentViews: Array<{ viewedAt: string; userAgent?: string; referrer?: string }>
}

export interface FlowAnalyticsResult extends FlowResult<FlowAnalytics> {
  analytics?: FlowAnalytics
}
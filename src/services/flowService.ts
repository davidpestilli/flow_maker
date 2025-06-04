// flowService.ts - Serviços para gerenciar fluxos no Supabase (ATUALIZADO)
import { supabase } from './supabase'
import type { FlowRecord } from './supabase'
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
  // NOVO: Campo para fluxos públicos
  isPublic?: boolean
}

export class FlowService {
  /**
   * Salva um fluxo no Supabase
   */
  static async saveFlow(flowData: FlowData): Promise<{ success: boolean; error?: string; id?: string }> {
    try {
      // Analisar complexidade do fluxo
      const metadata = this.analyzeFlowMetadata(flowData.nodes, flowData.edges)
      
      // Preparar dados para o banco
      const flowRecord: Omit<FlowRecord, 'created_at' | 'updated_at'> = {
        id: flowData.id,
        title: flowData.title,
        description: flowData.description || '',
        nodes: this.sanitizeNodes(flowData.nodes),
        edges: this.sanitizeEdges(flowData.edges),
        metadata: {
          version: '1.0',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          ...metadata
        },
        settings: {
          background_variant: 'dots',
          snap_to_grid: true,
          snap_grid_size: [15, 15],
          default_node_style: {
            backgroundColor: '#ffffff',
            borderColor: '#9ca3af',
            textColor: '#000000'
          },
          default_edge_style: {
            stroke: '#374151',
            strokeWidth: 2,
            animated: true
          }
        },
        published_at: flowData.publishedAt.toISOString(),
        is_public: flowData.isPublic || false, // NOVO
        tags: flowData.tags || [],
        category: flowData.category || 'general'
      }

      // Verificar se já existe (update) ou criar novo (insert)
      const { data: existingFlow } = await supabase
        .from('flows')
        .select('id')
        .eq('id', flowData.id)
        .single()

      let result
      if (existingFlow) {
        // Atualizar fluxo existente
        const updateData = {
          ...flowRecord,
          updated_at: new Date().toISOString()
        }
        
        result = await supabase
          .from('flows')
          .update(updateData)
          .eq('id', flowData.id)
          .select()
      } else {
        // Criar novo fluxo
        result = await supabase
          .from('flows')
          .insert([{
            ...flowRecord,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }])
          .select()
      }

      if (result.error) {
        console.error('Erro ao salvar fluxo:', result.error)
        return { success: false, error: result.error.message }
      }

      return { success: true, id: flowData.id }
    } catch (error) {
      console.error('Erro ao salvar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * NOVO: Tornar um fluxo público
   */
  static async makeFlowPublic(flowId: string): Promise<{ success: boolean; error?: string; publicUrl?: string }> {
    try {
      const { error } = await supabase
        .from('flows')
        .update({ 
          is_public: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', flowId)

      if (error) {
        console.error('Erro ao tornar fluxo público:', error)
        return { success: false, error: error.message }
      }

      // Gerar URL pública
      const publicUrl = `${window.location.origin}/view/${flowId}`

      return { 
        success: true, 
        publicUrl 
      }
    } catch (error) {
      console.error('Erro ao tornar fluxo público:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * NOVO: Tornar um fluxo privado
   */
  static async makeFlowPrivate(flowId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('flows')
        .update({ 
          is_public: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', flowId)

      if (error) {
        console.error('Erro ao tornar fluxo privado:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      console.error('Erro ao tornar fluxo privado:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * NOVO: Carregar um fluxo público (acesso anônimo)
   */
  static async loadPublicFlow(flowId: string): Promise<{ success: boolean; flow?: FlowData; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .eq('id', flowId)
        .eq('is_public', true)
        .single()

      if (error) {
        console.error('Erro ao carregar fluxo público:', error)
        return { success: false, error: error.message }
      }

      if (!data) {
        return { success: false, error: 'Fluxo não encontrado ou não é público' }
      }

      const flow: FlowData = {
        id: data.id,
        title: data.title,
        description: data.description || '',
        nodes: data.nodes || [],
        edges: data.edges || [],
        publishedAt: new Date(data.published_at),
        tags: data.tags || [],
        category: data.category || 'general',
        isPublic: data.is_public
      }

      return { success: true, flow }
    } catch (error) {
      console.error('Erro ao carregar fluxo público:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * NOVO: Registrar visualização de um fluxo público
   */
  static async logFlowView(flowId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Tentar capturar o user agent (pode falhar em alguns ambientes)
      let userAgent = null
      let referrer = null

      try {
        userAgent = navigator.userAgent
        referrer = document.referrer || null
        // IP será capturado pelo Supabase automaticamente via headers
      } catch (e) {
        // Ignorar erros de acesso a navigator
      }

      const { error } = await supabase
        .from('flow_views')
        .insert({
          flow_id: flowId,
          viewed_at: new Date().toISOString(),
          user_agent: userAgent,
          referrer: referrer
        })

      if (error) {
        // Não bloquear visualização se analytics falhar
        console.warn('Falha ao registrar visualização:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      console.warn('Erro ao registrar visualização:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * NOVO: Obter analytics de um fluxo (apenas para o dono)
   */
  static async getFlowAnalytics(flowId: string): Promise<{ 
    success: boolean; 
    analytics?: { 
      totalViews: number; 
      uniqueIps: number; 
      recentViews: Array<{ viewedAt: string; userAgent?: string; referrer?: string }> 
    }; 
    error?: string 
  }> {
    try {
      const { data, error } = await supabase
        .from('flow_views')
        .select('*')
        .eq('flow_id', flowId)
        .order('viewed_at', { ascending: false })

      if (error) {
        console.error('Erro ao carregar analytics:', error)
        return { success: false, error: error.message }
      }

      const totalViews = data?.length || 0
      const uniqueIps = new Set(data?.map(view => view.ip_address).filter(Boolean)).size
      const recentViews = (data || []).slice(0, 10).map(view => ({
        viewedAt: view.viewed_at,
        userAgent: view.user_agent,
        referrer: view.referrer
      }))

      return {
        success: true,
        analytics: {
          totalViews,
          uniqueIps,
          recentViews
        }
      }
    } catch (error) {
      console.error('Erro ao carregar analytics:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Carrega todos os fluxos do usuário (método existente atualizado)
   */
  static async loadFlows(): Promise<{ success: boolean; flows?: FlowData[]; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Erro ao carregar fluxos:', error)
        return { success: false, error: error.message }
      }

      const flows: FlowData[] = data?.map(record => ({
        id: record.id,
        title: record.title,
        description: record.description || '',
        nodes: record.nodes || [],
        edges: record.edges || [],
        publishedAt: new Date(record.published_at),
        tags: record.tags || [],
        category: record.category || 'general',
        isPublic: record.is_public || false // NOVO
      })) || []

      return { success: true, flows }
    } catch (error) {
      console.error('Erro ao carregar fluxos:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Carrega um fluxo específico (método existente - sem mudanças)
   */
  static async loadFlow(flowId: string): Promise<{ success: boolean; flow?: FlowData; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .eq('id', flowId)
        .single()

      if (error) {
        console.error('Erro ao carregar fluxo:', error)
        return { success: false, error: error.message }
      }

      if (!data) {
        return { success: false, error: 'Fluxo não encontrado' }
      }

      const flow: FlowData = {
        id: data.id,
        title: data.title,
        description: data.description || '',
        nodes: data.nodes || [],
        edges: data.edges || [],
        publishedAt: new Date(data.published_at),
        tags: data.tags || [],
        category: data.category || 'general',
        isPublic: data.is_public || false // NOVO
      }

      return { success: true, flow }
    } catch (error) {
      console.error('Erro ao carregar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  // ... métodos existentes (deleteFlow, duplicateFlow, etc.) permanecem inalterados

  /**
   * Exclui um fluxo
   */
  static async deleteFlow(flowId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('flows')
        .delete()
        .eq('id', flowId)

      if (error) {
        console.error('Erro ao excluir fluxo:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      console.error('Erro ao excluir fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Duplica um fluxo
   */
  static async duplicateFlow(originalFlowId: string, newTitle: string): Promise<{ success: boolean; newFlowId?: string; error?: string }> {
    try {
      // Carregar fluxo original
      const { success, flow, error } = await this.loadFlow(originalFlowId)
      
      if (!success || !flow) {
        return { success: false, error: error || 'Fluxo não encontrado' }
      }

      // Criar nova versão com IDs únicos
      const newFlowId = `flow-${Date.now()}`
      const duplicatedFlow: FlowData = {
        ...flow,
        id: newFlowId,
        title: newTitle,
        publishedAt: new Date(),
        isPublic: false, // NOVO: duplicatas começam como privadas
        nodes: flow.nodes.map(node => ({
          ...node,
          id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        })),
        edges: flow.edges.map(edge => ({
          ...edge,
          id: `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        }))
      }

      // Salvar nova versão
      const saveResult = await this.saveFlow(duplicatedFlow)
      
      if (!saveResult.success) {
        return { success: false, error: saveResult.error }
      }

      return { success: true, newFlowId }
    } catch (error) {
      console.error('Erro ao duplicar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Analisa metadados do fluxo
   */
  private static analyzeFlowMetadata(nodes: Node[], edges: Edge[]) {
    const interactiveNodes = nodes.filter(node => node.data.isInteractive && node.data.actionType !== 'none')
    const usedShapes = [...new Set(nodes.map(node => node.data.label || 'rectangle'))]
    
    let complexity: 'simple' | 'medium' | 'complex' = 'simple'
    if (nodes.length > 10 || edges.length > 15 || interactiveNodes.length > 5) {
      complexity = 'complex'
    } else if (nodes.length > 5 || edges.length > 7 || interactiveNodes.length > 2) {
      complexity = 'medium'
    }

    return {
      node_count: nodes.length,
      edge_count: edges.length,
      has_interactive_nodes: interactiveNodes.length > 0,
      interactive_nodes_count: interactiveNodes.length,
      used_shapes: usedShapes,
      flow_complexity: complexity
    }
  }

  /**
   * Sanitiza dados dos nós para salvar no banco
   */
  private static sanitizeNodes(nodes: Node[]): any[] {
    return nodes.map(node => ({
      id: node.id,
      type: node.type,
      position: node.position,
      data: {
        // Dados básicos
        label: node.data.label,
        text: node.data.text,
        
        // Estilo visual
        backgroundColor: node.data.backgroundColor,
        borderColor: node.data.borderColor,
        borderWidth: node.data.borderWidth,
        borderRadius: node.data.borderRadius,
        textColor: node.data.textColor,
        fontSize: node.data.fontSize,
        fontFamily: node.data.fontFamily,
        textAlign: node.data.textAlign,
        isBold: node.data.isBold,
        isItalic: node.data.isItalic,
        isStrikethrough: node.data.isStrikethrough,
        
        // Layout
        nodeWidth: node.data.nodeWidth,
        nodeHeight: node.data.nodeHeight,
        padding: node.data.padding,
        
        // Efeitos
        hasShadow: node.data.hasShadow,
        shadowOpacity: node.data.shadowOpacity,
        nodeOpacity: node.data.nodeOpacity,
        
        // Ícones e extras
        selectedIcon: node.data.selectedIcon,
        
        // Interatividade
        isInteractive: node.data.isInteractive,
        actionType: node.data.actionType,
        linkedFlowId: node.data.linkedFlowId,
        customContent: node.data.customContent,
        
        // Metadados internos (para debugging)
        _originalData: node.data
      },
      selected: false,
      dragging: false
    }))
  }

  /**
   * Sanitiza dados das edges para salvar no banco
   */
  private static sanitizeEdges(edges: Edge[]): any[] {
    return edges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle,
      targetHandle: edge.targetHandle,
      type: edge.type,
      animated: edge.animated,
      label: edge.label,
      style: edge.style,
      labelStyle: edge.labelStyle,
      markerEnd: edge.markerEnd,
      markerStart: edge.markerStart,
      data: edge.data,
      selected: false
    }))
  }

  /**
   * Verifica a conectividade com o Supabase
   */
  static async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('flows')
        .select('count')
        .limit(1)

      if (error) {
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Erro de conexão' }
    }
  }
}
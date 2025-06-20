// flowService.ts - Serviços para gerenciar fluxos no Supabase (Atualizado com suporte a containers)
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
  isPublic?: boolean
}

export class FlowService {
  /**
   * Salva um fluxo no Supabase (atualizado para containers)
   */
  static async saveFlow(flowData: FlowData): Promise<{ success: boolean; error?: string; id?: string }> {
    try {
      // Validar containers antes de salvar
      const containerValidation = this.validateContainers(flowData.nodes);
      if (!containerValidation.valid) {
        return { success: false, error: `Erro de validação: ${containerValidation.error}` };
      }

      // Analisar complexidade do fluxo incluindo containers
      const metadata = this.analyzeFlowMetadata(flowData.nodes, flowData.edges)
      const containerSettings = this.prepareContainerSettings(flowData.nodes);
      
      // Preparar dados para o banco
      const flowRecord: Omit<FlowRecord, 'created_at' | 'updated_at'> = {
        id: flowData.id,
        title: flowData.title,
        description: flowData.description || '',
        nodes: this.sanitizeNodes(flowData.nodes),
        edges: this.sanitizeEdges(flowData.edges),
        metadata: {
          version: '2.0', // Incrementar versão para suporte a containers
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
          },
          // Adicionar configurações de containers
          container_settings: containerSettings
        },
        published_at: flowData.publishedAt.toISOString(),
        is_public: flowData.isPublic || false,
        tags: flowData.tags || [],
        category: flowData.category || 'general'
      }

      // Log para debug
      console.log('💾 Salvando fluxo com containers:', {
        totalNodes: flowData.nodes.length,
        containerCount: metadata.container_count,
        containerTypes: metadata.used_container_types,
        containedNodes: metadata.total_contained_nodes
      });

      // Verificar se já existe (update) ou criar novo (insert)
      const { data: existingFlow } = await supabase
        .from('flows')
        .select('id, metadata')
        .eq('id', flowData.id)
        .single()

      let result
      if (existingFlow) {
        // Atualizar fluxo existente - preservar dados importantes
        const updateData = {
          ...flowRecord,
          updated_at: new Date().toISOString(),
          // Migrar dados antigos se necessário
          metadata: existingFlow.metadata?.version === '1.0' 
            ? this.migrateToContainerSupport({ ...existingFlow, ...flowRecord }).metadata
            : flowRecord.metadata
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
        console.error('❌ Erro ao salvar fluxo:', result.error)
        return { success: false, error: result.error.message }
      }

      console.log('✅ Fluxo salvo com sucesso:', flowData.id);
      return { success: true, id: flowData.id }
    } catch (error) {
      console.error('❌ Erro ao salvar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Carrega todos os fluxos do usuário (atualizado para containers)
   */
  static async loadFlows(): Promise<{ success: boolean; flows?: FlowData[]; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('❌ Erro ao carregar fluxos:', error)
        return { success: false, error: error.message }
      }

      const flows: FlowData[] = data?.map(record => {
        // Migrar dados antigos se necessário
        const migratedRecord = record.metadata?.version === '1.0' 
          ? this.migrateToContainerSupport(record)
          : record;

        // Restaurar dados de containers
        const restoredNodes = this.restoreContainerData(migratedRecord.nodes || []);

        return {
          id: migratedRecord.id,
          title: migratedRecord.title,
          description: migratedRecord.description || '',
          nodes: restoredNodes,
          edges: migratedRecord.edges || [],
          publishedAt: new Date(migratedRecord.published_at),
          tags: migratedRecord.tags || [],
          category: migratedRecord.category || 'general',
          isPublic: Boolean(migratedRecord.is_public)
        };
      }) || []

      console.log('📊 Fluxos carregados:', {
        total: flows.length,
        withContainers: flows.filter(f => f.nodes.some(n => this.isContainerType(n.data?.label))).length
      });

      return { success: true, flows }
    } catch (error) {
      console.error('❌ Erro ao carregar fluxos:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Carrega um fluxo específico (atualizado para containers)
   */
  static async loadFlow(flowId: string): Promise<{ success: boolean; flow?: FlowData; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .eq('id', flowId)
        .single()

      if (error) {
        console.error('❌ Erro ao carregar fluxo:', error)
        return { success: false, error: error.message }
      }

      if (!data) {
        return { success: false, error: 'Fluxo não encontrado' }
      }

      // Migrar dados antigos se necessário
      const migratedData = data.metadata?.version === '1.0' 
        ? this.migrateToContainerSupport(data)
        : data;

      // Restaurar dados de containers
      const restoredNodes = this.restoreContainerData(migratedData.nodes || []);

      const flow: FlowData = {
        id: migratedData.id,
        title: migratedData.title,
        description: migratedData.description || '',
        nodes: restoredNodes,
        edges: migratedData.edges || [],
        publishedAt: new Date(migratedData.published_at),
        tags: migratedData.tags || [],
        category: migratedData.category || 'general',
        isPublic: migratedData.is_public || false
      }

      console.log('📄 Fluxo carregado:', {
        id: flow.id,
        title: flow.title,
        nodeCount: flow.nodes.length,
        containerCount: flow.nodes.filter(n => this.isContainerType(n.data?.label)).length
      });

      return { success: true, flow }
    } catch (error) {
      console.error('❌ Erro ao carregar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Torna um fluxo público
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
        console.error('❌ Erro ao tornar fluxo público:', error)
        return { success: false, error: error.message }
      }

      // Gerar URL pública
      const publicUrl = `${window.location.origin}/view/${flowId}`

      console.log('🌐 Fluxo tornado público:', flowId);
      return { 
        success: true, 
        publicUrl 
      }
    } catch (error) {
      console.error('❌ Erro ao tornar fluxo público:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Torna um fluxo privado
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
        console.error('❌ Erro ao tornar fluxo privado:', error)
        return { success: false, error: error.message }
      }

      console.log('🔒 Fluxo tornado privado:', flowId);
      return { success: true }
    } catch (error) {
      console.error('❌ Erro ao tornar fluxo privado:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Carregar um fluxo público (acesso anônimo)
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
        console.error('❌ Erro ao carregar fluxo público:', error)
        return { success: false, error: error.message }
      }

      if (!data) {
        return { success: false, error: 'Fluxo não encontrado ou não é público' }
      }

      // Migrar dados antigos se necessário
      const migratedData = data.metadata?.version === '1.0' 
        ? this.migrateToContainerSupport(data)
        : data;

      // Restaurar dados de containers
      const restoredNodes = this.restoreContainerData(migratedData.nodes || []);

      const flow: FlowData = {
        id: migratedData.id,
        title: migratedData.title,
        description: migratedData.description || '',
        nodes: restoredNodes,
        edges: migratedData.edges || [],
        publishedAt: new Date(migratedData.published_at),
        tags: migratedData.tags || [],
        category: migratedData.category || 'general',
        isPublic: migratedData.is_public
      }

      return { success: true, flow }
    } catch (error) {
      console.error('❌ Erro ao carregar fluxo público:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Registrar visualização de um fluxo público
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
   * Obter analytics de um fluxo (apenas para o dono)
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
        console.error('❌ Erro ao carregar analytics:', error)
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
      console.error('❌ Erro ao carregar analytics:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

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
        console.error('❌ Erro ao excluir fluxo:', error)
        return { success: false, error: error.message }
      }

      console.log('🗑️ Fluxo excluído:', flowId);
      return { success: true }
    } catch (error) {
      console.error('❌ Erro ao excluir fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Duplica um fluxo (atualizado para containers)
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
      
      // Duplicar nós com novos IDs (incluindo containers)
      const idMapping = new Map<string, string>();
      const duplicatedNodes = flow.nodes.map(node => {
        const newNodeId = `${node.id}-copy-${Date.now()}`;
        idMapping.set(node.id, newNodeId);
        
        const duplicatedNode = {
          ...node,
          id: newNodeId,
          data: { ...node.data }
        };

        // Duplicar dados de container se existirem
        if (node.data?.containerData) {
          duplicatedNode.data.containerData = {
            ...node.data.containerData,
            // Atualizar IDs de nós contidos
            containedNodes: node.data.containerData.containedNodes?.map(
              (nodeId: string) => idMapping.get(nodeId) || nodeId
            ) || [],
            // Duplicar lanes se existirem
            lanes: node.data.containerData.lanes?.map((lane: any) => ({
              ...lane,
              id: this.generateId(),
              containedNodes: lane.containedNodes?.map(
                (nodeId: string) => idMapping.get(nodeId) || nodeId
              ) || []
            })),
            // Duplicar itens de lista se existirem
            listItems: node.data.containerData.listItems?.map((item: any) => ({
              ...item,
              id: this.generateId()
            }))
          };
        }

        return duplicatedNode;
      });

      // Duplicar edges com novos IDs
      const duplicatedEdges = flow.edges.map(edge => ({
        ...edge,
        id: `${edge.id}-copy-${Date.now()}`,
        source: idMapping.get(edge.source) || edge.source,
        target: idMapping.get(edge.target) || edge.target
      }));

      const duplicatedFlow: FlowData = {
        id: newFlowId,
        title: newTitle,
        description: `Cópia de: ${flow.description || flow.title}`,
        nodes: duplicatedNodes,
        edges: duplicatedEdges,
        publishedAt: new Date(),
        tags: [...(flow.tags || []), 'copia'],
        category: flow.category,
        isPublic: false // Cópias são privadas por padrão
      }

      // Salvar nova versão
      const saveResult = await this.saveFlow(duplicatedFlow)
      
      if (!saveResult.success) {
        return { success: false, error: saveResult.error }
      }

      console.log('📋 Fluxo duplicado:', {
        original: originalFlowId,
        duplicate: newFlowId,
        containerCount: duplicatedNodes.filter(n => this.isContainerType(n.data?.label)).length
      });

      return { success: true, newFlowId }
    } catch (error) {
      console.error('❌ Erro ao duplicar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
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

  /**
   * MÉTODOS PRIVADOS PARA CONTAINERS
   */

  /**
   * Valida estrutura de containers no fluxo
   */
  private static validateContainers(nodes: Node[]): { valid: boolean; error?: string } {
    try {
      const containerNodes = nodes.filter(node => this.isContainerType(node.data?.label));
      
      for (const container of containerNodes) {
        if (!container.data?.containerData) {
          return { valid: false, error: `Container ${container.id} não possui containerData` };
        }

        if (!this.validateContainerData(container.data.containerData)) {
          return { valid: false, error: `Container ${container.id} possui dados inválidos` };
        }

        // Validar nós contidos
        const containedNodes = container.data.containerData.containedNodes || [];
        for (const nodeId of containedNodes) {
          const node = nodes.find(n => n.id === nodeId);
          if (!node) {
            return { valid: false, error: `Container ${container.id} referencia nó inexistente: ${nodeId}` };
          }
          if (this.isContainerType(node.data?.label)) {
            return { valid: false, error: `Containers não podem conter outros containers: ${nodeId}` };
          }
        }
      }

      return { valid: true };
    } catch (error) {
      return { valid: false, error: error instanceof Error ? error.message : 'Erro de validação' };
    }
  }

  /**
   * Restaura dados de containers após carregar do banco
   */
  private static restoreContainerData(nodes: any[]): Node[] {
    return nodes.map(node => {
      // Se é um container, garantir que tenha dados válidos
      if (this.isContainerType(node.data?.label)) {
        const containerData = node.data.containerData;
        
        if (!containerData) {
          // Criar dados padrão se não existirem
          node.data.containerData = this.createDefaultContainerData(node.data.label);
        } else {
          // Validar e completar dados existentes
          const defaults = this.createDefaultContainerData(containerData.type);
          node.data.containerData = {
            ...defaults,
            ...containerData,
            // Garantir campos obrigatórios
            containedNodes: containerData.containedNodes || [],
            autoSnap: containerData.autoSnap !== false,
            snapThreshold: containerData.snapThreshold || defaults.snapThreshold
          };
        }

        // Garantir Z-index baixo para containers
        node.zIndex = 1;
      }

      return node;
    });
  }

  /**
   * Migra dados antigos para suporte a containers
   */
  private static migrateToContainerSupport(record: any): any {
    return {
      ...record,
      metadata: {
        ...record.metadata,
        version: '2.0',
        container_count: 0,
        used_container_types: [],
        total_contained_nodes: 0
      },
      settings: {
        ...record.settings,
        container_settings: {
          default_snap_threshold: 20,
          auto_snap_enabled: true,
          container_z_index: 1
        }
      }
    };
  }

  /**
   * Prepara configurações de containers
   */
  private static prepareContainerSettings(nodes: Node[]): any {
    const containerNodes = nodes.filter(node => this.isContainerType(node.data?.label));
    
    return {
      default_snap_threshold: 20,
      auto_snap_enabled: true,
      container_z_index: 1,
      total_containers: containerNodes.length,
      container_types: [...new Set(containerNodes.map(n => n.data?.label))]
    };
  }

  /**
   * Analisa metadados do fluxo (atualizado para containers)
   */
  private static analyzeFlowMetadata(nodes: Node[], edges: Edge[]) {
    const interactiveNodes = nodes.filter(node => node.data.isInteractive && node.data.actionType !== 'none')
    const usedShapes = [...new Set(nodes.map(node => node.data.label || 'square'))]
    const containerNodes = nodes.filter(node => this.isContainerType(node.data?.label))
    const containedNodes = containerNodes.reduce((total, container) => 
      total + (container.data?.containerData?.containedNodes?.length || 0), 0)
    
    let complexity: 'simple' | 'medium' | 'complex' = 'simple'
    if (nodes.length > 10 || edges.length > 15 || interactiveNodes.length > 5 || containerNodes.length > 3) {
      complexity = 'complex'
    } else if (nodes.length > 5 || edges.length > 7 || interactiveNodes.length > 2 || containerNodes.length > 1) {
      complexity = 'medium'
    }

    return {
      node_count: nodes.length,
      edge_count: edges.length,
      has_interactive_nodes: interactiveNodes.length > 0,
      interactive_nodes_count: interactiveNodes.length,
      used_shapes: usedShapes,
      flow_complexity: complexity,
      // Novos campos para containers
      container_count: containerNodes.length,
      used_container_types: [...new Set(containerNodes.map(n => n.data?.label))],
      total_contained_nodes: containedNodes
    }
  }

  /**
   * Utilitários para containers
   */
  private static isContainerType(label: string): boolean {
    const containerTypes = ['container', 'swimlane', 'list', 'kanban', 'frame'];
    return containerTypes.includes(label);
  }

  private static validateContainerData(containerData: any): boolean {
    return containerData && 
           typeof containerData === 'object' &&
           Array.isArray(containerData.containedNodes);
  }

  private static createDefaultContainerData(type: string): any {
    return {
      type: type,
      containedNodes: [],
      autoSnap: true,
      snapThreshold: 20,
      isCollapsed: false,
      title: `Container ${this.generateId().slice(0, 4)}`,
      ...(type === 'swimlane' && { lanes: [] }),
      ...(type === 'list' && { listItems: [] }),
      ...(type === 'kanban' && { columns: [] })
    };
  }

  private static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Sanitiza dados dos nós para salvar no banco (atualizado para containers)
   */
  private static sanitizeNodes(nodes: Node[]): any[] {
    return nodes.map(node => ({
      id: node.id,
      type: node.type,
      position: node.position,
      zIndex: node.zIndex,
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
        
        // Dados de containers (NOVO)
        containerData: node.data.containerData,
        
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
}
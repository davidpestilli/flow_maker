// supabase.ts - Configuração do cliente Supabase (Atualizado com suporte a containers e auth)
import { createClient } from '@supabase/supabase-js'
// import type { ContainerType } from './types/containers' // Comentado até ser implementado

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})

// Tratamento automático de erros de autenticação
supabase.auth.onAuthStateChange(async (event, session) => {
  console.log('🔐 Auth state change:', event, session ? 'session exists' : 'no session');
  
  if (event === 'TOKEN_REFRESHED') {
    console.log('✅ Token renovado com sucesso');
  } else if (event === 'SIGNED_OUT') {
    console.log('👋 Usuário deslogado');
    // Limpar dados locais relacionados à sessão
    localStorage.removeItem('supabase.auth.token');
  }
});

// Interceptar erros de refresh token e limpar automaticamente
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  try {
    const response = await originalFetch(...args);
    
    // Verificar se é uma requisição para o Supabase auth
    const url = args[0] as string;
    if (typeof url === 'string' && url.includes('supabase.co/auth/v1/token')) {
      
      // Se houve erro 400 (Bad Request) na renovação do token
      if (!response.ok && response.status === 400) {
        console.log('🚨 Erro na renovação do token, limpando autenticação...');
        
        // Fazer logout silencioso
        try {
          await supabase.auth.signOut();
          
          // Limpar localStorage relacionado ao Supabase
          Object.keys(localStorage).forEach(key => {
            if (key.startsWith('sb-') || key.includes('supabase')) {
              localStorage.removeItem(key);
              console.log(`🧹 Removido: ${key}`);
            }
          });
          
          console.log('✅ Autenticação limpa devido ao token inválido');
        } catch (signOutError) {
          console.error('❌ Erro ao fazer logout:', signOutError);
        }
      }
    }
    
    return response;
  } catch (error) {
    return originalFetch(...args);
  }
};

// Tipos para o banco de dados (atualizados para containers)
export interface FlowRecord {
  id: string
  title: string
  description?: string
  nodes: any[] // JSON array - agora inclui containers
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
    
    // NOVOS CAMPOS PARA CONTAINERS
    has_containers?: boolean
    container_count?: number
    used_container_types?: string[] // ContainerType[] quando implementado
    containers_with_content?: number // Quantos containers têm nós/itens dentro
    total_contained_nodes?: number // Total de nós dentro de containers
    total_list_items?: number // Total de itens em listas
  }
  settings: {
    background_variant?: string
    snap_to_grid?: boolean
    snap_grid_size?: number[]
    default_node_style?: any
    default_edge_style?: any
    
    // NOVAS CONFIGURAÇÕES PARA CONTAINERS
    container_settings?: {
      auto_snap_enabled?: boolean
      default_snap_threshold?: number
      show_drop_zones?: boolean
      z_index_separation?: boolean
    }
  }
  created_at: string
  updated_at: string
  published_at: string
  user_id: string | null
  is_public: boolean
  tags?: string[]
  category?: string
}

// Interface para containers no banco de dados
export interface ContainerRecord {
  id: string
  flow_id: string
  container_type: string // ContainerType quando implementado
  title: string
  position: { x: number; y: number }
  dimensions: { width: number; height: number }
  style_config: {
    backgroundColor?: string
    borderColor?: string
    borderWidth?: number
    borderStyle?: string
    titleBackgroundColor?: string
    titleTextColor?: string
  }
  lanes_config?: {
    lanes: Array<{
      id: string
      label: string
      backgroundColor?: string
      borderColor?: string
      textColor?: string
      contained_nodes: string[]
    }>
  }
  list_config?: {
    bullet_style: 'dot' | 'dash' | 'number' | 'arrow'
    items: Array<{
      id: string
      text: string
      completed: boolean
      bullet_style?: 'dot' | 'dash' | 'number' | 'arrow'
    }>
  }
  contained_nodes: string[] // IDs dos nós contidos
  auto_snap: boolean
  snap_threshold: number
  created_at: string
  updated_at: string
}

// Utilitários para trabalhar com o Supabase
export const SupabaseUtils = {
  /**
   * Analisa metadados de um fluxo incluindo containers
   */
  analyzeFlowMetadata: (nodes: any[], edges: any[]) => {
    const containerNodes = nodes.filter(node => node.data?.containerData);
    const regularNodes = nodes.filter(node => !node.data?.containerData);
    const interactiveNodes = nodes.filter(node => node.data?.isInteractive);
    
    // Analisar containers
    const containerTypes = new Set<string>();
    let containersWithContent = 0;
    let totalContainedNodes = 0;
    let totalListItems = 0;
    
    containerNodes.forEach(container => {
      const containerData = container.data.containerData;
      if (containerData) {
        containerTypes.add(containerData.type);
        
        // Contar nós contidos
        if (containerData.containedNodes?.length > 0) {
          containersWithContent++;
          totalContainedNodes += containerData.containedNodes.length;
        }
        
        // Contar itens de lista
        if (containerData.listItems?.length > 0) {
          totalListItems += containerData.listItems.length;
        }
      }
    });
    
    // Determinar complexidade
    let complexity: 'simple' | 'medium' | 'complex' = 'simple';
    const totalElements = nodes.length + edges.length;
    const hasContainers = containerNodes.length > 0;
    const hasInteractivity = interactiveNodes.length > 0;
    
    if (totalElements > 15 || containerNodes.length > 2 || hasInteractivity) {
      complexity = 'complex';
    } else if (totalElements > 8 || containerNodes.length > 0) {
      complexity = 'medium';
    }
    
    // Extrair formas usadas
    const usedShapes = new Set<string>();
    regularNodes.forEach(node => {
      if (node.data?.label) {
        usedShapes.add(node.data.label);
      }
    });
    
    return {
      node_count: nodes.length,
      edge_count: edges.length,
      has_interactive_nodes: interactiveNodes.length > 0,
      interactive_nodes_count: interactiveNodes.length,
      used_shapes: Array.from(usedShapes),
      flow_complexity: complexity,
      
      // Novos campos para containers
      has_containers: hasContainers,
      container_count: containerNodes.length,
      used_container_types: Array.from(containerTypes),
      containers_with_content: containersWithContent,
      total_contained_nodes: totalContainedNodes,
      total_list_items: totalListItems
    };
  },

  /**
   * Sanitiza dados de nós para salvar no banco (incluindo containers)
   */
  sanitizeNodes: (nodes: any[]) => {
    return nodes.map(node => {
      const baseData: any = {
        id: node.id,
        type: node.type,
        position: node.position,
        zIndex: node.zIndex,
        data: {
          label: node.data.label,
          text: node.data.text,
          backgroundColor: node.data.backgroundColor,
          borderColor: node.data.borderColor,
          textColor: node.data.textColor,
          fontSize: node.data.fontSize,
          fontWeight: node.data.fontWeight,
          fontFamily: node.data.fontFamily,
          textAlign: node.data.textAlign,
          padding: node.data.padding,
          borderRadius: node.data.borderRadius,
          borderWidth: node.data.borderWidth,
          hasShadow: node.data.hasShadow,
          shadowOpacity: node.data.shadowOpacity,
          nodeOpacity: node.data.nodeOpacity,
          selectedIcon: node.data.selectedIcon,
          width: node.data.width,
          height: node.data.height,
          resizable: node.data.resizable,
          isItalic: node.data.isItalic,
          isStrikethrough: node.data.isStrikethrough,
          
          // Interatividade
          isInteractive: node.data.isInteractive,
          actionType: node.data.actionType,
          linkedFlowId: node.data.linkedFlowId,
          customContent: node.data.customContent,
        },
        selected: false,
        dragging: false
      };

      // Adicionar dados de container se existirem
      if (node.data?.containerData) {
        baseData.data.containerData = {
          type: node.data.containerData.type,
          title: node.data.containerData.title,
          titleEditable: node.data.containerData.titleEditable,
          lanes: node.data.containerData.lanes,
          listItems: node.data.containerData.listItems,
          listBulletStyle: node.data.containerData.listBulletStyle,
          containedNodes: node.data.containerData.containedNodes,
          backgroundColor: node.data.containerData.backgroundColor,
          borderColor: node.data.containerData.borderColor,
          borderWidth: node.data.containerData.borderWidth,
          borderStyle: node.data.containerData.borderStyle,
          titleBackgroundColor: node.data.containerData.titleBackgroundColor,
          titleTextColor: node.data.containerData.titleTextColor,
          autoSnap: node.data.containerData.autoSnap,
          snapThreshold: node.data.containerData.snapThreshold,
          minWidth: node.data.containerData.minWidth,
          minHeight: node.data.containerData.minHeight
        };
      }

      return baseData;
    });
  },

  /**
   * Sanitiza dados de edges para salvar no banco
   */
  sanitizeEdges: (edges: any[]) => {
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
    }));
  },

  /**
   * Prepara configurações de containers para salvamento
   */
  prepareContainerSettings: (nodes: any[]) => {
    const containerNodes = nodes.filter(node => node.data?.containerData);
    
    if (containerNodes.length === 0) {
      return null;
    }

    // Extrair configurações padrão dos containers
    const autoSnapEnabled = containerNodes.some(node => 
      node.data.containerData?.autoSnap !== false
    );
    
    const snapThresholds = containerNodes
      .map(node => node.data.containerData?.snapThreshold)
      .filter(threshold => typeof threshold === 'number');
    
    const defaultSnapThreshold = snapThresholds.length > 0 
      ? Math.round(snapThresholds.reduce((a, b) => a + b, 0) / snapThresholds.length)
      : 50;

    return {
      auto_snap_enabled: autoSnapEnabled,
      default_snap_threshold: defaultSnapThreshold,
      show_drop_zones: true,
      z_index_separation: true
    };
  },

  /**
   * Valida estrutura de dados de container
   */
  validateContainerData: (containerData: any): boolean => {
    if (!containerData || typeof containerData !== 'object') {
      return false;
    }

    // Validações básicas
    if (!containerData.type || typeof containerData.title !== 'string') {
      return false;
    }

    // Validações específicas por tipo
    switch (containerData.type) {
      case 'poolHorizontal3':
      case 'poolHorizontalAlt':
      case 'poolVertical3':
      case 'poolVerticalAlt':
      case 'swimlane':
        if (!Array.isArray(containerData.lanes) || containerData.lanes.length === 0) {
          return false;
        }
        // Validar cada lane
        return containerData.lanes.every((lane: any) => 
          lane.id && typeof lane.label === 'string' && Array.isArray(lane.containedNodes)
        );
      
      case 'listContainer':
      case 'list':
        if (!Array.isArray(containerData.listItems)) {
          return false;
        }
        // Validar cada item da lista
        return containerData.listItems.every((item: any) => 
          item.id && typeof item.text === 'string' && typeof item.completed === 'boolean'
        );
      
      case 'containerSimple':
      case 'container':
      case 'frame':
      case 'kanban':
        return Array.isArray(containerData.containedNodes);
      
      default:
        return false;
    }
  },

  /**
   * Migra dados antigos para incluir suporte a containers
   */
  migrateToContainerSupport: (flowRecord: any) => {
    // Se já tem metadados de container, não precisa migrar
    if (flowRecord.metadata?.has_containers !== undefined) {
      return flowRecord;
    }

    // Analisar nós existentes para containers
    const nodes = flowRecord.nodes || [];
    const metadata = SupabaseUtils.analyzeFlowMetadata(nodes, flowRecord.edges || []);
    
    return {
      ...flowRecord,
      metadata: {
        ...flowRecord.metadata,
        ...metadata
      },
      settings: {
        ...flowRecord.settings,
        container_settings: SupabaseUtils.prepareContainerSettings(nodes)
      }
    };
  }
};
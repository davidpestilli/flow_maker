// PainelResumo/flowCoreOperations.ts - Operações principais do FlowService
import { supabase } from '../supabase'
import type { FlowData, FlowRecord, FlowSaveResult, FlowLoadResult, FlowListResult } from './flowTypes'
import { FlowDataProcessing } from './flowDataProcessing'
import { ContainerUtilities } from './containerUtilities'

export class FlowCoreOperations {
  /**
   * Obtém o ID do usuário atual
   */
  private static async getCurrentUserId(): Promise<string | null> {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  }

  /**
   * Salva um fluxo no Supabase (atualizado para containers + folders)
   */
  static async saveFlow(flowData: FlowData): Promise<FlowSaveResult> {
    try {
      // Obter user_id do usuário atual
      const userId = await this.getCurrentUserId();
      
      // Validar containers antes de salvar
      const containerValidation = ContainerUtilities.validateContainers(flowData.nodes);
      if (!containerValidation.valid) {
        return { success: false, error: `Erro de validação: ${containerValidation.error}` };
      }

      // Analisar complexidade do fluxo incluindo containers
      const metadata = FlowDataProcessing.analyzeFlowMetadata(flowData.nodes, flowData.edges)
      const containerSettings = ContainerUtilities.prepareContainerSettings(flowData.nodes);
      
      // Preparar dados para o banco
      const flowRecord: Omit<FlowRecord, 'created_at' | 'updated_at'> = {
        id: flowData.id,
        title: flowData.title,
        description: flowData.description || '',
        nodes: FlowDataProcessing.sanitizeNodes(flowData.nodes),
        edges: FlowDataProcessing.sanitizeEdges(flowData.edges),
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
        user_id: userId,
        is_public: flowData.isPublic || false,
        tags: flowData.tags || [],
        category: flowData.category || 'general',
        folder_id: flowData.folderId || null // 🆕 Incluir folder_id
      }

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
            ? FlowDataProcessing.migrateToContainerSupport({ ...existingFlow, ...flowRecord }).metadata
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
      return { success: true, id: flowData.id }
    } catch (error) {
      console.error('❌ Erro ao salvar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Carrega todos os fluxos do usuário (atualizado para containers + folders)
   */
  static async loadFlows(): Promise<FlowListResult> {
    try {
      // Obter user_id do usuário atual
      const userId = await this.getCurrentUserId();
      
      // Se não há usuário logado, retorna lista vazia (ou usar dados locais)
      if (!userId) {
        return { success: true, flows: [] };
      }

      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('❌ Erro ao carregar fluxos:', error)
        return { success: false, error: error.message }
      }

      const flows: FlowData[] = data?.map(record => {
        // Migrar dados antigos se necessário
        const migratedRecord = record.metadata?.version === '1.0' 
          ? FlowDataProcessing.migrateToContainerSupport(record)
          : record;

        // Restaurar dados de containers
        const restoredNodes = ContainerUtilities.restoreContainerData(migratedRecord.nodes || []);

        return {
          id: migratedRecord.id,
          title: migratedRecord.title,
          description: migratedRecord.description || '',
          nodes: restoredNodes,
          edges: migratedRecord.edges || [],
          publishedAt: new Date(migratedRecord.published_at),
          tags: migratedRecord.tags || [],
          category: migratedRecord.category || 'general',
          isPublic: Boolean(migratedRecord.is_public),
          folderId: migratedRecord.folder_id || null // 🆕 Incluir folderId
        };
      }) || []

      return { success: true, flows }
    } catch (error) {
      console.error('❌ Erro ao carregar fluxos:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Carrega um fluxo específico (atualizado para containers + folders)
   */
  static async loadFlow(flowId: string): Promise<FlowLoadResult> {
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
        ? FlowDataProcessing.migrateToContainerSupport(data)
        : data;

      // Restaurar dados de containers
      const restoredNodes = ContainerUtilities.restoreContainerData(migratedData.nodes || []);

      const flow: FlowData = {
        id: migratedData.id,
        title: migratedData.title,
        description: migratedData.description || '',
        nodes: restoredNodes,
        edges: migratedData.edges || [],
        publishedAt: new Date(migratedData.published_at),
        tags: migratedData.tags || [],
        category: migratedData.category || 'general',
        isPublic: migratedData.is_public || false,
        folderId: migratedData.folder_id || null // 🆕 Incluir folderId
      }

      return { success: true, flow }
    } catch (error) {
      console.error('❌ Erro ao carregar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Carregar um fluxo público (acesso anônimo)
   */
  static async loadPublicFlow(flowId: string): Promise<FlowLoadResult> {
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
        ? FlowDataProcessing.migrateToContainerSupport(data)
        : data;

      // Restaurar dados de containers
      const restoredNodes = ContainerUtilities.restoreContainerData(migratedData.nodes || []);

      const flow: FlowData = {
        id: migratedData.id,
        title: migratedData.title,
        description: migratedData.description || '',
        nodes: restoredNodes,
        edges: migratedData.edges || [],
        publishedAt: new Date(migratedData.published_at),
        tags: migratedData.tags || [],
        category: migratedData.category || 'general',
        isPublic: migratedData.is_public,
        folderId: migratedData.folder_id || null // 🆕 Incluir folderId
      }

      return { success: true, flow }
    } catch (error) {
      console.error('❌ Erro ao carregar fluxo público:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  static async getAllFlows() {
    try {
      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .order('updated_at', { ascending: false });
      
      if (error) throw error;
      
      // Processar dados para incluir folderId
      const flows = data?.map(record => ({
        ...record,
        folderId: record.folder_id || null
      })) || [];
      
      return { success: true, flows };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Added checkConnection method to verify connection status
  static async checkConnection(): Promise<boolean> {
    try {
      // Replace '/api/ping' with your actual connection endpoint if needed
      const response = await fetch('/api/ping');
      return response.ok;
    } catch (error) {
      console.error('Connection check failed:', error);
      return false;
    }
  }
}
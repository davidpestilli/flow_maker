// PainelResumo/flowManagementOperations.ts - Operações de gerenciamento (duplicar, excluir, etc.)
import type { FlowData, FlowResult, FlowDuplicateResult } from './flowTypes'
import { FlowCoreOperations } from './flowCoreOperations'
import { ContainerUtilities } from './containerUtilities'
import { supabase } from '../supabase'
import { HtmlDocumentService } from '../htmlDocumentService'

export class FlowManagementOperations {
  /**
   * Exclui um fluxo
   */
  static async deleteFlow(flowId: string): Promise<FlowResult> {
    try {
      const { error } = await supabase
        .from('flows')
        .delete()
        .eq('id', flowId)

      if (error) {
        console.error('❌ Erro ao excluir fluxo:', error)
        return { success: false, error: error.message }
      }

      return { success: true }
    } catch (error) {
      console.error('❌ Erro ao excluir fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Duplica um fluxo (atualizado para containers)
   */
  static async duplicateFlow(originalFlowId: string, newTitle: string): Promise<FlowDuplicateResult> {
    try {
      // Carregar fluxo original
      const { success, flow, error } = await FlowCoreOperations.loadFlow(originalFlowId)
      
      if (!success || !flow) {
        return { success: false, error: error || 'Fluxo não encontrado' }
      }

      // Criar nova versão com IDs únicos
      const newFlowId = HtmlDocumentService.generateDocumentId();
      
      // Duplicar nós com novos IDs (incluindo containers)
      const idMapping = new Map<string, string>();
      const duplicatedNodes = flow.nodes.map(node => {
        const newNodeId = HtmlDocumentService.generateDocumentId();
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
              id: ContainerUtilities.generateId(),
              containedNodes: lane.containedNodes?.map(
                (nodeId: string) => idMapping.get(nodeId) || nodeId
              ) || []
            })),
            // Duplicar itens de lista se existirem
            listItems: node.data.containerData.listItems?.map((item: any) => ({
              ...item,
              id: ContainerUtilities.generateId()
            }))
          };
        }

        return duplicatedNode;
      });

      // Duplicar edges com novos IDs
      const duplicatedEdges = flow.edges.map(edge => ({
        ...edge,
        id: HtmlDocumentService.generateDocumentId(),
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
      const saveResult = await FlowCoreOperations.saveFlow(duplicatedFlow)
      
      if (!saveResult.success) {
        return { success: false, error: saveResult.error }
      }

      return { success: true, newFlowId }
    } catch (error) {
      console.error('❌ Erro ao duplicar fluxo:', error)
      return { success: false, error: error instanceof Error ? error.message : 'Erro desconhecido' }
    }
  }

  /**
   * Verifica a conectividade com o Supabase
   */
  static async testConnection(): Promise<FlowResult> {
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
// services/ai/layoutEngine.ts - Orquestrador de Layout Refatorado

import { FlowAnalyzer } from './flowAnalyzer';
import { PositionOptimizer } from './layout/positionOptimizer';
import { LayoutStrategy } from './layout/layoutStrategy';
import { LayoutValidator } from './layout/layoutValidator';
import { LayoutMetrics } from './layout/layoutMetrics';
import type { AINode, AIEdge, FlowLayoutResult } from './types';

/**
 * Motor de layout automático para fluxogramas - Orquestrador Principal
 * Coordena componentes especializados para organização de layout
 * Aplica diretrizes de layout otimizado para máxima legibilidade
 * ATUALIZADO: Suporte a layout horizontal e vertical com validação robusta
 */
export class LayoutEngine {
  
  /**
   * Organiza nós automaticamente baseado na estrutura do fluxo
   * Método principal que orquestra todos os componentes
   * @param nodes - Array de nós do fluxograma
   * @param edges - Array de arestas do fluxograma
   * @param direction - Direção do layout: 'vertical' (padrão) ou 'horizontal'
   */
  static organizeFlowLayout(
    nodes: AINode[], 
    edges: AIEdge[], 
    direction: 'vertical' | 'horizontal' = 'vertical'
  ): FlowLayoutResult {
    console.log(`🔄 Iniciando organização automática do layout (${direction})...`);
    
    // Validar e normalizar parâmetro direction
    const validDirection = direction === 'horizontal' ? 'horizontal' : 'vertical';
    console.log(`📐 Direção validada: ${validDirection}`);
    
    try {
      // 1. Detectar tipo de fluxo usando FlowAnalyzer
      const flowType = FlowAnalyzer.detectFlowType(nodes, edges);
      console.log('📊 Tipo de fluxo detectado:', flowType);
      
      // 2. Criar grafo de dependências
      const graph = FlowAnalyzer.buildDependencyGraph(nodes, edges);
      
      // 3. Calcular níveis hierárquicos
      const levelsMap = FlowAnalyzer.calculateNodeLevels(graph);
      
      // 4. Aplicar estratégia de layout usando componente especializado
      let organizedNodes: AINode[];
      
      if (validDirection === 'horizontal') {
        // Layout horizontal: inverter lógica de posicionamento
        organizedNodes = this.applyHorizontalLayoutStrategy(nodes, edges, levelsMap, flowType);
      } else {
        // Layout vertical: manter lógica atual
        organizedNodes = LayoutStrategy.applyLayoutStrategy(nodes, edges, levelsMap, flowType);
      }
      
      // 5. Calcular métricas usando componente dedicado
      const metrics = LayoutMetrics.calculateLayoutMetrics(organizedNodes, edges, levelsMap);
      
      console.log(`✅ Layout ${validDirection} organizado com sucesso!`);
      return {
        nodes: organizedNodes,
        layoutType: flowType,
        metrics
      };
      
    } catch (error) {
      console.error('❌ Erro durante organização do layout:', error);
      
      // Fallback: retornar layout básico vertical sem otimizações
      const fallbackNodes = this.createFallbackLayout(nodes);
      const fallbackMetrics = LayoutMetrics.calculateLayoutMetrics(fallbackNodes, edges, new Map());
      
      console.log('🔧 Usando layout de fallback básico');
      return {
        nodes: fallbackNodes,
        layoutType: 'linear',
        metrics: fallbackMetrics
      };
    }
  }
  
  /**
   * Aplica estratégia de layout horizontal
   * Inverte a lógica X/Y do layout vertical
   */
  private static applyHorizontalLayoutStrategy(
    nodes: AINode[], 
    edges: AIEdge[], 
    levels: Map<string, number>,
    flowType: 'linear' | 'branched' | 'complex'
  ): AINode[] {
    console.log('🔄 Aplicando estratégia de layout horizontal...');
    
    try {
      // Primeiro aplicar layout vertical para obter as posições base
      const verticalNodes = LayoutStrategy.applyLayoutStrategy(nodes, edges, levels, flowType);
      
      // Depois inverter X e Y para criar layout horizontal
      const horizontalNodes = verticalNodes.map(node => {
        const originalX = node.position.x;
        const originalY = node.position.y;
        
        return {
          ...node,
          position: {
            // Inverter coordenadas: X vira Y, Y vira X
            x: originalY,
            y: originalX
          },
          metadata: {
            ...node.metadata,
            layoutDirection: 'horizontal' as const
          }
        };
      });
      
      // Ajustar posições para centralizar horizontalmente
      const adjustedNodes = this.adjustHorizontalPositions(horizontalNodes);
      
      console.log('📏 Layout horizontal aplicado:', adjustedNodes.length, 'nós');
      return adjustedNodes;
      
    } catch (error) {
      console.warn('⚠️ Erro no layout horizontal, usando fallback vertical:', error);
      // Fallback para vertical em caso de erro
      return LayoutStrategy.applyLayoutStrategy(nodes, edges, levels, flowType);
    }
  }
  
  /**
   * Cria layout de fallback básico em caso de erro
   * Organiza nós em linha vertical simples
   */
  private static createFallbackLayout(nodes: AINode[]): AINode[] {
    console.log('🆘 Criando layout de fallback...');
    
    return nodes.map((node, index) => ({
      ...node,
      position: {
        x: 300, // Posição X fixa
        y: 100 + (index * 150) // Espaçamento vertical de 150px
      },
      metadata: {
        ...node.metadata,
        layoutDirection: 'vertical' as const,
        isFallback: true
      }
    }));
  }
  
  /**
   * Ajusta posições horizontais para melhor distribuição
   */
private static adjustHorizontalPositions(nodes: AINode[]): AINode[] {
  if (nodes.length === 0) return nodes;
  
  try {
    // Encontrar limites do layout
    const minX = Math.min(...nodes.map(n => n.position.x));
    const maxX = Math.max(...nodes.map(n => n.position.x));
    const minY = Math.min(...nodes.map(n => n.position.y));
    const maxY = Math.max(...nodes.map(n => n.position.y));
    
    // Calcular centro atual do layout usando maxX
    const currentCenterX = (minX + maxX) / 2;
    const currentCenterY = (minY + maxY) / 2;
    
    // Calcular offsets para centralizar
    const targetCenterY = 400; // Centro vertical alvo
    const targetStartX = 100;   // Início horizontal alvo

    // Usar centros atuais vs alvos
    const offsetX = targetStartX - minX;
    const offsetY = targetCenterY - currentCenterY;

    // Log para debug (opcional)
    console.log(`Centro atual: X=${Math.round(currentCenterX)}, Y=${Math.round(currentCenterY)}`);
    
    return nodes.map(node => ({
      ...node,
      position: {
        x: node.position.x + offsetX,
        y: node.position.y + offsetY
      }
    }));
    
  } catch (error) {
    console.warn('⚠️ Erro ao ajustar posições horizontais:', error);
    return nodes; // Retornar nós sem ajuste em caso de erro
  }
}
  
  /**
   * Otimiza posições para evitar sobreposições
   * Delega para componente especializado
   */
  static optimizePositions(nodes: AINode[], edges?: AIEdge[]): AINode[] {
    console.log('🔧 Iniciando otimização de posições...');
    
    try {
      return PositionOptimizer.optimizePositions(nodes, edges || []);
    } catch (error) {
      console.warn('⚠️ Erro na otimização de posições:', error);
      return nodes; // Retornar nós sem otimização em caso de erro
    }
  }
  
  /**
   * Valida layout gerado
   * Delega para componente especializado
   */
  static validateLayout(nodes: AINode[]): {
    isValid: boolean;
    issues: string[];
  } {
    try {
      return LayoutValidator.validateLayout(nodes);
    } catch (error) {
      console.warn('⚠️ Erro na validação do layout:', error);
      return {
        isValid: false,
        issues: [`Erro durante validação: ${error instanceof Error ? error.message : 'Erro desconhecido'}`]
      };
    }
  }
  
  /**
   * Aplica layout hierárquico otimizado (método para compatibilidade com spaceIntegrations)
   * @deprecated Use organizeFlowLayout() que é mais completo
   */
  static applyHierarchicalLayout(
    nodes: AINode[], 
    edges: AIEdge[], 
    direction: 'vertical' | 'horizontal' = 'vertical'
  ): AINode[] {
    console.log(`🔄 Aplicando layout hierárquico (compatibilidade - ${direction})...`);
    
    try {
      const layoutResult = this.organizeFlowLayout(nodes, edges, direction);
      return this.optimizePositions(layoutResult.nodes, edges);
    } catch (error) {
      console.warn('⚠️ Erro no layout hierárquico, usando fallback:', error);
      return this.createFallbackLayout(nodes);
    }
  }

  /**
   * Calcula distância entre duas posições
   * Método utilitário mantido para compatibilidade
   */
  static calculateDistance(pos1: { x: number; y: number }, pos2: { x: number; y: number }): number {
    try {
      return Math.sqrt(
        Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
      );
    } catch (error) {
      console.warn('⚠️ Erro no cálculo de distância:', error);
      return 0; // Retornar 0 em caso de erro
    }
  }
}
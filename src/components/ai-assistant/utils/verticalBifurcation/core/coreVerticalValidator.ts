// ai-assistant/utils/verticalBifurcation/core/coreVerticalValidator.ts
import type { FlowSchema, FlowGenerationResult } from '../../../services/types/flowTypes';
import type { VerticalBifurcationFix } from '../types/validationTypes';
import { ValidationHelpers } from '../helpers/validationHelpers';

/**
 * Classe responsável pela lógica principal de correção de bifurcações verticais
 */
export class CoreVerticalValidator {
  
  /**
   * Corrige especificamente bifurcações em fluxos verticais
   * Aplica offsets horizontais para separar visualmente as bifurcações
   */
  static fixVerticalBifurcations(
    flowchart: FlowGenerationResult, 
    schema: FlowSchema
  ): { correctedFlowchart: FlowGenerationResult; fix: VerticalBifurcationFix } {
    
    const logs: string[] = [];
    const warnings: string[] = [];
    const nodePositionUpdates: any[] = [];
    const edgeStyleUpdates: any[] = [];
    
    logs.push(`🎯 INICIANDO CORREÇÃO DE BIFURCAÇÕES VERTICAIS`);
    logs.push(`📊 Schema direção: ${schema.direction}`);
    logs.push(`📋 Nós totais: ${flowchart.nodes.length}, Edges totais: ${flowchart.edges.length}`);
    
    // Se não é vertical, não fazer nada
    if (schema.direction !== 'vertical') {
      logs.push(`⏭️ PULANDO: Direção não é vertical (${schema.direction})`);
      return {
        correctedFlowchart: flowchart,
        fix: { nodePositionUpdates, edgeStyleUpdates, warnings, logs }
      };
    }
    
    const corrected = JSON.parse(JSON.stringify(flowchart)); // Deep clone
    
    // 1. Identificar nós triangulares (decisões)
    const triangleNodes = corrected.nodes.filter((node: any) => 
      node.data.label === 'triangle' || node.data.shape === 'triangle'
    );
    
    logs.push(`🔺 Encontrados ${triangleNodes.length} nós triangulares`);
    
    if (triangleNodes.length === 0) {
      logs.push(`⏭️ PULANDO: Nenhuma decisão encontrada`);
      return {
        correctedFlowchart: flowchart,
        fix: { nodePositionUpdates, edgeStyleUpdates, warnings, logs }
      };
    }
    
    // 2. Para cada triângulo, identificar suas bifurcações
    triangleNodes.forEach((triangleNode: any, triangleIndex: number) => {
      logs.push(`\n🔍 ANALISANDO TRIÂNGULO ${triangleIndex + 1}: ${triangleNode.id}`);
      logs.push(`📍 Posição atual: (${triangleNode.position.x}, ${triangleNode.position.y})`);
      
      // Encontrar edges que saem deste triângulo
      const outgoingEdges = corrected.edges.filter((edge: any) => edge.source === triangleNode.id);
      logs.push(`🔗 Edges de saída: ${outgoingEdges.length} encontradas`);
      
      if (outgoingEdges.length < 2) {
        warnings.push(`Triângulo ${triangleNode.id} tem apenas ${outgoingEdges.length} edges de saída`);
        logs.push(`⚠️ WARNING: Triângulo com ${outgoingEdges.length} edges (esperado: 2)`);
        return;
      }
      
      // 3. Aplicar offsets horizontais nos nós alvo
      outgoingEdges.forEach((edge: any, edgeIndex: number) => {
        const targetNode = corrected.nodes.find((node: any) => node.id === edge.target);
        
        if (!targetNode) {
          warnings.push(`Target node ${edge.target} não encontrado para edge ${edge.id}`);
          logs.push(`❌ ERROR: Target node ${edge.target} não encontrado`);
          return;
        }
        
        logs.push(`\n  📌 PROCESSANDO EDGE ${edgeIndex + 1}: ${edge.id}`);
        logs.push(`  🎯 Target: ${targetNode.id} posição atual: (${targetNode.position.x}, ${targetNode.position.y})`);
        
        // Definir offset baseado no índice da edge
        const baseX = 200; // X padrão
        const offsetAmount = 300; // Quantidade de offset
        let newX = targetNode.position.x;
        let offsetDirection = '';
        let edgeLabel = '';
        let edgeColor = '';
        
        if (edgeIndex === 0) {
          // Primeira edge (Sim/Positivo) - vai para a esquerda
          newX = baseX - offsetAmount;
          offsetDirection = 'left';
          edgeLabel = edge.label || 'Sim';
          edgeColor = '#059669'; // Verde
        } else {
          // Segunda edge (Não/Negativo) - vai para a direita  
          newX = baseX + offsetAmount;
          offsetDirection = 'right';
          edgeLabel = edge.label || 'Não';
          edgeColor = '#dc2626'; // Vermelho
        }
        
        // 4. Atualizar posição do nó alvo
        const oldX = targetNode.position.x;
        targetNode.position.x = newX;
        
        nodePositionUpdates.push({
          nodeId: targetNode.id,
          newPosition: { x: newX, y: targetNode.position.y },
          reason: `Offset ${offsetDirection} para bifurcação de ${triangleNode.id}`
        });
        
        logs.push(`  ↔️ APLICANDO OFFSET ${offsetDirection.toUpperCase()}: ${oldX} → ${newX}`);
        logs.push(`  📝 Label: "${edgeLabel}", Cor: ${edgeColor}`);
        
        // 5. Atualizar estilo da edge
        const newEdgeStyle = {
          stroke: edgeColor,
          strokeWidth: 2,
          ...(edgeIndex === 0 ? { strokeDasharray: '5,5' } : {}) // Primeira edge tracejada
        };
        
        edge.style = newEdgeStyle;
        edge.label = edgeLabel;
        edge.animated = true;
        edge.type = 'smoothstep';
        
        // Atualizar markerEnd com a cor correta
        edge.markerEnd = {
          type: 'arrowclosed',
          width: 20,
          height: 20,
          color: edgeColor
        };
        
        edgeStyleUpdates.push({
          edgeId: edge.id,
          newStyle: {
            style: newEdgeStyle,
            label: edgeLabel,
            animated: true,
            markerEnd: edge.markerEnd
          },
          reason: `Estilo de bifurcação ${offsetDirection} para separação visual`
        });
        
        logs.push(`  🎨 STYLE ATUALIZADO: ${JSON.stringify(newEdgeStyle)}`);
        logs.push(`  🎯 MARKER: ${edgeColor}, LABEL: "${edgeLabel}"`);
      });
    });
    
    // 6. Validar resultado final
    logs.push(`\n✅ VALIDAÇÃO FINAL:`);
    logs.push(`📊 Atualizações de posição: ${nodePositionUpdates.length}`);
    logs.push(`🎨 Atualizações de estilo: ${edgeStyleUpdates.length}`);
    logs.push(`⚠️ Warnings: ${warnings.length}`);
    
    // Log detalhado das atualizações
    nodePositionUpdates.forEach((update, index) => {
      logs.push(`  ${index + 1}. ${update.nodeId}: (${update.newPosition.x}, ${update.newPosition.y}) - ${update.reason}`);
    });
    
    edgeStyleUpdates.forEach((update, index) => {
      logs.push(`  ${index + 1}. ${update.edgeId}: ${update.reason}`);
    });
    
    // 7. Verificar se todas as bifurcações foram corrigidas
    const remainingOverlaps = ValidationHelpers.detectOverlappingEdges(corrected);
    if (remainingOverlaps.length > 0) {
      warnings.push(`Ainda existem ${remainingOverlaps.length} edges sobrepostas após correção`);
      logs.push(`⚠️ SOBREPOSIÇÕES RESTANTES: ${remainingOverlaps.length}`);
    } else {
      logs.push(`🎉 SUCESSO: Todas as sobreposições foram corrigidas!`);
    }
    
    return {
      correctedFlowchart: corrected,
      fix: {
        nodePositionUpdates,
        edgeStyleUpdates,
        warnings,
        logs
      }
    };
  }
  
  /**
   * Aplica correções em lote para fluxogramas já gerados
   */
  static applyBatchCorrection(
    flowcharts: FlowGenerationResult[],
    schemas: FlowSchema[]
  ): Array<{ corrected: FlowGenerationResult; fix: VerticalBifurcationFix }> {
    
    return flowcharts.map((flowchart, index) => {
      const schema = schemas[index];
      if (!schema) {
        return {
          corrected: flowchart,
          fix: { nodePositionUpdates: [], edgeStyleUpdates: [], warnings: ['Schema não encontrado'], logs: [] }
        };
      }
      
      const result = this.fixVerticalBifurcations(flowchart, schema);
      return {
        corrected: result.correctedFlowchart,
        fix: result.fix
      };
    });
  }
}
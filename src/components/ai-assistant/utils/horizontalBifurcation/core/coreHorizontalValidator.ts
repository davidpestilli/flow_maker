// ai-assistant/utils/horizontalBifurcation/core/coreHorizontalValidator.ts
import type { FlowSchema, FlowGenerationResult } from '../../../services/types/flowTypes';
import type { HorizontalBifurcationFix } from '../types/horizontalValidationTypes';
import { HorizontalValidationHelpers } from '../helpers/horizontalValidationHelpers';
import { HorizontalSchemaMappers } from '../mappers/horizontalSchemaMappers';

/**
 * Classe responsável pela lógica principal de correção de bifurcações horizontais
 * Aplica offsets VERTICAIS (Y) para separar as conexões em fluxos horizontais
 */
export class CoreHorizontalValidator {
  
  /**
   * Corrige especificamente bifurcações em fluxos horizontais
   * Aplica offsets VERTICAIS (Y) para separar as conexões
   */
  static fixHorizontalBifurcations(
    flowchart: FlowGenerationResult, 
    schema: FlowSchema
  ): { correctedFlowchart: FlowGenerationResult; fix: HorizontalBifurcationFix } {
    
    const logs: string[] = [];
    const warnings: string[] = [];
    const nodePositionUpdates: any[] = [];
    const edgeStyleUpdates: any[] = [];
    
    logs.push(`🎯 INICIANDO CORREÇÃO DE BIFURCAÇÕES HORIZONTAIS`);
    logs.push(`📊 Schema direção: ${schema.direction}`);
    logs.push(`📋 Nós totais: ${flowchart.nodes.length}, Edges totais: ${flowchart.edges.length}`);
    
    // Se não é horizontal, não fazer nada
    if (schema.direction !== 'horizontal') {
      logs.push(`⏭️ PULANDO: Direção não é horizontal (${schema.direction})`);
      return {
        correctedFlowchart: flowchart,
        fix: { nodePositionUpdates, edgeStyleUpdates, warnings, logs }
      };
    }
    
    const corrected = JSON.parse(JSON.stringify(flowchart)); // Deep clone
    
    // 1. Identificar nós triangulares (decisões) no flowchart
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
    
    // 2. Mapear decisões do schema para identificar os targets das branches
    const decisionMappings = HorizontalSchemaMappers.mapSchemaDecisions(schema);
    logs.push(`📋 Mapeamento de decisões: ${JSON.stringify(Array.from(decisionMappings.keys()))}`);
    
    // 3. Para cada triângulo, identificar suas bifurcações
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
      
      // 4. Encontrar a decisão correspondente no schema
      const correspondingDecision = HorizontalSchemaMappers.findCorrespondingDecision(triangleNode, schema, decisionMappings);
      if (!correspondingDecision) {
        warnings.push(`Não foi possível encontrar decisão no schema para ${triangleNode.id}`);
        logs.push(`⚠️ WARNING: Decisão não encontrada no schema para ${triangleNode.id}`);
        return;
      }
      
      logs.push(`✅ Decisão encontrada no schema: ${correspondingDecision.id}`);
      
      // 5. Aplicar offsets VERTICAIS nos nós alvo baseado nas branches do schema
      outgoingEdges.forEach((edge: any, edgeIndex: number) => {
        const targetNode = corrected.nodes.find((node: any) => node.id === edge.target);
        
        if (!targetNode) {
          warnings.push(`Target node ${edge.target} não encontrado para edge ${edge.id}`);
          logs.push(`❌ ERROR: Target node ${edge.target} não encontrado`);
          return;
        }
        
        logs.push(`\n  📌 PROCESSANDO EDGE ${edgeIndex + 1}: ${edge.id}`);
        logs.push(`  🎯 Target: ${targetNode.id} posição atual: (${targetNode.position.x}, ${targetNode.position.y})`);
        
        // Definir offset VERTICAL baseado no índice da edge
        const baseY = 200; // Y padrão (centro)
        const offsetAmount = 150; // Quantidade de offset vertical
        let newY = targetNode.position.y;
        let offsetDirection = '';
        let edgeLabel = '';
        let edgeColor = '';
        
        if (edgeIndex === 0) {
          // Primeira edge (Sim/Positivo) - vai para CIMA
          newY = baseY - offsetAmount;
          offsetDirection = 'up';
          edgeLabel = HorizontalSchemaMappers.getBranchLabel(correspondingDecision, edgeIndex, 'Sim');
          edgeColor = '#059669'; // Verde
        } else {
          // Segunda edge (Não/Negativo) - vai para BAIXO  
          newY = baseY + offsetAmount;
          offsetDirection = 'down';
          edgeLabel = HorizontalSchemaMappers.getBranchLabel(correspondingDecision, edgeIndex, 'Não');
          edgeColor = '#dc2626'; // Vermelho
        }
        
        // 6. Atualizar posição do nó alvo (apenas Y, mantém X)
        const oldY = targetNode.position.y;
        targetNode.position.y = newY;
        
        nodePositionUpdates.push({
          nodeId: targetNode.id,
          newPosition: { x: targetNode.position.x, y: newY },
          reason: `Offset vertical ${offsetDirection} para bifurcação horizontal de ${triangleNode.id}`
        });
        
        logs.push(`  ↕️ APLICANDO OFFSET ${offsetDirection.toUpperCase()}: Y ${oldY} → ${newY}`);
        logs.push(`  📝 Label: "${edgeLabel}", Cor: ${edgeColor}`);
        
        // 7. Atualizar estilo da edge para diferenciação visual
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
          reason: `Estilo de bifurcação horizontal ${offsetDirection} para separação visual`
        });
        
        logs.push(`  🎨 STYLE ATUALIZADO: ${JSON.stringify(newEdgeStyle)}`);
        logs.push(`  🎯 MARKER: ${edgeColor}, LABEL: "${edgeLabel}"`);
      });
    });
    
    // 8. Validar resultado final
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
    
    // 9. Verificar se todas as bifurcações foram corrigidas
    const remainingOverlaps = HorizontalValidationHelpers.detectHorizontalOverlappingEdges(corrected);
    if (remainingOverlaps.length > 0) {
      warnings.push(`Ainda existem ${remainingOverlaps.length} edges sobrepostas após correção`);
      logs.push(`⚠️ SOBREPOSIÇÕES RESTANTES: ${remainingOverlaps.length}`);
    } else {
      logs.push(`🎉 SUCESSO: Todas as sobreposições horizontais foram corrigidas!`);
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
}
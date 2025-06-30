// ai-assistant/utils/horizontalBifurcationValidator.ts
import type { FlowSchema, FlowGenerationResult } from '../services/types/flowTypes';

interface HorizontalBifurcationFix {
  nodePositionUpdates: Array<{
    nodeId: string;
    newPosition: { x: number; y: number };
    reason: string;
  }>;
  edgeStyleUpdates: Array<{
    edgeId: string;
    newStyle: any;
    reason: string;
  }>;
  warnings: string[];
  logs: string[];
}

export class HorizontalBifurcationValidator {
  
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
    const decisionMappings = this.mapSchemaDecisions(schema);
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
      const correspondingDecision = this.findCorrespondingDecision(triangleNode, schema, decisionMappings);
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
          edgeLabel = this.getBranchLabel(correspondingDecision, edgeIndex, 'Sim');
          edgeColor = '#059669'; // Verde
        } else {
          // Segunda edge (Não/Negativo) - vai para BAIXO  
          newY = baseY + offsetAmount;
          offsetDirection = 'down';
          edgeLabel = this.getBranchLabel(correspondingDecision, edgeIndex, 'Não');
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
        
        const oldStyle = edge.style || {};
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
    const remainingOverlaps = this.detectHorizontalOverlappingEdges(corrected);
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

  /**
   * Detecta edges que podem estar sobrepostas em fluxos horizontais
   */
  private static detectHorizontalOverlappingEdges(flowchart: FlowGenerationResult): string[] {
    const overlaps: string[] = [];
    
    // Agrupar edges por source node
    const edgesBySource = new Map<string, any[]>();
    
    flowchart.edges.forEach(edge => {
      if (!edgesBySource.has(edge.source)) {
        edgesBySource.set(edge.source, []);
      }
      edgesBySource.get(edge.source)!.push(edge);
    });
    
    // Verificar se há múltiplas edges do mesmo source (possível bifurcação)
    edgesBySource.forEach((edges, sourceId) => {
      if (edges.length > 1) {
        // Verificar se os targets têm posições Y muito próximas (problema em horizontais)
        const targets = edges.map(edge => {
          const targetNode = flowchart.nodes.find(node => node.id === edge.target);
          return targetNode ? { id: edge.target, x: targetNode.position.x, y: targetNode.position.y } : null;
        }).filter(t => t !== null);
        
        // Se targets têm Y muito próximo (diferença < 50px), pode haver sobreposição
        for (let i = 0; i < targets.length - 1; i++) {
          for (let j = i + 1; j < targets.length; j++) {
            const target1 = targets[i]!;
            const target2 = targets[j]!;
            const yDiff = Math.abs(target1.y - target2.y);
            
            if (yDiff < 50) {
              overlaps.push(`${sourceId} → ${target1.id} & ${target2.id} (yDiff: ${yDiff}px)`);
            }
          }
        }
      }
    });
    
    return overlaps;
  }

  /**
   * Mapeia as decisões do schema para facilitar a busca
   */
  private static mapSchemaDecisions(schema: FlowSchema): Map<string, any> {
    const decisionMap = new Map();
    
    schema.steps.forEach(step => {
      if (step.type === 'decision' && step.branches) {
        decisionMap.set(step.id, {
          step: step,
          branches: step.branches,
          branchTargets: step.branches.map(branch => branch.nextStep)
        });
      }
    });
    
    return decisionMap;
  }

  /**
   * Encontra a decisão correspondente no schema baseada no nó do flowchart
   */
  private static findCorrespondingDecision(triangleNode: any, schema: FlowSchema, decisionMappings: Map<string, any>): any {
    // Primeiro, tentar encontrar por ID direto
    const directMatch = schema.steps.find(step => 
      step.type === 'decision' && step.id === triangleNode.id
    );
    
    if (directMatch) {
      return directMatch;
    }
    
    // Se não encontrar por ID, tentar por posição ou texto
    const decisions = schema.steps.filter(step => step.type === 'decision');
    
    // Encontrar por texto similar
    const textMatch = decisions.find(step => 
      step.text && triangleNode.data.text && 
      step.text.toLowerCase().includes(triangleNode.data.text.toLowerCase().substring(0, 10))
    );
    
    if (textMatch) {
      return textMatch;
    }
    
    // Se ainda não encontrar, usar a primeira decisão disponível
    return decisions.length > 0 ? decisions[0] : null;
  }

  /**
   * Obtém o label da branch baseado na decisão do schema
   */
  private static getBranchLabel(decision: any, branchIndex: number, defaultLabel: string): string {
    if (decision.branches && decision.branches[branchIndex]) {
      return decision.branches[branchIndex].condition || defaultLabel;
    }
    return defaultLabel;
  }

  /**
   * Verifica se um fluxograma horizontal precisa de correção de bifurcações
   */
  static needsHorizontalBifurcationFix(
    flowchart: FlowGenerationResult,
    schema: FlowSchema
  ): boolean {
    if (schema.direction !== 'horizontal') {
      return false;
    }
    
    // Verificar se há nós triangulares com múltiplas edges de saída
    const triangleNodes = flowchart.nodes.filter((node: any) => 
      node.data.label === 'triangle' || node.data.shape === 'triangle'
    );
    
    if (triangleNodes.length === 0) {
      return false;
    }
    
    // Verificar se há edges de bifurcação que podem se sobrepor
    for (const triangleNode of triangleNodes) {
      const outgoingEdges = flowchart.edges.filter((edge: any) => edge.source === triangleNode.id);
      
      if (outgoingEdges.length >= 2) {
        // Verificar se os nós alvo têm posições Y muito próximas
        const targetNodes = outgoingEdges.map(edge => {
          return flowchart.nodes.find(node => node.id === edge.target);
        }).filter(node => node !== undefined);
        
        for (let i = 0; i < targetNodes.length - 1; i++) {
          for (let j = i + 1; j < targetNodes.length; j++) {
            const node1 = targetNodes[i]!;
            const node2 = targetNodes[j]!;
            const yDiff = Math.abs(node1.position.y - node2.position.y);
            
            if (yDiff < 100) { // Se a diferença Y é menor que 100px, precisa correção
              return true;
            }
          }
        }
      }
    }
    
    return false;
  }

  /**
   * Gera relatório detalhado das correções aplicadas
   */
  static generateCorrectionReport(fix: HorizontalBifurcationFix): string {
    let report = '📋 RELATÓRIO DE CORREÇÃO DE BIFURCAÇÕES HORIZONTAIS\n\n';
    
    report += `📊 ESTATÍSTICAS:\n`;
    report += `  • Posições atualizadas: ${fix.nodePositionUpdates.length}\n`;
    report += `  • Estilos atualizados: ${fix.edgeStyleUpdates.length}\n`;
    report += `  • Warnings: ${fix.warnings.length}\n\n`;
    
    if (fix.nodePositionUpdates.length > 0) {
      report += `📍 POSIÇÕES ATUALIZADAS (Y):\n`;
      fix.nodePositionUpdates.forEach((update, index) => {
        report += `  ${index + 1}. ${update.nodeId}: Y → ${update.newPosition.y} - ${update.reason}\n`;
      });
      report += '\n';
    }
    
    if (fix.edgeStyleUpdates.length > 0) {
      report += `🎨 ESTILOS ATUALIZADOS:\n`;
      fix.edgeStyleUpdates.forEach((update, index) => {
        report += `  ${index + 1}. ${update.edgeId}: ${update.reason}\n`;
      });
      report += '\n';
    }
    
    if (fix.warnings.length > 0) {
      report += `⚠️ WARNINGS:\n`;
      fix.warnings.forEach((warning, index) => {
        report += `  ${index + 1}. ${warning}\n`;
      });
      report += '\n';
    }
    
    if (fix.logs.length > 0) {
      report += `📝 LOGS DETALHADOS:\n`;
      fix.logs.forEach((log, index) => {
        report += `  ${log}\n`;
      });
    }
    
    return report;
  }

  /**
   * Gera relatório de análise comparativa antes/depois para horizontais
   */
  static generateComparisonReport(
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult,
    fix: HorizontalBifurcationFix
  ): string {
    let report = '📊 RELATÓRIO COMPARATIVO DE CORREÇÃO HORIZONTAL\n\n';
    
    // Comparação de posições Y
    report += `📍 COMPARAÇÃO DE POSIÇÕES Y:\n`;
    report += `  ANTES → DEPOIS\n`;
    
    fix.nodePositionUpdates.forEach(update => {
      const originalNode = originalFlowchart.nodes.find(n => n.id === update.nodeId);
      if (originalNode) {
        report += `  ${update.nodeId}: Y ${originalNode.position.y} → ${update.newPosition.y}\n`;
      }
    });
    
    // Análise de sobreposições horizontais
    const originalOverlaps = this.detectHorizontalOverlappingEdges(originalFlowchart);
    const correctedOverlaps = this.detectHorizontalOverlappingEdges(correctedFlowchart);
    
    report += `\n🔍 ANÁLISE DE SOBREPOSIÇÕES HORIZONTAIS:\n`;
    report += `  • Antes: ${originalOverlaps.length} sobreposições detectadas\n`;
    report += `  • Depois: ${correctedOverlaps.length} sobreposições detectadas\n`;
    report += `  • Melhoria: ${originalOverlaps.length - correctedOverlaps.length} sobreposições eliminadas\n`;
    
    return report;
  }
}
// ai-assistant/utils/verticalBifurcationValidator.ts
import type { FlowSchema, FlowGenerationResult } from '../services/types/flowTypes';

interface VerticalBifurcationFix {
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

export class VerticalBifurcationValidator {
  
  /**
   * Corrige especificamente bifurcações em fluxos verticais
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
    const remainingOverlaps = this.detectOverlappingEdges(corrected);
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
   * Detecta edges que podem estar sobrepostas
   */
  private static detectOverlappingEdges(flowchart: FlowGenerationResult): string[] {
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
        // Verificar se os targets têm posições muito próximas
        const targets = edges.map(edge => {
          const targetNode = flowchart.nodes.find(node => node.id === edge.target);
          return targetNode ? { id: edge.target, x: targetNode.position.x, y: targetNode.position.y } : null;
        }).filter(t => t !== null);
        
        // Se targets têm X muito próximo (diferença < 50px), pode haver sobreposição
        for (let i = 0; i < targets.length - 1; i++) {
          for (let j = i + 1; j < targets.length; j++) {
            const target1 = targets[i]!;
            const target2 = targets[j]!;
            const xDiff = Math.abs(target1.x - target2.x);
            
            if (xDiff < 50) {
              overlaps.push(`${sourceId} → ${target1.id} & ${target2.id} (xDiff: ${xDiff}px)`);
            }
          }
        }
      }
    });
    
    return overlaps;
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
  
  /**
   * Gera relatório detalhado das correções aplicadas
   */
  static generateCorrectionReport(fix: VerticalBifurcationFix): string {
    let report = '📋 RELATÓRIO DE CORREÇÃO DE BIFURCAÇÕES VERTICAIS\n\n';
    
    report += `📊 ESTATÍSTICAS:\n`;
    report += `  • Posições atualizadas: ${fix.nodePositionUpdates.length}\n`;
    report += `  • Estilos atualizados: ${fix.edgeStyleUpdates.length}\n`;
    report += `  • Warnings: ${fix.warnings.length}\n\n`;
    
    if (fix.nodePositionUpdates.length > 0) {
      report += `📍 POSIÇÕES ATUALIZADAS:\n`;
      fix.nodePositionUpdates.forEach((update, index) => {
        report += `  ${index + 1}. ${update.nodeId}: (${update.newPosition.x}, ${update.newPosition.y}) - ${update.reason}\n`;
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
   * Aplica correções manuais para casos específicos
   */
  static applyManualCorrection(
    flowchart: FlowGenerationResult,
    corrections: Array<{
      nodeId: string;
      newPosition: { x: number; y: number };
    }>
  ): FlowGenerationResult {
    const corrected = JSON.parse(JSON.stringify(flowchart));
    
    corrections.forEach(correction => {
      const node = corrected.nodes.find((n: any) => n.id === correction.nodeId);
      if (node) {
        node.position = correction.newPosition;
        console.log(`🔧 Correção manual aplicada: ${correction.nodeId} → (${correction.newPosition.x}, ${correction.newPosition.y})`);
      }
    });
    
    return corrected;
  }

  /**
   * Verifica se um fluxograma precisa de correção de bifurcações verticais
   */
  static needsVerticalBifurcationFix(
    flowchart: FlowGenerationResult,
    schema: FlowSchema
  ): boolean {
    if (schema.direction !== 'vertical') {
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
        // Verificar se os nós alvo têm posições X muito próximas
        const targetNodes = outgoingEdges.map(edge => {
          return flowchart.nodes.find(node => node.id === edge.target);
        }).filter(node => node !== undefined);
        
        for (let i = 0; i < targetNodes.length - 1; i++) {
          for (let j = i + 1; j < targetNodes.length; j++) {
            const node1 = targetNodes[i]!;
            const node2 = targetNodes[j]!;
            const xDiff = Math.abs(node1.position.x - node2.position.x);
            
            if (xDiff < 100) { // Se a diferença X é menor que 100px, precisa correção
              return true;
            }
          }
        }
      }
    }
    
    return false;
  }

  /**
   * Calcula estatísticas das correções aplicadas
   */
  static calculateCorrectionStats(fix: VerticalBifurcationFix): {
    totalCorrections: number;
    positionCorrections: number;
    styleCorrections: number;
    avgOffsetDistance: number;
    processingTime: number;
  } {
    const totalCorrections = fix.nodePositionUpdates.length + fix.edgeStyleUpdates.length;
    const positionCorrections = fix.nodePositionUpdates.length;
    const styleCorrections = fix.edgeStyleUpdates.length;
    
    // Calcular distância média de offset
    const offsets = fix.nodePositionUpdates.map(update => {
      const baseX = 200;
      return Math.abs(update.newPosition.x - baseX);
    });
    
    const avgOffsetDistance = offsets.length > 0 
      ? offsets.reduce((a, b) => a + b, 0) / offsets.length 
      : 0;
    
    // Extrair tempo de processamento dos logs (se disponível)
    const timeLog = fix.logs.find(log => log.includes('concluída em'));
    const processingTime = timeLog 
      ? parseFloat(timeLog.match(/(\d+\.?\d*)ms/)?.[1] || '0')
      : 0;
    
    return {
      totalCorrections,
      positionCorrections,
      styleCorrections,
      avgOffsetDistance,
      processingTime
    };
  }

  /**
   * Valida a qualidade das correções aplicadas
   */
  static validateCorrectionQuality(
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult,
    schema: FlowSchema
  ): {
    isValid: boolean;
    score: number;
    issues: string[];
    improvements: string[];
  } {
    const issues: string[] = [];
    const improvements: string[] = [];
    let score = 100;
    
    // Verificar se ainda há sobreposições
    const remainingOverlaps = this.detectOverlappingEdges(correctedFlowchart);
    if (remainingOverlaps.length > 0) {
      issues.push(`${remainingOverlaps.length} sobreposições ainda existem`);
      score -= remainingOverlaps.length * 20;
    } else {
      improvements.push('Todas as sobreposições foram eliminadas');
    }
    
    // Verificar se as correções são consistentes
    const triangleNodes = correctedFlowchart.nodes.filter((node: any) => 
      node.data.label === 'triangle'
    );
    
    triangleNodes.forEach(triangleNode => {
      const outgoingEdges = correctedFlowchart.edges.filter((edge: any) => 
        edge.source === triangleNode.id
      );
      
      if (outgoingEdges.length >= 2) {
        const targetNodes = outgoingEdges.map(edge => 
          correctedFlowchart.nodes.find(node => node.id === edge.target)
        ).filter(node => node !== undefined);
        
        // Verificar separação adequada
        const xPositions = targetNodes.map(node => node!.position.x);
        const minSeparation = Math.min(...xPositions.slice(1).map((x, i) => 
          Math.abs(x - xPositions[i])
        ));
        
        if (minSeparation < 200) {
          issues.push(`Separação inadequada entre nós: ${minSeparation}px`);
          score -= 10;
        } else {
          improvements.push(`Separação adequada: ${minSeparation}px`);
        }
        
        // Verificar estilos diferentes nas edges
        const edgeStyles = outgoingEdges.map(edge => edge.style?.stroke);
        const uniqueStyles = new Set(edgeStyles);
        
        if (uniqueStyles.size < outgoingEdges.length) {
          issues.push('Edges de bifurcação não têm estilos únicos');
          score -= 15;
        } else {
          improvements.push('Edges de bifurcação têm estilos únicos');
        }
      }
    });
    
    // Verificar se não houve alterações desnecessárias
    if (schema.direction === 'horizontal') {
      const unchangedNodes = correctedFlowchart.nodes.every((node, index) => {
        const originalNode = originalFlowchart.nodes[index];
        return originalNode && 
               node.position.x === originalNode.position.x && 
               node.position.y === originalNode.position.y;
      });
      
      if (!unchangedNodes) {
        issues.push('Fluxo horizontal foi alterado desnecessariamente');
        score -= 25;
      } else {
        improvements.push('Fluxo horizontal preservado corretamente');
      }
    }
    
    return {
      isValid: score >= 70 && issues.length === 0,
      score: Math.max(0, score),
      issues,
      improvements
    };
  }

  /**
   * Gera relatório de análise comparativa antes/depois
   */
  static generateComparisonReport(
    originalFlowchart: FlowGenerationResult,
    correctedFlowchart: FlowGenerationResult,
    fix: VerticalBifurcationFix
  ): string {
    let report = '📊 RELATÓRIO COMPARATIVO DE CORREÇÃO\n\n';
    
    // Estatísticas gerais
    const stats = this.calculateCorrectionStats(fix);
    report += `📈 ESTATÍSTICAS GERAIS:\n`;
    report += `  • Total de correções aplicadas: ${stats.totalCorrections}\n`;
    report += `  • Posições atualizadas: ${stats.positionCorrections}\n`;
    report += `  • Estilos atualizados: ${stats.styleCorrections}\n`;
    report += `  • Distância média de offset: ${stats.avgOffsetDistance.toFixed(0)}px\n`;
    report += `  • Tempo de processamento: ${stats.processingTime.toFixed(1)}ms\n\n`;
    
    // Comparação de posições
    report += `📍 COMPARAÇÃO DE POSIÇÕES:\n`;
    report += `  ANTES → DEPOIS\n`;
    
    fix.nodePositionUpdates.forEach(update => {
      const originalNode = originalFlowchart.nodes.find(n => n.id === update.nodeId);
      if (originalNode) {
        report += `  ${update.nodeId}: (${originalNode.position.x}, ${originalNode.position.y}) → (${update.newPosition.x}, ${update.newPosition.y})\n`;
      }
    });
    
    // Análise de sobreposições
    const originalOverlaps = this.detectOverlappingEdges(originalFlowchart);
    const correctedOverlaps = this.detectOverlappingEdges(correctedFlowchart);
    
    report += `\n🔍 ANÁLISE DE SOBREPOSIÇÕES:\n`;
    report += `  • Antes: ${originalOverlaps.length} sobreposições detectadas\n`;
    report += `  • Depois: ${correctedOverlaps.length} sobreposições detectadas\n`;
    report += `  • Melhoria: ${originalOverlaps.length - correctedOverlaps.length} sobreposições eliminadas\n`;
    
    if (originalOverlaps.length > 0) {
      report += `\n  Sobreposições originais:\n`;
      originalOverlaps.forEach((overlap, index) => {
        report += `    ${index + 1}. ${overlap}\n`;
      });
    }
    
    if (correctedOverlaps.length > 0) {
      report += `\n  Sobreposições restantes:\n`;
      correctedOverlaps.forEach((overlap, index) => {
        report += `    ${index + 1}. ${overlap}\n`;
      });
    }
    
    return report;
  }
}
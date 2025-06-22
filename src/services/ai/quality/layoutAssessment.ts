// services/ai/quality/layoutAssessment.ts - Avaliação de Qualidade de Layout

import type { LayoutQualityAssessment, ReactFlowResult } from '../types';

/**
 * Componente especializado na avaliação da qualidade dos layouts gerados
 */
export class LayoutAssessment {
  
  /**
   * Avalia qualidade do layout retornado pela IA
   */
  static assessLayoutQuality(nodes: any[]): LayoutQualityAssessment {
    const issues: string[] = [];
    let score = 100;
    
    if (nodes.length < 2) return { score: 100, issues: [], isOptimal: true };
    
    // 1. Verificar espaçamento mínimo
    let minDistance = Infinity;
    let overlapCount = 0;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        const distance = Math.sqrt(
          Math.pow(nodeA.position.x - nodeB.position.x, 2) + 
          Math.pow(nodeA.position.y - nodeB.position.y, 2)
        );
        
        minDistance = Math.min(minDistance, distance);
        
        if (distance < 150) {
          overlapCount++;
          score -= 20;
          issues.push(`Sobreposição crítica: ${nodeA.id} ↔ ${nodeB.id} (${Math.round(distance)}px)`);
        } else if (distance < 200) {
          score -= 10;
          issues.push(`Espaçamento insuficiente: ${nodeA.id} ↔ ${nodeB.id} (${Math.round(distance)}px)`);
        } else if (distance < 250) {
          score -= 5;
        }
      }
    }
    
    // 2. Verificar centralização
    const avgX = nodes.reduce((sum, node) => sum + node.position.x, 0) / nodes.length;
    if (Math.abs(avgX - 400) > 100) {
      issues.push(`Fluxo descentrado: média X = ${Math.round(avgX)}px`);
      score -= 15;
    } else if (Math.abs(avgX - 400) > 50) {
      score -= 5;
    }
    
    // 3. Verificar progressão vertical
    const yPositions = nodes.map(n => n.position.y).sort((a, b) => a - b);
    let inconsistentSpacing = 0;
    
    for (let i = 1; i < yPositions.length; i++) {
      const spacing = yPositions[i] - yPositions[i-1];
      if (spacing < 100) {
        inconsistentSpacing++;
      }
    }
    
    if (inconsistentSpacing > 0) {
      issues.push(`${inconsistentSpacing} níveis com espaçamento vertical insuficiente`);
      score -= inconsistentSpacing * 10;
    }
    
    // 4. Bonus por bom espaçamento
    if (minDistance >= 250) {
      score += 10;
    }
    
    const finalScore = Math.max(0, Math.min(100, score));
    
    return { 
      score: finalScore, 
      issues,
      isOptimal: finalScore >= 85
    };
  }

  /**
   * Gera estatísticas rápidas para layouts diretos da IA
   */
  static generateQuickStats(flowData: ReactFlowResult): any {
    return {
      nodeCount: flowData.nodes.length,
      edgeCount: flowData.edges.length,
      hasDecisions: flowData.nodes.some(n => n.type === 'triangle'),
      generationMode: 'ai_direct',
      processingSteps: 'minimal'
    };
  }

  /**
   * Método para diagnóstico de problemas de layout
   */
  static diagnoseLayoutIssues(nodes: any[]): {
    issues: string[];
    recommendations: string[];
    severity: 'low' | 'medium' | 'high';
    autoFixable: boolean;
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let severity: 'low' | 'medium' | 'high' = 'low';
    let autoFixable = true;
    
    if (nodes.length === 0) {
      issues.push('Nenhum nó encontrado');
      recommendations.push('Verificar se a IA retornou dados válidos');
      severity = 'high';
      autoFixable = false;
      return { issues, recommendations, severity, autoFixable };
    }
    
    // Verificar sobreposições
    let overlapCount = 0;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const distance = Math.sqrt(
          Math.pow(nodes[i].position.x - nodes[j].position.x, 2) + 
          Math.pow(nodes[i].position.y - nodes[j].position.y, 2)
        );
        if (distance < 150) {
          overlapCount++;
        }
      }
    }
    
    if (overlapCount > 0) {
      issues.push(`${overlapCount} sobreposições detectadas`);
      recommendations.push('Aplicar pós-processamento para resolver sobreposições');
      if (overlapCount > 3) {
        severity = 'high';
      } else if (overlapCount > 1) {
        severity = 'medium';
      }
    }
    
    // Verificar centralização
    const avgX = nodes.reduce((sum, node) => sum + node.position.x, 0) / nodes.length;
    if (Math.abs(avgX - 400) > 150) {
      issues.push(`Fluxo descentrado (centro em ${Math.round(avgX)}px)`);
      recommendations.push('Aplicar centralização automática');
      if (severity === 'low') severity = 'medium';
    }
    
    // Verificar espaçamento vertical
    const yPositions = nodes.map(n => n.position.y).sort((a, b) => a - b);
    let badSpacing = 0;
    for (let i = 1; i < yPositions.length; i++) {
      if (yPositions[i] - yPositions[i-1] < 100) {
        badSpacing++;
      }
    }
    
    if (badSpacing > 0) {
      issues.push(`${badSpacing} problemas de espaçamento vertical`);
      recommendations.push('Aplicar espaçamento vertical consistente');
      if (severity === 'low') severity = 'medium';
    }
    
    return { issues, recommendations, severity, autoFixable };
  }
}
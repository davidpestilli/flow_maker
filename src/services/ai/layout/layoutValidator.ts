// services/ai/layout/layoutValidator.ts - Validador de Layout Baseado em Diretrizes

import { OPTIMIZED_LAYOUT_CONFIG, validateOptimalPositioning } from './optimizedConfig';
import type { AINode } from '../types';

/**
 * Componente responsável pela validação de layouts baseado em diretrizes otimizadas
 * Valida espaçamento mínimo de 200px, recomendado de 250px e ótimo de 300px
 */
export class LayoutValidator {
  
  /**
   * Valida layout baseado nas diretrizes de otimização
   */
  static validateLayout(nodes: AINode[]): {
    isValid: boolean;
    issues: string[];
    score: number;
    recommendations: string[];
    optimizationLevel: 'poor' | 'good' | 'excellent';
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let score = 100;
    
    // 1. Validação básica de posições
    const positionValidation = this.validatePositions(nodes);
    issues.push(...positionValidation.issues);
    score -= positionValidation.penalty;
    
    // 2. Validação de espaçamento otimizado
    const spacingValidation = this.validateOptimizedSpacing(nodes);
    issues.push(...spacingValidation.issues);
    score -= spacingValidation.penalty;
    recommendations.push(...spacingValidation.recommendations);
    
    // 3. Validação de centralização
    const centeringValidation = this.validateCentering(nodes);
    issues.push(...centeringValidation.issues);
    score -= centeringValidation.penalty;
    recommendations.push(...centeringValidation.recommendations);
    
    // 4. Validação de alinhamento horizontal
    const alignmentValidation = this.validateHorizontalAlignment(nodes);
    issues.push(...alignmentValidation.issues);
    score -= alignmentValidation.penalty;
    recommendations.push(...alignmentValidation.recommendations);
    
    // 5. Validação de distribuição espacial (usar método privado)
    const distributionValidation = this.validateDistribution(nodes);
    issues.push(...distributionValidation.issues);
    score -= distributionValidation.penalty;
    recommendations.push(...distributionValidation.recommendations);
    
    // 6. Validação de sobreposições (usar método privado)
    const overlapValidation = this.validateOverlaps(nodes);
    issues.push(...overlapValidation.issues);
    score -= overlapValidation.penalty;
    recommendations.push(...overlapValidation.recommendations);
    
    // 7. Validação de hierarquia (usar método privado)  
    const hierarchyValidation = this.validateHierarchy(nodes);
    issues.push(...hierarchyValidation.issues);
    score -= hierarchyValidation.penalty;
    
    // 8. Validação usando função especializada
    const optimalValidation = validateOptimalPositioning(
      nodes.map(n => ({ x: n.position.x, y: n.position.y }))
    );
    
    if (!optimalValidation.isOptimal) {
      issues.push(...optimalValidation.issues);
      score = Math.min(score, optimalValidation.score);
    }
    
    // Determinar nível de otimização
    let optimizationLevel: 'poor' | 'good' | 'excellent';
    if (score >= 90) optimizationLevel = 'excellent';
    else if (score >= 70) optimizationLevel = 'good';
    else optimizationLevel = 'poor';
    
    const finalScore = Math.max(0, Math.min(100, score));
    
    return {
      isValid: issues.length === 0 && finalScore >= 85,
      issues,
      score: finalScore,
      recommendations: [...new Set(recommendations)],
      optimizationLevel
    };
  }
  
  /**
   * Valida espaçamento baseado nas diretrizes (200px mín, 250px rec, 300px ótimo)
   */
  private static validateOptimizedSpacing(nodes: AINode[]): {
    issues: string[];
    penalty: number;
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let penalty = 0;
    
    const { MINIMUM_DISTANCE, RECOMMENDED_DISTANCE, OPTIMAL_DISTANCE } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        const distance = this.calculateDistance(nodeA.position, nodeB.position);
        
        if (distance < MINIMUM_DISTANCE) {
          issues.push(`❌ Espaçamento crítico: Nós ${nodeA.id} e ${nodeB.id} estão a ${Math.round(distance)}px (mínimo: ${MINIMUM_DISTANCE}px)`);
          penalty += 25;
          recommendations.push('Aplicar espaçamento mínimo de 200px entre todos os nós');
        } else if (distance < RECOMMENDED_DISTANCE) {
          issues.push(`⚠️ Espaçamento abaixo do recomendado: Nós ${nodeA.id} e ${nodeB.id} estão a ${Math.round(distance)}px (recomendado: ${RECOMMENDED_DISTANCE}px)`);
          penalty += 15;
          recommendations.push('Aumentar espaçamento para 250px para melhor legibilidade');
        } else if (distance < OPTIMAL_DISTANCE) {
          issues.push(`ℹ️ Espaçamento bom mas não ótimo: Nós ${nodeA.id} e ${nodeB.id} estão a ${Math.round(distance)}px (ótimo: ${OPTIMAL_DISTANCE}px)`);
          penalty += 5;
          recommendations.push('Considerar espaçamento de 300px para máxima legibilidade');
        }
      }
    }
    
    return { issues, penalty, recommendations };
  }
  
  /**
   * Valida centralização do fluxo (referência X: 400)
   */
  private static validateCentering(nodes: AINode[]): {
    issues: string[];
    penalty: number;
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let penalty = 0;
    
    const { CENTER_X } = OPTIMIZED_LAYOUT_CONFIG.POSITIONING;
    const avgX = nodes.reduce((sum, node) => sum + node.position.x, 0) / nodes.length;
    const deviation = Math.abs(avgX - CENTER_X);
    
    if (deviation > 100) {
      issues.push(`❌ Fluxo mal centralizado: centro em X=${Math.round(avgX)} (deveria ser próximo de ${CENTER_X})`);
      penalty += 20;
      recommendations.push(`Centralizar fluxo no canvas usando X=${CENTER_X} como referência`);
    } else if (deviation > 50) {
      issues.push(`⚠️ Fluxo ligeiramente descentrado: centro em X=${Math.round(avgX)}`);
      penalty += 10;
      recommendations.push('Ajustar centralização para melhor distribuição visual');
    }
    
    return { issues, penalty, recommendations };
  }
  
  /**
   * Valida alinhamento horizontal de nós do mesmo nível
   */
  private static validateHorizontalAlignment(nodes: AINode[]): {
    issues: string[];
    penalty: number;
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let penalty = 0;
    
    const { VERTICAL_LEVEL_SPACING } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    const ALIGNMENT_TOLERANCE = VERTICAL_LEVEL_SPACING * 0.06; // 6% do espaçamento vertical
    
    // Agrupar nós por níveis aproximados
    const levelGroups = this.groupNodesByLevel(nodes, VERTICAL_LEVEL_SPACING * 0.3);
    
    levelGroups.forEach((group, index) => {
      if (group.length > 1) {
        const yPositions = group.map(n => n.position.y);
        const maxY = Math.max(...yPositions);
        const minY = Math.min(...yPositions);
        const variance = maxY - minY;
        
        if (variance > ALIGNMENT_TOLERANCE) {
          issues.push(`❌ Nós do nível ${index + 1} mal alinhados: variação de ${Math.round(variance)}px (máximo: ${Math.round(ALIGNMENT_TOLERANCE)}px)`);
          penalty += 15;
          recommendations.push('Alinhar nós do mesmo nível hierárquico na mesma coordenada Y');
        }
      }
    });
    
    return { issues, penalty, recommendations };
  }
  
  /**
   * Valida posições básicas
   */
  private static validatePositions(nodes: AINode[]): {
    issues: string[];
    penalty: number;
  } {
    const issues: string[] = [];
    let penalty = 0;
    
    const { MAX_CANVAS_WIDTH, MAX_CANVAS_HEIGHT } = OPTIMIZED_LAYOUT_CONFIG.QUALITY_THRESHOLDS;
    
    nodes.forEach(node => {
      // Verificar posições negativas
      if (node.position.x < 0 || node.position.y < 0) {
        issues.push(`❌ Nó ${node.id} em posição negativa: (${node.position.x}, ${node.position.y})`);
        penalty += 20;
      }
      
      // Verificar posições fora do canvas recomendado
      if (node.position.x > MAX_CANVAS_WIDTH || node.position.y > MAX_CANVAS_HEIGHT) {
        issues.push(`⚠️ Nó ${node.id} fora do canvas recomendado: (${node.position.x}, ${node.position.y})`);
        penalty += 10;
      }
      
      // Verificar se posição é um número válido
      if (isNaN(node.position.x) || isNaN(node.position.y)) {
        issues.push(`❌ Nó ${node.id} tem posição inválida`);
        penalty += 25;
      }
    });
    
    return { issues, penalty };
  }
  
  /**
   * Agrupa nós por nível
   */
  private static groupNodesByLevel(nodes: AINode[], tolerance: number): AINode[][] {
    const groups: AINode[][] = [];
    const processed = new Set<string>();
    
    nodes.forEach(node => {
      if (processed.has(node.id)) return;
      
      const group = [node];
      processed.add(node.id);
      
      nodes.forEach(otherNode => {
        if (processed.has(otherNode.id)) return;
        
        if (Math.abs(node.position.y - otherNode.position.y) <= tolerance) {
          group.push(otherNode);
          processed.add(otherNode.id);
        }
      });
      
      groups.push(group);
    });
    
    return groups;
  }
  
  /**
   * Valida distribuição espacial
   */
  private static validateDistribution(nodes: AINode[]): {
    issues: string[];
    penalty: number;
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let penalty = 0;
    
    if (nodes.length < 2) return { issues, penalty, recommendations };
    
    // Calcular estatísticas de distribuição
    const positions = nodes.map(n => n.position);
    const minX = Math.min(...positions.map(p => p.x));
    const maxX = Math.max(...positions.map(p => p.x));
    const minY = Math.min(...positions.map(p => p.y));
    const maxY = Math.max(...positions.map(p => p.y));
    
    const width = maxX - minX;
    const height = maxY - minY;
    const totalArea = width * height;
    
    // Verificar distribuição muito concentrada
    if (totalArea < 50000) {
      issues.push('Nós estão muito concentrados em uma área pequena');
      penalty += 10;
      recommendations.push('Aumentar espaçamento geral entre nós para melhor distribuição');
    }
    
    // Verificar distribuição muito espalhada
    if (totalArea > 1000000) {
      issues.push('Nós estão muito espalhados no canvas');
      penalty += 5;
      recommendations.push('Compactar layout mantendo espaçamento mínimo de 200px');
    }
    
    // Verificar densidade irregular
    const density = nodes.length / totalArea;
    const expectedDensity = 0.0001; // Densidade ideal aproximada
    const densityVariance = Math.abs(density - expectedDensity) / expectedDensity;
    
    if (densityVariance > 0.5) {
      issues.push('Distribuição de densidade irregular detectada');
      penalty += 5;
      recommendations.push('Redistribuir nós para densidade mais uniforme');
    }
    
    return { issues, penalty, recommendations };
  }
  
  /**
   * Valida sobreposições entre nós (método adicional mais detalhado)
   */
  private static validateOverlaps(nodes: AINode[]): {
    issues: string[];
    penalty: number;
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let penalty = 0;
    
    const { MINIMUM_DISTANCE } = OPTIMIZED_LAYOUT_CONFIG.SPACING;
    const CRITICAL_OVERLAP = MINIMUM_DISTANCE * 0.5; // 50% da distância mínima
    
    let criticalOverlaps = 0;
    let minorOverlaps = 0;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        const distance = this.calculateDistance(nodeA.position, nodeB.position);
        
        if (distance < CRITICAL_OVERLAP) {
          criticalOverlaps++;
          issues.push(`❌ Sobreposição crítica: ${nodeA.id} e ${nodeB.id} (${Math.round(distance)}px)`);
          penalty += 25;
        } else if (distance < MINIMUM_DISTANCE) {
          minorOverlaps++;
          issues.push(`⚠️ Sobreposição menor: ${nodeA.id} e ${nodeB.id} (${Math.round(distance)}px)`);
          penalty += 15;
        }
      }
    }
    
    if (criticalOverlaps > 0) {
      recommendations.push('Aplicar algoritmo de repulsão para separar nós criticamente sobrepostos');
    }
    
    if (minorOverlaps > 0) {
      recommendations.push('Aumentar espaçamento entre nós para atingir mínimo de 200px');
    }
    
    return { issues, penalty, recommendations };
  }
  
  /**
   * Valida hierarquia dos nós
   */
  private static validateHierarchy(nodes: AINode[]): {
    issues: string[];
    penalty: number;
  } {
    const issues: string[] = [];
    let penalty = 0;
    
    // Verificar se há nós de início e fim
    const startNodes = nodes.filter(n => n.metadata.category === 'start');
    const endNodes = nodes.filter(n => n.metadata.category === 'end');
    
    if (startNodes.length === 0) {
      issues.push('❌ Nenhum nó de início encontrado no fluxo');
      penalty += 20;
    } else if (startNodes.length > 1) {
      issues.push('⚠️ Múltiplos nós de início encontrados');
      penalty += 10;
    }
    
    if (endNodes.length === 0) {
      issues.push('❌ Nenhum nó de fim encontrado no fluxo');
      penalty += 20;
    }
    
    // Verificar ordem hierárquica Y (nós devem estar em ordem crescente de Y)
    const nodesWithOrder = nodes.filter(n => n.metadata.order !== undefined)
      .sort((a, b) => (a.metadata.order || 0) - (b.metadata.order || 0));
    
    for (let i = 1; i < nodesWithOrder.length; i++) {
      const prevNode = nodesWithOrder[i - 1];
      const currentNode = nodesWithOrder[i];
      
      if (currentNode.position.y <= prevNode.position.y) {
        issues.push(`❌ Ordem hierárquica incorreta: ${currentNode.id} deveria estar abaixo de ${prevNode.id}`);
        penalty += 15;
      }
    }
    
    // Verificar se nós de início estão no topo
    startNodes.forEach(startNode => {
      const nodesAbove = nodes.filter(n => n.position.y < startNode.position.y);
      if (nodesAbove.length > 0) {
        issues.push(`⚠️ Nó de início ${startNode.id} não está no topo do fluxo`);
        penalty += 10;
      }
    });
    
    // Verificar se nós de fim estão na base
    endNodes.forEach(endNode => {
      const nodesBelow = nodes.filter(n => n.position.y > endNode.position.y);
      if (nodesBelow.length > 0) {
        issues.push(`⚠️ Nó de fim ${endNode.id} não está na base do fluxo`);
        penalty += 10;
      }
    });
    
    return { issues, penalty };
  }
  
  /**
   * Calcula distância entre duas posições
   */
  private static calculateDistance(pos1: { x: number; y: number }, pos2: { x: number; y: number }): number {
    return Math.sqrt(Math.pow(pos2.x - pos1.x, 2) + Math.pow(pos2.y - pos1.y, 2));
  }
}
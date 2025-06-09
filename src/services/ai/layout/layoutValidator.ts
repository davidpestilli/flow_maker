// services/ai/layout/layoutValidator.ts - Validador de Layout

import type { AINode } from '../types';
import { AI_CONFIG } from '../types';

/**
 * Componente responsável pela validação de layouts
 */
export class LayoutValidator {
  
  /**
   * Valida layout gerado
   */
  static validateLayout(nodes: AINode[]): {
    isValid: boolean;
    issues: string[];
    score: number;
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let score = 100; // Começa com pontuação máxima
    
    // 1. Verificar posições válidas
    const positionIssues = this.validatePositions(nodes);
    issues.push(...positionIssues.issues);
    score -= positionIssues.penalty;
    
    // 2. Verificar sobreposições
    const overlapIssues = this.validateOverlaps(nodes);
    issues.push(...overlapIssues.issues);
    score -= overlapIssues.penalty;
    recommendations.push(...overlapIssues.recommendations);
    
    // 3. Verificar alinhamento
    const alignmentIssues = this.validateAlignment(nodes);
    issues.push(...alignmentIssues.issues);
    score -= alignmentIssues.penalty;
    recommendations.push(...alignmentIssues.recommendations);
    
    // 4. Verificar distribuição espacial
    const distributionIssues = this.validateDistribution(nodes);
    issues.push(...distributionIssues.issues);
    score -= distributionIssues.penalty;
    recommendations.push(...distributionIssues.recommendations);
    
    // 5. Verificar coerência hierárquica
    const hierarchyIssues = this.validateHierarchy(nodes);
    issues.push(...hierarchyIssues.issues);
    score -= hierarchyIssues.penalty;
    
    const finalScore = Math.max(0, Math.min(100, score));
    
    return {
      isValid: issues.length === 0 && finalScore >= 70,
      issues,
      score: finalScore,
      recommendations: [...new Set(recommendations)] // Remove duplicatas
    };
  }
  
  /**
   * Valida posições dos nós
   */
  private static validatePositions(nodes: AINode[]): {
    issues: string[];
    penalty: number;
  } {
    const issues: string[] = [];
    let penalty = 0;
    
    nodes.forEach(node => {
      // Verificar posições negativas
      if (node.position.x < 0 || node.position.y < 0) {
        issues.push(`Nó ${node.id} tem posição negativa (${node.position.x}, ${node.position.y})`);
        penalty += 10;
      }
      
      // Verificar posições muito extremas
      if (node.position.x > 2000 || node.position.y > 2000) {
        issues.push(`Nó ${node.id} está muito distante (${node.position.x}, ${node.position.y})`);
        penalty += 5;
      }
      
      // Verificar se posição é um número válido
      if (isNaN(node.position.x) || isNaN(node.position.y)) {
        issues.push(`Nó ${node.id} tem posição inválida`);
        penalty += 15;
      }
    });
    
    return { issues, penalty };
  }
  
  /**
   * Valida sobreposições entre nós
   */
  private static validateOverlaps(nodes: AINode[]): {
    issues: string[];
    penalty: number;
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let penalty = 0;
    
    const { MINIMUM_DISTANCE } = AI_CONFIG.LAYOUT;
    const OVERLAP_THRESHOLD = MINIMUM_DISTANCE * 0.4; // 40% da distância mínima
    const CRITICAL_OVERLAP = MINIMUM_DISTANCE * 0.2; // 20% da distância mínima
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];
        
        const distance = this.calculateDistance(nodeA.position, nodeB.position);
        
        if (distance < CRITICAL_OVERLAP) {
          issues.push(`Nós ${nodeA.id} e ${nodeB.id} estão criticamente sobrepostos (${Math.round(distance)}px)`);
          penalty += 20;
          recommendations.push('Aplicar algoritmo de repulsão para separar nós sobrepostos');
        } else if (distance < OVERLAP_THRESHOLD) {
          issues.push(`Nós ${nodeA.id} e ${nodeB.id} estão muito próximos (${Math.round(distance)}px)`);
          penalty += 10;
          recommendations.push('Aumentar espaçamento entre nós próximos');
        }
      }
    }
    
    return { issues, penalty, recommendations };
  }
  
  /**
   * Valida alinhamento dos nós
   */
  private static validateAlignment(nodes: AINode[]): {
    issues: string[];
    penalty: number;
    recommendations: string[];
  } {
    const issues: string[] = [];
    const recommendations: string[] = [];
    let penalty = 0;
    
    const { VERTICAL_SPACING } = AI_CONFIG.LAYOUT;
    const ALIGNMENT_TOLERANCE = VERTICAL_SPACING * 0.075; // 7.5% do espaçamento vertical
    
    // Agrupar nós por níveis aproximados
    const levelGroups = this.groupNodesByLevel(nodes, VERTICAL_SPACING * 0.25);
    
    levelGroups.forEach((group, index) => {
      if (group.length > 1) {
        const yPositions = group.map(n => n.position.y);
        const maxY = Math.max(...yPositions);
        const minY = Math.min(...yPositions);
        const variance = maxY - minY;
        
        if (variance > ALIGNMENT_TOLERANCE) {
          issues.push(`Grupo de nível ${index} tem alinhamento inconsistente (variação: ${Math.round(variance)}px)`);
          penalty += 5;
          recommendations.push('Alinhar nós do mesmo nível horizontalmente');
        }
      }
    });
    
    return { issues, penalty, recommendations };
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
    const stats = this.calculateDistributionStats(nodes);
    
    // Verificar distribuição muito concentrada
    if (stats.totalArea < 50000) { // Área muito pequena
      issues.push('Nós estão muito concentrados em uma área pequena');
      penalty += 10;
      recommendations.push('Aumentar espaçamento geral entre nós');
    }
    
    // Verificar distribuição muito espalhada
    if (stats.totalArea > 1000000) { // Área muito grande
      issues.push('Nós estão muito espalhados');
      penalty += 5;
      recommendations.push('Compactar layout para melhor visualização');
    }
    
    // Verificar densidade irregular
    if (stats.densityVariance > 0.5) {
      issues.push('Distribuição de densidade irregular detectada');
      penalty += 5;
      recommendations.push('Redistribuir nós para densidade mais uniforme');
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
      issues.push('Nenhum nó de início encontrado');
      penalty += 15;
    } else if (startNodes.length > 1) {
      issues.push('Múltiplos nós de início encontrados');
      penalty += 10;
    }
    
    if (endNodes.length === 0) {
      issues.push('Nenhum nó de fim encontrado');
      penalty += 15;
    }
    
    // Verificar ordem hierárquica
    const nodesWithOrder = nodes.filter(n => n.metadata.order !== undefined);
    if (nodesWithOrder.length > 1) {
      const orderIssues = this.validateOrder(nodesWithOrder);
      issues.push(...orderIssues);
      penalty += orderIssues.length * 5;
    }
    
    return { issues, penalty };
  }
  
  /**
   * Valida ordem dos nós
   */
  private static validateOrder(nodes: AINode[]): string[] {
    const issues: string[] = [];
    
    // Verificar se ordem Y corresponde à ordem lógica
    const sortedByOrder = [...nodes].sort((a, b) => (a.metadata.order || 0) - (b.metadata.order || 0));
    const sortedByY = [...nodes].sort((a, b) => a.position.y - b.position.y);
    
    for (let i = 0; i < sortedByOrder.length; i++) {
      const orderNode = sortedByOrder[i];
      const yNode = sortedByY[i];
      
      if (orderNode.id !== yNode.id) {
        issues.push(`Ordem lógica não corresponde à posição visual para nó ${orderNode.id}`);
      }
    }
    
    return issues;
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
   * Calcula estatísticas de distribuição
   */
  private static calculateDistributionStats(nodes: AINode[]): {
    totalArea: number;
    densityVariance: number;
    avgDistance: number;
  } {
    const positions = nodes.map(n => n.position);
    
    // Calcular bounding box
    const minX = Math.min(...positions.map(p => p.x));
    const maxX = Math.max(...positions.map(p => p.x));
    const minY = Math.min(...positions.map(p => p.y));
    const maxY = Math.max(...positions.map(p => p.y));
    
    const totalArea = (maxX - minX) * (maxY - minY);
    
    // Calcular distância média entre nós
    let totalDistance = 0;
    let pairCount = 0;
    
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        totalDistance += this.calculateDistance(nodes[i].position, nodes[j].position);
        pairCount++;
      }
    }
    
    const avgDistance = pairCount > 0 ? totalDistance / pairCount : 0;
    
    // Calcular variância de densidade (simplificada)
    const expectedDensity = nodes.length / totalArea;
    const densityVariance = Math.abs(expectedDensity - (nodes.length / totalArea)) / expectedDensity;
    
    return {
      totalArea,
      densityVariance: isNaN(densityVariance) ? 0 : densityVariance,
      avgDistance
    };
  }
  
  /**
   * Calcula distância entre duas posições
   */
  private static calculateDistance(pos1: { x: number; y: number }, pos2: { x: number; y: number }): number {
    return Math.sqrt(
      Math.pow(pos1.x - pos2.x, 2) + Math.pow(pos1.y - pos2.y, 2)
    );
  }
}
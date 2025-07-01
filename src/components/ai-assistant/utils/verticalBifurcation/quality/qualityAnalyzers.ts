// ai-assistant/utils/verticalBifurcation/quality/qualityAnalyzers.ts
import type { FlowSchema, FlowGenerationResult } from '../../../services/types/flowTypes';
import type { VerticalBifurcationFix } from '../types/validationTypes';
import { ValidationHelpers } from '../helpers/validationHelpers';

/**
 * Classe responsável por análises de qualidade das correções aplicadas
 */
export class QualityAnalyzers {
  
  /**
   * Valida a qualidade das correções aplicadas
   * Retorna um score de qualidade e lista de problemas/melhorias identificados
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
    const remainingOverlaps = ValidationHelpers.detectOverlappingEdges(correctedFlowchart);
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
   * Analisa a consistência visual das bifurcações
   */
  static analyzeVisualConsistency(
    flowchart: FlowGenerationResult
  ): {
    isConsistent: boolean;
    inconsistencies: string[];
    recommendations: string[];
  } {
    const inconsistencies: string[] = [];
    const recommendations: string[] = [];

    const triangleNodes = ValidationHelpers.findTriangleNodes(flowchart);

    triangleNodes.forEach(triangleNode => {
      const outgoingEdges = ValidationHelpers.findOutgoingEdges(triangleNode.id, flowchart);

      if (outgoingEdges.length >= 2) {
        // Verificar cores das edges
        const colors = outgoingEdges.map(edge => edge.style?.stroke).filter(Boolean);
        const uniqueColors = new Set(colors);

        if (uniqueColors.size < outgoingEdges.length) {
          inconsistencies.push(`Decisão ${triangleNode.id} tem edges com cores iguais`);
          recommendations.push(`Aplicar cores distintas nas edges de ${triangleNode.id}`);
        }

        // Verificar labels das edges
        const labels = outgoingEdges.map(edge => edge.label).filter(Boolean);
        if (labels.length !== outgoingEdges.length) {
          inconsistencies.push(`Decisão ${triangleNode.id} tem edges sem labels`);
          recommendations.push(`Adicionar labels descritivos nas edges de ${triangleNode.id}`);
        }

        // Verificar animação das edges
        const animatedEdges = outgoingEdges.filter(edge => edge.animated);
        if (animatedEdges.length !== outgoingEdges.length) {
          inconsistencies.push(`Decisão ${triangleNode.id} tem edges com animação inconsistente`);
          recommendations.push(`Aplicar animação consistente em todas as edges de ${triangleNode.id}`);
        }
      }
    });

    return {
      isConsistent: inconsistencies.length === 0,
      inconsistencies,
      recommendations
    };
  }

  /**
   * Verifica a acessibilidade visual do fluxograma
   */
  static checkAccessibility(
    flowchart: FlowGenerationResult
  ): {
    isAccessible: boolean;
    warnings: string[];
    suggestions: string[];
  } {
    const warnings: string[] = [];
    const suggestions: string[] = [];

    // Verificar contraste de cores
    flowchart.edges.forEach(edge => {
      const color = edge.style?.stroke;
      if (color) {
        // Cores com baixo contraste em fundo branco
        const lowContrastColors = ['#ffff00', '#ffffff', '#f0f0f0'];
        if (lowContrastColors.some(lowColor => color.toLowerCase().includes(lowColor))) {
          warnings.push(`Edge ${edge.id} pode ter baixo contraste visual`);
          suggestions.push(`Usar cores com maior contraste para edge ${edge.id}`);
        }
      }
    });

    // Verificar tamanho de texto
    flowchart.nodes.forEach(node => {
      const fontSize = node.data?.fontSize;
      if (fontSize && fontSize < 12) {
        warnings.push(`Nó ${node.id} tem fonte muito pequena (${fontSize}px)`);
        suggestions.push(`Aumentar fonte do nó ${node.id} para pelo menos 12px`);
      }
    });

    // Verificar espaçamento entre elementos
    const minSpacing = 100;
    for (let i = 0; i < flowchart.nodes.length - 1; i++) {
      for (let j = i + 1; j < flowchart.nodes.length; j++) {
        const node1 = flowchart.nodes[i];
        const node2 = flowchart.nodes[j];
        
        const distance = Math.sqrt(
          Math.pow(node2.position.x - node1.position.x, 2) + 
          Math.pow(node2.position.y - node1.position.y, 2)
        );

        if (distance < minSpacing) {
          warnings.push(`Nós ${node1.id} e ${node2.id} estão muito próximos (${distance.toFixed(0)}px)`);
          suggestions.push(`Aumentar espaçamento entre ${node1.id} e ${node2.id}`);
        }
      }
    }

    return {
      isAccessible: warnings.length === 0,
      warnings,
      suggestions
    };
  }

  /**
   * Calcula métricas de performance da correção
   */
  static calculatePerformanceMetrics(
    fix: VerticalBifurcationFix
  ): {
    efficiency: number;
    accuracy: number;
    completeness: number;
    overallScore: number;
  } {
    // Eficiência: baseada na quantidade de correções necessárias
    const totalUpdates = fix.nodePositionUpdates.length + fix.edgeStyleUpdates.length;
    const efficiency = Math.max(0, 100 - (totalUpdates * 5)); // -5 pontos por correção

    // Precisão: baseada na quantidade de warnings
    const accuracy = Math.max(0, 100 - (fix.warnings.length * 10)); // -10 pontos por warning

    // Completude: baseada na presença de logs detalhados
    const hasDetailedLogs = fix.logs.length > 5;
    const hasPositionUpdates = fix.nodePositionUpdates.length > 0;
    const hasStyleUpdates = fix.edgeStyleUpdates.length > 0;
    
    let completeness = 0;
    if (hasDetailedLogs) completeness += 40;
    if (hasPositionUpdates) completeness += 30;
    if (hasStyleUpdates) completeness += 30;

    // Score geral: média ponderada
    const overallScore = (efficiency * 0.3 + accuracy * 0.4 + completeness * 0.3);

    return {
      efficiency,
      accuracy,
      completeness,
      overallScore
    };
  }
}
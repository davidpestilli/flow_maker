// ai-assistant/utils/horizontalBifurcation/mappers/horizontalSchemaMappers.ts
import type { FlowSchema } from '../../../services/types/flowTypes';

/**
 * Classe responsável pelo mapeamento e busca de decisões em schemas para fluxos horizontais
 * Facilita a correspondência entre nós do fluxograma e decisões do schema
 */
export class HorizontalSchemaMappers {
  
  /**
   * Mapeia as decisões do schema para facilitar a busca
   * Cria um mapa otimizado para lookup rápido de decisões e suas branches
   */
  static mapSchemaDecisions(schema: FlowSchema): Map<string, any> {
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
   * Usa múltiplas estratégias de busca para maior robustez
   */
  static findCorrespondingDecision(triangleNode: any, schema: FlowSchema, decisionMappings: Map<string, any>): any {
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
   * Extrai o texto da condição ou usa o label padrão
   */
  static getBranchLabel(decision: any, branchIndex: number, defaultLabel: string): string {
    if (decision.branches && decision.branches[branchIndex]) {
      return decision.branches[branchIndex].condition || defaultLabel;
    }
    return defaultLabel;
  }

  /**
   * Extrai todas as decisões do schema
   */
  static extractDecisions(schema: FlowSchema): any[] {
    return schema.steps.filter(step => step.type === 'decision');
  }

  /**
   * Mapeia targets de branches para suas respectivas decisões
   * Útil para rastreamento reverso de dependências
   */
  static mapBranchTargets(schema: FlowSchema): Map<string, string> {
    const targetToDecisionMap = new Map<string, string>();
    
    schema.steps.forEach(step => {
      if (step.type === 'decision' && step.branches) {
        step.branches.forEach(branch => {
          targetToDecisionMap.set(branch.nextStep, step.id);
        });
      }
    });
    
    return targetToDecisionMap;
  }

  /**
   * Verifica se um step é target de uma branch de decisão
   */
  static isTargetOfDecisionBranch(stepId: string, schema: FlowSchema): boolean {
    return schema.steps.some(step => 
      step.type === 'decision' && 
      step.branches && 
      step.branches.some(branch => branch.nextStep === stepId)
    );
  }

  /**
   * Encontra decisão por posição no schema
   */
  static findDecisionByPosition(position: number, schema: FlowSchema): any {
    return schema.steps.find(step => 
      step.type === 'decision' && step.position === position
    );
  }

  /**
   * Mapeia decisões por texto para busca fuzzy
   */
  static mapDecisionsByText(schema: FlowSchema): Map<string, any> {
    const textMap = new Map();
    
    schema.steps.forEach(step => {
      if (step.type === 'decision' && step.text) {
        // Normalizar texto para busca
        const normalizedText = step.text.toLowerCase().trim();
        textMap.set(normalizedText, step);
        
        // Também mapear palavras-chave principais
        const keywords = normalizedText.split(/\s+/).filter(word => word.length > 3);
        keywords.forEach(keyword => {
          if (!textMap.has(keyword)) {
            textMap.set(keyword, step);
          }
        });
      }
    });
    
    return textMap;
  }

  /**
   * Analisa a complexidade das decisões no schema
   */
  static analyzeDecisionComplexity(schema: FlowSchema): {
    totalDecisions: number;
    avgBranchesPerDecision: number;
    maxBranches: number;
    decisionsWithMultipleBranches: number;
  } {
    const decisions = this.extractDecisions(schema);
    
    if (decisions.length === 0) {
      return {
        totalDecisions: 0,
        avgBranchesPerDecision: 0,
        maxBranches: 0,
        decisionsWithMultipleBranches: 0
      };
    }
    
    const branchCounts = decisions.map(decision => 
      decision.branches ? decision.branches.length : 0
    );
    
    const totalBranches = branchCounts.reduce((sum, count) => sum + count, 0);
    const maxBranches = Math.max(...branchCounts);
    const decisionsWithMultipleBranches = branchCounts.filter(count => count > 1).length;
    
    return {
      totalDecisions: decisions.length,
      avgBranchesPerDecision: totalBranches / decisions.length,
      maxBranches,
      decisionsWithMultipleBranches
    };
  }

  /**
   * Valida a consistência das decisões no schema
   */
  static validateDecisionConsistency(schema: FlowSchema): {
    isValid: boolean;
    issues: string[];
    warnings: string[];
  } {
    const issues: string[] = [];
    const warnings: string[] = [];
    
    const decisions = this.extractDecisions(schema);
    
    decisions.forEach(decision => {
      // Verificar se tem branches
      if (!decision.branches || decision.branches.length === 0) {
        issues.push(`Decisão ${decision.id} não tem branches definidas`);
        return;
      }
      
      // Verificar se tem pelo menos 2 branches
      if (decision.branches.length < 2) {
        warnings.push(`Decisão ${decision.id} tem apenas ${decision.branches.length} branch(es)`);
      }
      
      // Verificar se todas as branches têm nextStep
      decision.branches.forEach((branch: any, index: number) => {
        if (!branch.nextStep) {
          issues.push(`Branch ${index} da decisão ${decision.id} não tem nextStep definido`);
        }
        
        // Verificar se o nextStep existe no schema
        const targetExists = schema.steps.some(step => step.id === branch.nextStep);
        if (!targetExists) {
          issues.push(`Branch ${index} da decisão ${decision.id} referencia step inexistente: ${branch.nextStep}`);
        }
        
        // Verificar se a branch tem condição definida
        if (!branch.condition) {
          warnings.push(`Branch ${index} da decisão ${decision.id} não tem condição definida`);
        }
      });
    });
    
    return {
      isValid: issues.length === 0,
      issues,
      warnings
    };
  }
}
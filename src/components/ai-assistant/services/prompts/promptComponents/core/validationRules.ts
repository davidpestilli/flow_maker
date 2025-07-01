// ai-assistant/prompts/promptComponents/core/validationRules.ts
import type { ValidationRule } from '../types/promptTypes';

/**
 * Regras de validação para geração de prompts
 * Centraliza todas as regras críticas de conectividade e estrutura
 */
export class ValidationRules {
  
  /**
   * Regras críticas de conectividade para schemas
   */
  static readonly CONNECTIVITY_RULES: ValidationRule[] = [
    {
      id: 'CONN_001',
      description: 'Todos os nós devem estar conectados ao fluxo principal',
      rule: 'TODOS os nós devem estar conectados ao fluxo principal',
      severity: 'error'
    },
    {
      id: 'CONN_002', 
      description: 'Todo step deve ter nextStep ou branches',
      rule: 'TODO step (exceto \'end\') DEVE ter nextStep OU branches definidas',
      severity: 'error'
    },
    {
      id: 'CONN_003',
      description: 'Decisões devem ter exatamente 2 branches',
      rule: 'Para decisões (type: "decision"), SEMPRE forneça exatamente 2 branches',
      severity: 'error'
    },
    {
      id: 'CONN_004',
      description: 'NextStep referenciados devem existir',
      rule: 'TODOS os nextStep referenciados DEVEM existir na lista de steps',
      severity: 'error'
    },
    {
      id: 'CONN_005',
      description: 'Não deixar nós isolados',
      rule: 'NUNCA deixe nós isolados sem conexões',
      severity: 'error'
    },
    {
      id: 'CONN_006',
      description: 'Primeiro step deve ser start',
      rule: 'O primeiro step DEVE ser type: "start"',
      severity: 'error'
    },
    {
      id: 'CONN_007',
      description: 'Deve haver pelo menos um end',
      rule: 'DEVE haver pelo menos um step com type: "end"',
      severity: 'error'
    }
  ];

  /**
   * Regras específicas para fluxos verticais
   */
  static readonly VERTICAL_RULES: ValidationRule[] = [
    {
      id: 'VERT_001',
      description: 'Bifurcações detectadas automaticamente',
      rule: 'Em fluxos verticais, bifurcações serão automaticamente detectadas e corrigidas',
      severity: 'info'
    },
    {
      id: 'VERT_002',
      description: 'Offsets horizontais aplicados',
      rule: 'O sistema aplicará offsets horizontais nos nós alvo das branches',
      severity: 'info'
    },
    {
      id: 'VERT_003',
      description: 'Primeira branch para esquerda',
      rule: 'Primeira branch (geralmente "Sim/Positivo"): offset para esquerda (-300px)',
      severity: 'info'
    },
    {
      id: 'VERT_004',
      description: 'Segunda branch para direita',
      rule: 'Segunda branch (geralmente "Não/Negativo"): offset para direita (+300px)',
      severity: 'info'
    }
  ];

  /**
   * Regras especiais para decisões
   */
  static readonly DECISION_RULES: ValidationRule[] = [
    {
      id: 'DEC_001',
      description: 'Conexões animadas para decisões',
      rule: 'TODAS as conexões que saem de decisões (bifurcações) devem ter "animated": true',
      severity: 'warning'
    },
    {
      id: 'DEC_002',
      description: 'Encerramento prematuro em vermelho',
      rule: 'Para ações que encerram prematuramente o fluxo: shape "ellipse", backgroundColor "#ef4444", textColor "#ffffff", isBold true, type "end"',
      severity: 'warning'
    }
  ];

  /**
   * Regras de validação obrigatória antes de responder
   */
  static readonly VALIDATION_CHECKLIST: ValidationRule[] = [
    {
      id: 'VAL_001',
      description: 'Verificar nextStep existentes',
      rule: 'Verificar se TODOS os nextStep existem na lista de steps',
      severity: 'error'
    },
    {
      id: 'VAL_002',
      description: 'Verificar branches válidas',
      rule: 'Verificar se TODAS as branches apontam para steps existentes',
      severity: 'error'
    },
    {
      id: 'VAL_003',
      description: 'Verificar start e end',
      rule: 'Verificar se existe pelo menos um "start" e um "end"',
      severity: 'error'
    },
    {
      id: 'VAL_004',
      description: 'Verificar steps órfãos',
      rule: 'Verificar se não há steps órfãos (não referenciados)',
      severity: 'error'
    },
    {
      id: 'VAL_005',
      description: 'Verificar branches de decisões',
      rule: 'Verificar se decisões têm exatamente 2 branches',
      severity: 'error'
    }
  ];

  /**
   * Regras críticas para bifurcações simétricas
   */
  static readonly BIFURCATION_RULES: ValidationRule[] = [
    {
      id: 'BIF_001',
      description: 'Tipo smoothstep obrigatório',
      rule: 'TODAS as edges que saem de decisões DEVEM usar "type": "smoothstep"',
      severity: 'error'
    },
    {
      id: 'BIF_002',
      description: 'Animação obrigatória',
      rule: 'TODAS as edges que saem de decisões DEVEM ter "animated": true',
      severity: 'error'
    },
    {
      id: 'BIF_003',
      description: 'Configurações idênticas exceto diferenças específicas',
      rule: 'TODAS as edges que saem de decisões DEVEM ter configurações idênticas, exceto: "label", "style.stroke", "target"',
      severity: 'error'
    },
    {
      id: 'BIF_004',
      description: 'Proibir tipo straight',
      rule: 'NUNCA use "type": "straight" ou outros tipos em bifurcações',
      severity: 'error'
    }
  ];

  /**
   * Gera texto formatado das regras por categoria
   */
  static formatRulesSection(rules: ValidationRule[], title: string): string {
    let section = `🚨 ${title}:\n`;
    rules.forEach((rule, index) => {
      section += `${index + 1}. ${rule.rule}\n`;
    });
    return section;
  }

  /**
   * Gera seção completa de validação obrigatória
   */
  static generateValidationSection(): string {
    return `
🔍 VALIDAÇÃO OBRIGATÓRIA ANTES DE RESPONDER:
${this.VALIDATION_CHECKLIST.map((rule, index) => 
  `${index + 1}. ${rule.rule}`
).join('\n')}

Crie um fluxograma detalhado e profissional baseado no contexto jurídico brasileiro. 

**CRITÍCO**: 
1. Todas as conexões que saem de decisões devem ter "animated": true E "label" com a resposta (ex: "Sim", "Não", "Aprovado", "Rejeitado"). Use cores: verde para positivo, vermelho para negativo.
2. GARANTIR CONECTIVIDADE TOTAL: Todo step deve ser alcançável a partir do início e ter pelo menos uma saída (exceto ends).
3. Para decisões, SEMPRE forneça exatamente 2 branches válidas.
4. Verificar que todos os nextStep referenciados existem na lista de steps.
5. NUNCA criar steps que não sejam referenciados por nenhum nextStep ou branch (exceto o step inicial).
6. Para fluxos VERTICAIS, o sistema de correção detectará automaticamente bifurcações e aplicará separação lateral.`.trim();
  }

  /**
   * Obtém todas as regras por severidade
   */
  static getRulesBySeverity(severity: 'error' | 'warning' | 'info'): ValidationRule[] {
    const allRules = [
      ...this.CONNECTIVITY_RULES,
      ...this.VERTICAL_RULES,
      ...this.DECISION_RULES,
      ...this.VALIDATION_CHECKLIST,
      ...this.BIFURCATION_RULES
    ];
    
    return allRules.filter(rule => rule.severity === severity);
  }
}
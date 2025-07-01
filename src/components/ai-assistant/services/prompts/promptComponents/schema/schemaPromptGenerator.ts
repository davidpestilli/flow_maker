// ai-assistant/prompts/promptComponents/schema/schemaPromptGenerator.ts
import type { PromptDirection, PromptGenerationOptions, SchemaPromptConfig } from '../types/promptTypes';
import { BasePromptConfig } from '../core/basePromptConfig';
import { SchemaValidationConfig } from './schemaValidationConfig';

/**
 * Classe responsável pela geração de prompts para schemas
 * Mantém a funcionalidade original e adiciona novas capacidades
 */
export class SchemaPromptGenerator {
  
  /**
   * ✅ MÉTODO ORIGINAL MANTIDO
   * Gera prompt para criação de schema estruturado
   */
  static generateSchemaPrompt(direction: PromptDirection = 'horizontal'): string {
    return SchemaValidationConfig.generateSchemaValidationPrompt(direction);
  }

  /**
   * 🆕 Gera prompt de schema com opções customizadas
   */
  static generateSchemaPromptWithOptions(
    direction: PromptDirection = 'horizontal',
    options: Partial<PromptGenerationOptions> = {}
  ): string {
    const config = BasePromptConfig.getSchemaConfig(direction);
    const basePrompt = SchemaValidationConfig.generateSchemaValidationPrompt(direction);
    
    let customPrompt = basePrompt;
    
    // Aplicar customizações baseadas nas opções
    if (options.complexity) {
      customPrompt += this.generateComplexitySection(options.complexity);
    }
    
    if (options.domain) {
      customPrompt += this.generateDomainSection(options.domain);
    }
    
    if (options.customRules && options.customRules.length > 0) {
      customPrompt += this.generateCustomRulesSection(options.customRules);
    }
    
    return customPrompt;
  }

  /**
   * 🆕 Valida configurações de prompt antes da geração
   */
  static validatePromptConfig(config: SchemaPromptConfig): {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  } {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    // Validar direção
    if (!['horizontal', 'vertical'].includes(config.direction)) {
      errors.push(`Direção inválida: ${config.direction}`);
    }
    
    // Validar limites de steps
    if (config.minSteps < 3) {
      warnings.push('Mínimo de steps muito baixo, recomendado pelo menos 3');
    }
    
    if (config.maxSteps > 20) {
      warnings.push('Máximo de steps muito alto, pode gerar complexidade excessiva');
    }
    
    if (config.minSteps >= config.maxSteps) {
      errors.push('Mínimo de steps deve ser menor que máximo');
    }
    
    // Validar tipos obrigatórios
    const requiredTypes = ['start', 'end'];
    const missingTypes = requiredTypes.filter(type => !config.requiredTypes.includes(type));
    
    if (missingTypes.length > 0) {
      errors.push(`Tipos obrigatórios ausentes: ${missingTypes.join(', ')}`);
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * 🆕 Gera prompt otimizado para tipos específicos de fluxograma
   */
  static generateOptimizedPrompt(
    direction: PromptDirection,
    flowType: 'legal' | 'business' | 'technical'
  ): string {
    const basePrompt = this.generateSchemaPrompt(direction);
    
    switch (flowType) {
      case 'legal':
        return basePrompt + this.generateLegalOptimizations();
      case 'business':
        return basePrompt + this.generateBusinessOptimizations();
      case 'technical':
        return basePrompt + this.generateTechnicalOptimizations();
      default:
        return basePrompt;
    }
  }

  /**
   * Gera seção de complexidade customizada
   */
  private static generateComplexitySection(complexity: 'simple' | 'medium' | 'complex'): string {
    const complexityRules = {
      simple: '\n\n🎯 CONFIGURAÇÃO SIMPLIFICADA:\n- Foque em 5-8 etapas principais\n- Máximo 1-2 decisões\n- Priorize clareza sobre detalhamento',
      medium: '\n\n🎯 CONFIGURAÇÃO MÉDIA:\n- Inclua 8-12 etapas\n- 2-3 decisões com bifurcações\n- Balance detalhamento e simplicidade',
      complex: '\n\n🎯 CONFIGURAÇÃO COMPLEXA:\n- Desenvolva 12-20 etapas\n- Múltiplas decisões e subprocessos\n- Máximo detalhamento e caminhos alternativos'
    };
    
    return complexityRules[complexity];
  }

  /**
   * Gera seção de domínio específico
   */
  private static generateDomainSection(domain: 'legal' | 'business' | 'technical'): string {
    const domainRules = {
      legal: '\n\n⚖️ CONTEXTO JURÍDICO:\n- Use terminologia jurídica precisa\n- Inclua prazos e formalidades legais\n- Considere recursos e instâncias',
      business: '\n\n💼 CONTEXTO EMPRESARIAL:\n- Foque em eficiência e ROI\n- Inclua aprovações e stakeholders\n- Considere métricas de performance',
      technical: '\n\n🔧 CONTEXTO TÉCNICO:\n- Use terminologia técnica apropriada\n- Inclua validações e testes\n- Considere falhas e rollbacks'
    };
    
    return domainRules[domain];
  }

  /**
   * Gera seção de regras customizadas
   */
  private static generateCustomRulesSection(customRules: string[]): string {
    let section = '\n\n🎯 REGRAS CUSTOMIZADAS:\n';
    customRules.forEach((rule, index) => {
      section += `${index + 1}. ${rule}\n`;
    });
    return section;
  }

  /**
   * Otimizações específicas para contexto legal
   */
  private static generateLegalOptimizations(): string {
    return `

🏛️ OTIMIZAÇÕES JURÍDICAS ESPECÍFICAS:
- Inclua sempre prazos processuais e preclusões
- Considere recursos cabíveis em cada fase
- Detalhe competências e jurisdições
- Inclua citações, intimações e notificações
- Preveja caminhos para nulidades e vícios
- Considere medidas cautelares e liminares
- Inclua possibilidades de acordo e conciliação
- Detalhe produção de provas e perícias
- Considere execução e cumprimento de sentença`;
  }

  /**
   * Otimizações específicas para contexto empresarial
   */
  private static generateBusinessOptimizations(): string {
    return `

💼 OTIMIZAÇÕES EMPRESARIAIS ESPECÍFICAS:
- Inclua aprovações gerenciais em etapas críticas
- Considere análise de custos e benefícios
- Detalhe KPIs e métricas de sucesso
- Inclua validações de compliance
- Considere impactos em stakeholders
- Detalhe processos de escalação
- Inclua pontos de controle de qualidade
- Considere integração com sistemas existentes
- Preveja rollback e planos de contingência`;
  }

  /**
   * Otimizações específicas para contexto técnico
   */
  private static generateTechnicalOptimizations(): string {
    return `

🔧 OTIMIZAÇÕES TÉCNICAS ESPECÍFICAS:
- Inclua validações de entrada e saída
- Considere tratamento de erros e exceções
- Detalhe logging e monitoramento
- Inclua testes unitários e integração
- Considere performance e escalabilidade
- Detalhe configurações e dependências
- Inclua processos de deploy e rollback
- Considere segurança e autenticação
- Preveja manutenção e atualizações`;
  }
}
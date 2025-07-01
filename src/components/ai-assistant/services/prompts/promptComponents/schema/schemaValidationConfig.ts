// ai-assistant/prompts/promptComponents/schema/schemaValidationConfig.ts
import type { PromptDirection } from '../types/promptTypes';
import { BasePromptConfig } from '../core/basePromptConfig';
import { ValidationRules } from '../core/validationRules';

/**
 * Configurações específicas para validação de schemas
 * Responsável por gerar seções de validação e estrutura JSON
 */
export class SchemaValidationConfig {
  
  /**
   * Gera seção de formas disponíveis
   */
  static generateShapesSection(): string {
    let section = 'FORMAS DISPONÍVEIS:\n';
    Object.entries(BasePromptConfig.AVAILABLE_SHAPES).forEach(([shape, description]) => {
      section += `- ${shape}: ${description}\n`;
    });
    return section;
  }

  /**
   * Gera seção de tipos de etapas
   */
  static generateStepTypesSection(): string {
    let section = 'TIPOS DE ETAPAS:\n';
    Object.entries(BasePromptConfig.STEP_TYPES).forEach(([type, description]) => {
      section += `- ${type}: ${description}\n`;
    });
    return section;
  }

  /**
   * Gera seção de direção específica
   */
  static generateDirectionSection(direction: PromptDirection): string {
    return `DIREÇÃO SOLICITADA: ${direction.toUpperCase()}
- horizontal: Processos lineares, sequenciais
- vertical: Processos hierárquicos, com muitas etapas`;
  }

  /**
   * Gera seção de regras especiais para fluxos verticais
   */
  static generateVerticalRulesSection(): string {
    return ValidationRules.formatRulesSection(
      ValidationRules.VERTICAL_RULES, 
      'REGRAS ESPECIAIS PARA FLUXOS VERTICAIS'
    );
  }

  /**
   * Gera seção de regras especiais gerais
   */
  static generateSpecialRulesSection(): string {
    const decisionRulesText = ValidationRules.DECISION_RULES
      .map(rule => `- ${rule.rule}`)
      .join('\n');
      
    return `REGRAS ESPECIAIS:
${decisionRulesText}
- ${BasePromptConfig.COMMON_INSTRUCTIONS.detailedRequirement}
- ${BasePromptConfig.COMMON_INSTRUCTIONS.complexityRequirement}
- Inclua múltiplas decisões, subprocessos e caminhos alternativos quando apropriado`;
  }

  /**
   * Gera estrutura JSON obrigatória de exemplo
   */
  static generateJsonStructureExample(direction: PromptDirection): string {
    return `ESTRUTURA JSON OBRIGATÓRIA:
{
  "title": "Nome descritivo do processo",
  "description": "Breve descrição do fluxograma",
  "direction": "${direction}",
  "steps": [
    {
      "id": "step_1",
      "type": "start",
      "shape": "ellipse",
      "text": "Início",
      "position": 1,
      "nextStep": "step_2"
    },
    {
      "id": "step_2", 
      "type": "process",
      "shape": "square",
      "text": "Primeira ação do processo",
      "position": 2,
      "nextStep": "step_3"
    },
    {
      "id": "step_3",
      "type": "decision", 
      "shape": "triangle",
      "text": "Condição ou pergunta?",
      "position": 3,
      "branches": [
        {
          "condition": "Sim/Positivo",
          "nextStep": "step_4a",
          "animated": true
        },
        {
          "condition": "Não/Negativo",
          "nextStep": "step_4b", 
          "animated": true
        }
      ]
    },
    {
      "id": "step_4a",
      "type": "process",
      "shape": "square", 
      "text": "Ação para condição positiva",
      "position": 4,
      "nextStep": "step_5"
    },
    {
      "id": "step_4b",
      "type": "end",
      "shape": "ellipse",
      "text": "Arquivar caso (encerramento prematuro)",
      "position": 4
    },
    {
      "id": "step_5",
      "type": "end",
      "shape": "ellipse",
      "text": "Fim",
      "position": 5
    }
  ]
}`;
  }

  /**
   * Gera prompt completo de validação para schema
   */
  static generateSchemaValidationPrompt(direction: PromptDirection): string {
    return `${BasePromptConfig.COMMON_INSTRUCTIONS.legalContext} Sua tarefa é analisar um prompt e criar um esquema estruturado de fluxograma.

${BasePromptConfig.COMMON_INSTRUCTIONS.jsonOnly}

${this.generateShapesSection()}

${this.generateStepTypesSection()}

${this.generateDirectionSection(direction)}

${ValidationRules.formatRulesSection(ValidationRules.CONNECTIVITY_RULES, 'REGRAS CRÍTICAS DE CONECTIVIDADE')}

${direction === 'vertical' ? this.generateVerticalRulesSection() : ''}

${this.generateSpecialRulesSection()}

${this.generateJsonStructureExample(direction)}

${ValidationRules.generateValidationSection()}`;
  }
}
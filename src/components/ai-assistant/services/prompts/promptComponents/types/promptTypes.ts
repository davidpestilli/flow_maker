// ai-assistant/prompts/promptComponents/types/promptTypes.ts

/**
 * Tipos básicos para configuração de prompts
 */
export type PromptDirection = 'horizontal' | 'vertical';

export interface PromptGenerationOptions {
  direction: PromptDirection;
  complexity?: 'simple' | 'medium' | 'complex';
  domain?: 'legal' | 'business' | 'technical';
  includeValidation?: boolean;
  customRules?: string[];
}

export interface SchemaPromptConfig {
  direction: PromptDirection;
  requireConnectivity: boolean;
  minSteps: number;
  maxSteps: number;
  requiredTypes: string[];
  validationLevel: 'strict' | 'moderate' | 'flexible';
}

export interface FlowchartPromptConfig {
  direction: PromptDirection;
  basePosition: { x: number; y: number };
  spacing: { horizontal: number; vertical: number };
  offsetAmount: number;
  handles: {
    horizontal: { source: string; target: string };
    vertical: { source: string; target: string };
  };
  colors: {
    start: string;
    end: string;
    process: string;
    decision: string;
    positive: string;
    negative: string;
  };
}

export interface ValidationRule {
  id: string;
  description: string;
  rule: string;
  severity: 'error' | 'warning' | 'info';
}

export interface PromptSection {
  title: string;
  content: string;
  order: number;
  required: boolean;
}
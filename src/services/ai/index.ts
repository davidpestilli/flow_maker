// services/ai/index.ts - Ponto de entrada dos módulos de IA

// Serviço principal (orquestrador) - importa do nível superior
export { AIFlowchartService, generateAIFlowchart } from '../aiService';

// Componentes individuais
export { APIClient } from './apiClient';
export { FlowAnalyzer } from './flowAnalyzer';
export { LayoutEngine } from './layoutEngine';
export { TemplateGenerator } from './templateGenerator';
export { FlowConverter } from './flowConverter';

// Tipos e interfaces
export type {
  GenerationOptions,
  AIFlowchartResponse,
  AINode,
  AIEdge,
  ReactFlowResult,
  ConnectionAnalysis,
  FlowLayoutResult
} from './types';

export { AI_CONFIG, NODE_CATEGORIES, COLOR_SCHEMES } from './types';

// Re-exportar função utilitária principal para compatibilidade
export { generateAIFlowchart as default } from '../aiService';
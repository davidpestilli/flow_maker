// services/ai/types.ts - Tipos e Interfaces centralizadas (ATUALIZADO)

import type { Node, Edge } from 'reactflow';

export interface GenerationOptions {
  includeDecisions: boolean;
  detectLoops: boolean;
  useThematicColors: boolean;
  addIcons: boolean;
  complexity: 'simple' | 'medium' | 'complex';
  style: 'professional' | 'creative' | 'minimal';
  direction?: 'vertical' | 'horizontal'; // ✅ NOVO: Direção do fluxograma (opcional, padrão: vertical)
}

export interface AIFlowchartResponse {
  title: string;
  description: string;
  nodes: AINode[];
  edges: AIEdge[];
}

export interface AINode {
  id: string;
  type: 'square' | 'circle' | 'ellipse' | 'triangle';
  label: string;
  position: { x: number; y: number };
  style: {
    backgroundColor: string;
    textColor: string;
    icon: string;
    fontSize: number;
  };
  metadata: {
    category: 'start' | 'process' | 'decision' | 'end' | 'data';
    isInteractive: boolean;
    order?: number;
    level?: number;
    flowType?: 'sequential' | 'parallel' | 'conditional';
  };
}

export interface AIEdge {
  from: string;
  to: string;
  label: string;
  style: {
    animated: boolean;
    color: string;
  };
}

// ✅ ATUALIZADO: ReactFlowResult agora inclui metadata opcional
export interface ReactFlowResult {
  nodes: Node[];
  edges: Edge[];
  title: string;
  metadata?: {
    layoutType?: string;
    processed?: boolean;
    aiQualityScore?: number;
    layoutMetrics?: any;
    generationStats?: any;
    prompt?: string;
    options?: GenerationOptions;
    processingTime?: 'fast' | 'full' | 'emergency';
    generationMode?: 'ai_direct' | 'ai_optimized' | 'local_fallback' | 'emergency';
        nodeTypes?: Record<string, number>;
    complexity?: 'simple' | 'medium' | 'complex';
  };
}

export interface ConnectionAnalysis {
  incoming: number;
  outgoing: number;
  centrality: number;
}

export interface FlowLayoutResult {
  nodes: AINode[];
  layoutType: 'linear' | 'branched' | 'complex';
  metrics: {
    totalNodes: number;
    totalEdges: number;
    branchingFactor: number;
    maxLevel: number;
  };
}

// ✅ NOVO: Interface para validação de qualidade de layout
export interface LayoutQualityAssessment {
  score: number; // 0-100
  issues: string[];
  recommendations?: string[];
  isOptimal: boolean;
}

// ✅ NOVO: Interface para configuração de otimização
export interface OptimizationConfig {
  skipPostProcessing: boolean;
  qualityThreshold: number;
  maxRetries: number;
  useIntelligentFallback: boolean;
}

// Constantes para configuração
export const AI_CONFIG = {
  API_URL: 'https://api.deepseek.com/v1/chat/completions',
  MODEL: 'deepseek-chat',
  DEFAULT_TEMPERATURE: 0.3,
  DEFAULT_MAX_TOKENS: 3000,
  TIMEOUT_MS: 8000,
  LAYOUT: {
    VERTICAL_SPACING: 200,
    HORIZONTAL_SPACING: 300,
    BASE_X: 400,
    BASE_Y: 100,
    MINIMUM_DISTANCE: 150,
    // ✅ NOVO: Configurações de otimização
    OPTIMAL_SPACING: 250,
    RECOMMENDED_SPACING: 300,
    QUALITY_THRESHOLD: 85
  }
} as const;

export const NODE_CATEGORIES = {
  start: { priority: 0, spacing: 0.9 },
  process: { priority: 1, spacing: 1.0 },
  decision: { priority: 2, spacing: 1.2 },
  data: { priority: 3, spacing: 1.0 },
  end: { priority: 4, spacing: 0.9 }
} as const;

export const COLOR_SCHEMES = {
  professional: {
    start: '#10b981',
    process: '#3b82f6',
    decision: '#f59e0b',
    end: '#10b981',
    data: '#8b5cf6'
  },
  creative: {
    start: '#ec4899',
    process: '#8b5cf6',
    decision: '#ef4444',
    end: '#10b981',
    data: '#06b6d4'
  },
  minimal: {
    start: '#6b7280',
    process: '#6b7280',
    decision: '#6b7280',
    end: '#6b7280',
    data: '#6b7280'
  }
} as const;

// ✅ NOVO: Configurações específicas para otimização de performance
export const OPTIMIZATION_CONFIG = {
  QUALITY_THRESHOLDS: {
    EXCELLENT: 90,
    GOOD: 85,
    ACCEPTABLE: 70,
    NEEDS_IMPROVEMENT: 50
  },
  PROCESSING_MODES: {
    AI_DIRECT: 'ai_direct',
    AI_OPTIMIZED: 'ai_optimized', 
    FULL_PROCESSING: 'full_processing',
    FALLBACK: 'fallback',
    EMERGENCY: 'emergency'
  },
  TIMING: {
    FAST_GENERATION: 'fast',
    FULL_GENERATION: 'full',
    EMERGENCY_GENERATION: 'emergency'
  }
} as const;
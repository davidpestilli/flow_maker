import type { Node, Edge } from 'reactflow';

export interface ReactFlowResult {
  title: string;
  description?: string;
  nodes: Node[];
  edges: Edge[];
  // Add metadata property
  metadata?: {
    layoutType?: string;
    processed?: boolean;
    generationMode?: string;
    prompt?: string;
    options?: any;
    generatedAt?: string;
    model?: string;
    version?: string;
    processingTime?: number;
    [key: string]: any;
  };
}

export interface GenerationOptions {
  addIcons?: boolean;
  addColors?: boolean;
  includeDetails?: boolean;
  flowType?: 'sequential' | 'branched' | 'parallel';
  complexity?: 'simple' | 'medium' | 'complex';
  [key: string]: any;
}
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

export interface TextBoxNodeData {
  label: 'textBox' | 'textBoxDotted';
  text?: string;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  textColor?: string;
  fontSize?: number;
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right';
  padding?: number;
  showDottedBorder?: boolean;
  _isInteractiveMode?: boolean;
  _isExportMode?: boolean;
  _isClickable?: boolean;
}
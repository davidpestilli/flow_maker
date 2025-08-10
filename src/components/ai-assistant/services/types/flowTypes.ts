interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface FlowSchema {
  title: string;
  description: string;
  direction: 'horizontal' | 'vertical';
  steps: Array<{
    id: string;
    type: 'start' | 'process' | 'decision' | 'end' | 'subprocess';
    shape: 'ellipse' | 'square' | 'triangle' | 'circle' | 'diamond' | 'parallelogram';
    text: string;
    position: number;
    branches?: Array<{
      condition: string;
      nextStep: string;
      animated?: boolean;
    }>;
    nextStep?: string;
  }>;
}

interface FlowGenerationResult {
  nodes: Array<{
    id: string;
    type: string;
    position: { x: number; y: number };
    data: any;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    sourceHandle?: string;
    targetHandle?: string;
    type: string;
    animated: boolean;
    style?: any;
    markerEnd?: any;
  }>;
}

export type { OpenAIResponse, FlowSchema, FlowGenerationResult };
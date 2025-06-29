// ai-assistant/types/aiAssistantTypes.ts
import type { Node, Edge } from 'reactflow';

export interface AIAssistantWindowComponentProps {
  onCreateFlowchart: (nodes: Node[], edges: Edge[]) => void;
}

export interface TemplateState {
  activeTemplateType: 'civil' | 'criminal';
  expandedCategories: string[];
  showTemplates: boolean;
  setActiveTemplateType: (type: 'civil' | 'criminal') => void;
  setExpandedCategories: React.Dispatch<React.SetStateAction<string[]>>;
  setShowTemplates: (show: boolean) => void;
  handleToggleCategory: (categoryKey: string) => void;
}

export interface Schema {
  title: string;
  direction: string;
}
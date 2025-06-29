// Importações necessárias
import React from 'react';
import type { Node, Edge } from 'reactflow';

// Importações dos módulos refatorados
import { AIAssistantWindowComponent } from './ai-assistant/AIAssistantWindowComponent';

interface AIAssistantWindowProps {
  onCreateFlowchart: (nodes: Node[], edges: Edge[]) => void;
}

const AIAssistantWindow: React.FC<AIAssistantWindowProps> = ({ onCreateFlowchart }) => {
  return <AIAssistantWindowComponent onCreateFlowchart={onCreateFlowchart} />;
};

export default AIAssistantWindow;
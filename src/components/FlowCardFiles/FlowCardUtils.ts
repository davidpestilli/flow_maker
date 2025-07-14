// PainelResumo/FlowCardUtils.ts - Funções utilitárias do FlowCard
import type { Node } from "reactflow";

export const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

export const getFlowIcon = (nodes: Node[]) => {
  if (nodes.length === 0) return "📄";
  
  const nodeTypes = nodes.map(node => node.data.label);
  if (nodeTypes.includes("circle")) return "🔵";
  if (nodeTypes.includes("triangle")) return "🔺";
  if (nodeTypes.includes("rectangle")) return "📋";
  return "🔷";
};
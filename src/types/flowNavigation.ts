import type { Edge, Node } from 'reactflow';

export interface FlowNavEntry {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
}

export function toFlowNavEntry(flow: {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
}): FlowNavEntry {
  return {
    id: flow.id,
    title: flow.title,
    nodes: flow.nodes,
    edges: flow.edges,
  };
}

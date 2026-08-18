import type { Node } from 'reactflow';

/** Tamanho padrão das formas (CustomNode e caixas de texto). */
export const STANDARD_NODE_SIZE = 156;

function parseDimension(value: unknown, fallback: number): number {
  if (typeof value === 'number' && value > 0) return value;
  if (typeof value === 'string' && value !== 'auto') {
    const parsed = parseInt(value, 10);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return fallback;
}

/** Resolve largura/altura reais do nó para roteamento de conexões. */
export function getNodeDimensions(node: Node | null | undefined): { width: number; height: number } {
  if (!node) {
    return { width: STANDARD_NODE_SIZE, height: STANDARD_NODE_SIZE };
  }

  const data = node.data as Record<string, unknown> | undefined;

  return {
    width: parseDimension(node.width ?? data?.width ?? data?.nodeWidth, STANDARD_NODE_SIZE),
    height: parseDimension(node.height ?? data?.height ?? data?.nodeHeight, STANDARD_NODE_SIZE),
  };
}

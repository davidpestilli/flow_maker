import type { Node } from 'reactflow';
import { ContainerUtils } from '../types/containers';

/** Tamanho padrão das formas (CustomNode, caixas de texto e quadro lógico de containers). */
export const STANDARD_NODE_SIZE = 156;

export interface NodeConnectionFrame {
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
}

function parseDimension(value: unknown, fallback: number): number {
  if (typeof value === 'number' && value > 0) return value;
  if (typeof value === 'string' && value !== 'auto') {
    const parsed = parseInt(value, 10);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
  }
  return fallback;
}

/** offsetY do quadro 156×156 dentro de containers altos — alinha à faixa de nós padrão adjacentes. */
export function getContainerConnectionOffsetY(visualHeight: number, frameHeight: number): number {
  const centeredOffsetY = (visualHeight - frameHeight) / 2;
  if (visualHeight <= STANDARD_NODE_SIZE) {
    return centeredOffsetY;
  }

  const remainder = visualHeight % STANDARD_NODE_SIZE;
  if (remainder === 0) {
    return centeredOffsetY;
  }

  const halfRem = remainder / 2;
  const halfStd = STANDARD_NODE_SIZE / 2;
  const nudge = halfRem <= halfStd / 2
    ? halfRem / 2
    : (halfStd - halfRem) / 2;

  return centeredOffsetY + nudge;
}

export function isContainerNode(node: Node | null | undefined): boolean {
  if (!node) return false;

  const data = node.data as Record<string, unknown> | undefined;
  const containerData = data?.containerData as { type?: string } | undefined;

  if (node.type && ContainerUtils.isContainerType(node.type)) return true;
  if (containerData?.type && ContainerUtils.isContainerType(containerData.type)) return true;
  if (typeof data?.label === 'string' && ContainerUtils.isContainerType(data.label)) return true;

  return false;
}

/** Dimensões reais renderizadas do nó. */
export function getNodeVisualDimensions(node: Node | null | undefined): { width: number; height: number } {
  if (!node) {
    return { width: STANDARD_NODE_SIZE, height: STANDARD_NODE_SIZE };
  }

  const data = node.data as Record<string, unknown> | undefined;
  const containerData = data?.containerData as { minWidth?: number; minHeight?: number } | undefined;

  if (isContainerNode(node)) {
    return {
      width: parseDimension(
        containerData?.minWidth ?? node.width ?? data?.width ?? data?.nodeWidth,
        STANDARD_NODE_SIZE
      ),
      height: parseDimension(
        containerData?.minHeight ?? node.height ?? data?.height ?? data?.nodeHeight,
        STANDARD_NODE_SIZE
      ),
    };
  }

  return {
    width: parseDimension(
      node.width ?? data?.width ?? data?.nodeWidth ?? containerData?.minWidth,
      STANDARD_NODE_SIZE
    ),
    height: parseDimension(
      node.height ?? data?.height ?? data?.nodeHeight ?? containerData?.minHeight,
      STANDARD_NODE_SIZE
    ),
  };
}

/**
 * Quadro lógico para conexões: containers usam 156×156 centrado;
 * demais nós usam o tamanho real.
 */
export function getNodeConnectionFrame(node: Node | null | undefined): NodeConnectionFrame {
  const visual = getNodeVisualDimensions(node);

  if (!isContainerNode(node)) {
    return {
      width: visual.width,
      height: visual.height,
      offsetX: 0,
      offsetY: 0,
    };
  }

  const width = Math.min(STANDARD_NODE_SIZE, visual.width);
  const height = Math.min(STANDARD_NODE_SIZE, visual.height);

  return {
    width,
    height,
    offsetX: (visual.width - width) / 2,
    offsetY: getContainerConnectionOffsetY(visual.height, height),
  };
}

/** Dimensões usadas no roteamento de handles (quadro lógico). */
export function getNodeDimensions(node: Node | null | undefined): { width: number; height: number } {
  const frame = getNodeConnectionFrame(node);
  return { width: frame.width, height: frame.height };
}

/** Calcula posição absoluta dos handles com base no quadro lógico. */
export function getConnectionHandleAnchors(
  node: Node | null | undefined,
  nodePos?: { x: number; y: number }
): NodeConnectionFrame & {
  left: number;
  top: number;
  centerX: number;
  centerY: number;
  right: number;
  bottom: number;
} | null {
  if (!node) return null;

  const pos = nodePos ?? node.positionAbsolute ?? node.position;
  const frame = getNodeConnectionFrame(node);
  const left = pos.x + frame.offsetX;
  const top = pos.y + frame.offsetY;

  return {
    ...frame,
    left,
    top,
    centerX: left + frame.width / 2,
    centerY: top + frame.height / 2,
    right: left + frame.width,
    bottom: top + frame.height,
  };
}

export interface NodeBorderBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Retângulo externo do nó para encaixar setas (containers = borda visual; demais = quadro de conexão). */
export function getNodeBorderBounds(node: Node | null | undefined): NodeBorderBounds | null {
  if (!node) return null;

  const pos = node.positionAbsolute ?? node.position;
  const visual = getNodeVisualDimensions(node);

  if (isContainerNode(node)) {
    return {
      left: pos.x,
      right: pos.x + visual.width,
      top: pos.y,
      bottom: pos.y + visual.height,
    };
  }

  const frame = getNodeConnectionFrame(node);
  return {
    left: pos.x + frame.offsetX,
    right: pos.x + frame.offsetX + frame.width,
    top: pos.y + frame.offsetY,
    bottom: pos.y + frame.offsetY + frame.height,
  };
}


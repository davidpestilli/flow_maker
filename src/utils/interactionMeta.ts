export const INTERACTIVE_ACCENT = '#3b82f6';

export interface InteractionHint {
  badgeLabel: string;
  tooltipTitle: string;
  tooltipDetail?: string;
  icon: 'subflow' | 'custom' | 'default';
}

interface PublishedFlowRef {
  id: string;
  title: string;
  nodes: unknown[];
  edges: unknown[];
}

export function buildInteractionHint(
  actionType: string | undefined,
  linkedFlowId: string | undefined,
  publishedFlows?: PublishedFlowRef[]
): InteractionHint {
  if (actionType === 'subflow') {
    const linkedFlow = publishedFlows?.find((flow) => flow.id === linkedFlowId);
    return {
      badgeLabel: 'Abrir',
      tooltipTitle: linkedFlow ? `Abrir: ${linkedFlow.title}` : 'Abrir sub-fluxograma',
      tooltipDetail: linkedFlow
        ? `${linkedFlow.nodes.length} nós · ${linkedFlow.edges.length} conexões`
        : undefined,
      icon: 'subflow',
    };
  }

  if (actionType === 'custom') {
    return {
      badgeLabel: 'Ver',
      tooltipTitle: 'Clique para ver conteúdo',
      tooltipDetail: 'Texto, imagem ou vídeo',
      icon: 'custom',
    };
  }

  return {
    badgeLabel: 'Clique',
    tooltipTitle: 'Clique para interagir',
    icon: 'default',
  };
}

export function getInteractiveBorderStyle(
  isInteractiveMode: boolean,
  isClickable: boolean,
  selected: boolean,
  borderColor: string,
  borderWidth: number
): { border: string; boxShadow?: string } {
  if (isInteractiveMode && isClickable) {
    return {
      border: `2px solid ${INTERACTIVE_ACCENT}`,
      boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.22), 0 2px 10px rgba(59, 130, 246, 0.16)',
    };
  }

  if (selected && !isInteractiveMode) {
    return {
      border: `${Math.max(borderWidth, 2)}px solid ${INTERACTIVE_ACCENT}`,
    };
  }

  return {
    border: `${borderWidth}px solid ${borderColor}`,
  };
}

export function getInteractiveSvgStroke(
  isInteractiveMode: boolean,
  isClickable: boolean,
  selected: boolean,
  borderColor: string,
  borderWidth: number
): { stroke: string; strokeWidth: number } {
  if (isInteractiveMode && isClickable) {
    return { stroke: INTERACTIVE_ACCENT, strokeWidth: Math.max(borderWidth, 2.5) };
  }

  if (selected && !isInteractiveMode) {
    return { stroke: INTERACTIVE_ACCENT, strokeWidth: Math.max(borderWidth, 3) };
  }

  return { stroke: borderColor, strokeWidth: borderWidth };
}

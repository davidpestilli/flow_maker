// ai-assistant/utils/flowchartUtils.ts
import type { Node, Edge } from 'reactflow';
import { MarkerType } from 'reactflow';
import { defaultEdgeType } from '../../../config/reactFlowConfig';

// Configurações padrão exatas do flow maker (extraídas do useEditHandlers.ts e canvasUtils.tsx)
const getDefaultNodeData = () => ({
  backgroundColor: "#ffffff",
  borderColor: "#9ca3af", 
  textColor: "#000000",
  fontSize: 14,
  fontFamily: "Inter",
  textAlign: "center",
  isBold: false,
  isItalic: false,
  isStrikethrough: false,
  nodeWidth: "auto",
  nodeHeight: "auto", 
  padding: 24,
  borderWidth: 2,
  borderRadius: 8,
  hasShadow: true,
  shadowOpacity: 0.1,
  nodeOpacity: 1,
  selectedIcon: "",
  isInteractive: false,
  actionType: 'none',
  linkedFlowId: '',
  customContent: {}
});

export const createDefaultFlowchart = (prompt: string, direction: 'horizontal' | 'vertical'): { nodes: Node[], edges: Edge[] } => {
  const baseX = 200;
  const baseY = 200;
  
  const spacing = direction === 'horizontal' ? { x: 300, y: 0 } : { x: 0, y: 300 };
  
  // Definir handles corretos baseados na direção
  const getHandles = (direction: 'horizontal' | 'vertical', nodePosition: 'start' | 'middle' | 'end') => {
    if (direction === 'horizontal') {
      // Fluxo horizontal: entrada pela esquerda, saída pela direita
      switch (nodePosition) {
        case 'start':
          return { sourceHandle: 'right', targetHandle: null }; // Apenas saída pela direita
        case 'middle':
          return { sourceHandle: 'right', targetHandle: 'left' }; // Entrada pela esquerda, saída pela direita
        case 'end':
          return { sourceHandle: null, targetHandle: 'left' }; // Apenas entrada pela esquerda
      }
    } else {
      // Fluxo vertical: entrada por cima, saída por baixo
      switch (nodePosition) {
        case 'start':
          return { sourceHandle: 'bottom', targetHandle: null }; // Apenas saída por baixo
        case 'middle':
          return { sourceHandle: 'bottom', targetHandle: 'top' }; // Entrada por cima, saída por baixo
        case 'end':
          return { sourceHandle: null, targetHandle: 'top' }; // Apenas entrada por cima
      }
    }
  };
  
  const inicioHandles = getHandles(direction, 'start');
  const processoHandles = getHandles(direction, 'middle');
  const fimHandles = getHandles(direction, 'end');
  
  // Usar configurações padrão do flow maker + customizações específicas
  const defaultData = getDefaultNodeData();
  
  const nodes: Node[] = [
    {
      id: 'ellipse-1',  // ✅ Usar formato de ID do flow maker
      type: 'custom',
      position: { x: baseX, y: baseY },
      data: {
        ...defaultData,
        label: 'ellipse',  // ✅ Usar label correto do sidebar
        text: 'Início',
        // Cores específicas para início (verde)
        backgroundColor: '#10b981',
        borderColor: '#059669',
        textColor: '#ffffff',
        isBold: true
      }
    },
    {
      id: 'square-1',  // ✅ Usar formato de ID do flow maker (quadrado para processo)
      type: 'custom', 
      position: { x: baseX + spacing.x, y: baseY + spacing.y },
      data: {
        ...defaultData,
        label: 'square',  // ✅ Usar 'square' em vez de 'rectangle' 
        text: prompt.length > 50 ? prompt.substring(0, 47) + '...' : prompt,
        // Cores específicas para processo (azul)
        backgroundColor: '#3b82f6',
        borderColor: '#2563eb', 
        textColor: '#ffffff'
      }
    },
    {
      id: 'ellipse-2',  // ✅ Usar formato de ID do flow maker
      type: 'custom',
      position: { x: baseX + (spacing.x * 2), y: baseY + (spacing.y * 2) },
      data: {
        ...defaultData,
        label: 'ellipse',  // ✅ Usar label correto do sidebar
        text: 'Fim',
        // Cores específicas para fim (vermelho)
        backgroundColor: '#ef4444',
        borderColor: '#dc2626',
        textColor: '#ffffff',
        isBold: true
      }
    }
  ];

  const edges: Edge[] = [
    {
      id: 'edge-inicio-processo',
      source: 'ellipse-1',
      target: 'square-1',
      sourceHandle: inicioHandles.sourceHandle,
      targetHandle: processoHandles.targetHandle,
      type: defaultEdgeType,  // ✅ Usando configuração central
      animated: false,
      style: {
        stroke: '#374151',  // ✅ Cor padrão do flow maker
        strokeWidth: 2      // ✅ Espessura padrão do flow maker
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#374151'
      }
    },
    {
      id: 'edge-processo-fim',
      source: 'square-1',
      target: 'ellipse-2',
      sourceHandle: processoHandles.sourceHandle,
      targetHandle: fimHandles.targetHandle,
      type: defaultEdgeType,
      animated: false,
      style: {
        stroke: '#374151',
        strokeWidth: 2
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#374151'
      }
    }
  ];

  return { nodes, edges };
};
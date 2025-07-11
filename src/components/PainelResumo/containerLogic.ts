// PainelResumo/containerLogic.ts - Lógica específica para containers
import React from "react";
import type { Node } from "reactflow";

// Função para verificar se o nó selecionado é um container
export const isContainerType = (nodeData: any): boolean => {
  // Verificar pelo type do containerData (mais confiável)
  if (nodeData.containerData?.type) {
    return ['containerSimple', 'poolHorizontal3', 'poolHorizontalAlt', 
            'poolVertical3', 'poolVerticalAlt', 'listContainer'].includes(nodeData.containerData.type);
  }
  
  // Fallback para verificação pelo label (compatibilidade)
  const containerLabels = ['container', 'swimlane', 'list', 'kanban', 'frame'];
  return containerLabels.includes(nodeData.label);
};

// Hook personalizado para lógica de containers
export const useContainerLogic = (
  selectedNode: Node | null, 
  updateNodeData: (updates: any) => void
) => {
  // Verificar se o nó selecionado é um container
  const isContainerSelected = selectedNode && isContainerType(selectedNode.data);

  // Função para atualizar dados de container
  const updateContainerData = (updates: any) => {
    if (selectedNode && isContainerSelected) {
      const currentContainerData = selectedNode.data.containerData || {};
      
      // ✅ IMPORTANTE: Garantir que as dimensões sejam aplicadas ao nó
      const newContainerData = {
        ...currentContainerData,
        ...updates
      };
      
      updateNodeData({
        containerData: newContainerData,
        // 🔑 CHAVE: Atualizar também propriedades do nó se necessário
        ...(updates.minWidth && { width: updates.minWidth }),
        ...(updates.minHeight && { height: updates.minHeight })
      });
    }
  };

  // Função para drag and drop de formas
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  return {
    isContainerSelected,
    updateContainerData,
    onDragStart
  };
};
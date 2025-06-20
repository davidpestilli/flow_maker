// hooks/useContainerLogic.ts - Hook para lógica de containers e auto-encaixe
import { useCallback } from 'react';
import { type Node } from 'reactflow';
import { ContainerUtils, type ContainerData } from '../types/containers';

interface UseContainerLogicProps {
  nodes: Node[];
  setNodes: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void;
}

export const useContainerLogic = ({ nodes, setNodes }: UseContainerLogicProps) => {


  /**
   * Verifica se uma posição está dentro de um container
   */
  const isPositionInContainer = useCallback((
    position: { x: number; y: number },
    containerNode: Node
  ): boolean => {
    if (!ContainerUtils.isContainerType(containerNode.data.label)) {
      return false;
    }

    const containerData = containerNode.data.containerData as ContainerData;
    const containerX = containerNode.position.x;
    const containerY = containerNode.position.y;
    const containerWidth = containerData.minWidth || 300;
    const containerHeight = containerData.minHeight || 200;

    return (
      position.x >= containerX &&
      position.x <= containerX + containerWidth &&
      position.y >= containerY &&
      position.y <= containerY + containerHeight
    );
  }, []);

  /**
   * Encontra containers que contêm uma determinada posição
   */
  const findContainersAtPosition = useCallback((
    position: { x: number; y: number }
  ): Node[] => {
    return nodes.filter(node => {
      return ContainerUtils.isContainerType(node.data.label) && 
             isPositionInContainer(position, node);
    });
  }, [nodes, isPositionInContainer]);

  /**
   * Calcula a posição central de uma lane em um container pool
   */
  const getLaneCenterPosition = useCallback((
    containerNode: Node,
    laneIndex: number
  ): { x: number; y: number } | null => {
    const containerData = containerNode.data.containerData as ContainerData;
    const containerType = containerData.type;

    if (!containerData.lanes || laneIndex >= containerData.lanes.length) {
      return null;
    }

    const containerX = containerNode.position.x;
    const containerY = containerNode.position.y;
    const containerWidth = containerData.minWidth || 300;
    const containerHeight = containerData.minHeight || 200;

    switch (containerType) {
      case 'poolHorizontal3':
      case 'poolHorizontalAlt': {
        const laneHeight = containerHeight / 3;
        const laneCenterY = containerY + (laneIndex * laneHeight) + (laneHeight / 2);
        const laneCenterX = containerX + (containerWidth / 2);
        return { x: laneCenterX, y: laneCenterY };
      }

      case 'poolVertical3':
      case 'poolVerticalAlt': {
        const laneWidth = containerWidth / 3;
        const laneCenterX = containerX + (laneIndex * laneWidth) + (laneWidth / 2);
        const laneCenterY = containerY + (containerHeight / 2);
        return { x: laneCenterX, y: laneCenterY };
      }

      default:
        return null;
    }
  }, []);

  /**
   * Determina qual lane de um container contém uma posição
   */
  const getLaneAtPosition = useCallback((
    position: { x: number; y: number },
    containerNode: Node
  ): number | null => {
    const containerData = containerNode.data.containerData as ContainerData;
    const containerType = containerData.type;

    if (!containerData.lanes) {
      return null;
    }

    const containerX = containerNode.position.x;
    const containerY = containerNode.position.y;
    const containerWidth = containerData.minWidth || 300;
    const containerHeight = containerData.minHeight || 200;

    switch (containerType) {
      case 'poolHorizontal3':
      case 'poolHorizontalAlt': {
        const laneHeight = containerHeight / 3;
        const relativeY = position.y - containerY;
        const laneIndex = Math.floor(relativeY / laneHeight);
        return laneIndex >= 0 && laneIndex < 3 ? laneIndex : null;
      }

      case 'poolVertical3':
      case 'poolVerticalAlt': {
        const laneWidth = containerWidth / 3;
        const relativeX = position.x - containerX;
        const laneIndex = Math.floor(relativeX / laneWidth);
        return laneIndex >= 0 && laneIndex < 3 ? laneIndex : null;
      }

      default:
        return null;
    }
  }, []);

  /**
   * Calcula o percentual de overlap entre um nó e um container
   */
  const calculateOverlapPercentage = useCallback((
    nodePosition: { x: number; y: number },
    nodeSize: { width: number; height: number },
    containerNode: Node
  ): number => {
    const containerData = containerNode.data.containerData as ContainerData;
    const containerX = containerNode.position.x;
    const containerY = containerNode.position.y;
    const containerWidth = containerData.minWidth || 300;
    const containerHeight = containerData.minHeight || 200;

    // Calcular área de intersecção
    const intersectionLeft = Math.max(nodePosition.x, containerX);
    const intersectionTop = Math.max(nodePosition.y, containerY);
    const intersectionRight = Math.min(
      nodePosition.x + nodeSize.width,
      containerX + containerWidth
    );
    const intersectionBottom = Math.min(
      nodePosition.y + nodeSize.height,
      containerY + containerHeight
    );

    // Se não há intersecção
    if (intersectionLeft >= intersectionRight || intersectionTop >= intersectionBottom) {
      return 0;
    }

    const intersectionArea = 
      (intersectionRight - intersectionLeft) * (intersectionBottom - intersectionTop);
    const nodeArea = nodeSize.width * nodeSize.height;

    return (intersectionArea / nodeArea) * 100;
  }, []);

  /**
   * Realiza o auto-encaixe de um nó em containers quando apropriado
   */
  const autoSnapToContainer = useCallback((
    nodeId: string,
    position: { x: number; y: number },
    options = {}
  ) => {
    console.log(`Auto-snap node ${nodeId} to position:`, position, 'with options:', options);
    
    setNodes((currentNodes) => {
      const droppedNode = currentNodes.find(node => node.id === nodeId);
      if (!droppedNode) return currentNodes;

      // Encontrar containers na posição do drop
      const containersAtPosition = findContainersAtPosition(position);
      
      if (containersAtPosition.length === 0) {
        return currentNodes;
      }

      // Pegar o container mais próximo (menor na hierarquia Z)
      const targetContainer = containersAtPosition.reduce((closest, container) => {
        return (container.data.zIndex || 1) <= (closest.data.zIndex || 1) ? container : closest;
      });

      const containerData = targetContainer.data.containerData as ContainerData;

      // Verificar se o container aceita nós
      if (!ContainerUtils.acceptsNodes(containerData.type)) {
        return currentNodes;
      }

      // Calcular overlap
      const nodeSize = { width: 156, height: 156 }; // Tamanho padrão dos nós
      const overlapPercentage = calculateOverlapPercentage(
        position,
        nodeSize,
        targetContainer
      );

      // Verificar se deve fazer auto-encaixe
      if (overlapPercentage >= containerData.snapThreshold) {
        console.log(`🔗 Auto-encaixe ativado: ${overlapPercentage.toFixed(1)}% overlap`);

        let snapPosition: { x: number; y: number };

        // Determinar posição de encaixe baseada no tipo de container
        if (containerData.lanes) {
          // Pool com lanes
          const laneIndex = getLaneAtPosition(position, targetContainer);
          if (laneIndex !== null) {
            const laneCenterPosition = getLaneCenterPosition(targetContainer, laneIndex);
            snapPosition = laneCenterPosition || position;
          } else {
            // Fallback para centro do container
            snapPosition = {
              x: targetContainer.position.x + (containerData.minWidth || 300) / 2,
              y: targetContainer.position.y + (containerData.minHeight || 200) / 2
            };
          }
        } else {
          // Container simples - centralizar
          snapPosition = {
            x: targetContainer.position.x + (containerData.minWidth || 300) / 2,
            y: targetContainer.position.y + (containerData.minHeight || 200) / 2
          };
        }

        // Ajustar posição para centralizar o nó
        snapPosition.x -= nodeSize.width / 2;
        snapPosition.y -= nodeSize.height / 2;

        // Atualizar nós
        return currentNodes.map(node => {
          if (node.id === nodeId) {
            return {
              ...node,
              position: snapPosition
            };
          }
          
          // Atualizar container para incluir o nó
          if (node.id === targetContainer.id) {
            const updatedContainerData = { ...containerData };
            
            // Adicionar nó à lista de nós contidos
            if (!updatedContainerData.containedNodes.includes(nodeId)) {
              updatedContainerData.containedNodes.push(nodeId);
            }

            // Se tem lanes, adicionar à lane específica
            if (updatedContainerData.lanes) {
              const laneIndex = getLaneAtPosition(position, targetContainer);
              if (laneIndex !== null && updatedContainerData.lanes[laneIndex]) {
                const lane = updatedContainerData.lanes[laneIndex];
                if (!lane.containedNodes.includes(nodeId)) {
                  lane.containedNodes.push(nodeId);
                }
              }
            }

            return {
              ...node,
              data: {
                ...node.data,
                containerData: updatedContainerData
              }
            };
          }
          
          return node;
        });
      }

      return currentNodes;
    });
  }, [
    setNodes, 
    findContainersAtPosition, 
    calculateOverlapPercentage, 
    getLaneAtPosition, 
    getLaneCenterPosition
  ]);

  /**
   * Remove um nó de todos os containers
   */
  const removeNodeFromContainers = useCallback((nodeId: string) => {
    setNodes((currentNodes) => {
      return currentNodes.map(node => {
        if (ContainerUtils.isContainerType(node.data.label)) {
          const containerData = node.data.containerData as ContainerData;
          const updatedContainerData = { ...containerData };

          // Remover da lista geral
          updatedContainerData.containedNodes = updatedContainerData.containedNodes.filter(
            id => id !== nodeId
          );

          // Remover das lanes se existirem
          if (updatedContainerData.lanes) {
            updatedContainerData.lanes = updatedContainerData.lanes.map(lane => ({
              ...lane,
              containedNodes: lane.containedNodes.filter(id => id !== nodeId)
            }));
          }

          return {
            ...node,
            data: {
              ...node.data,
              containerData: updatedContainerData
            }
          };
        }
        return node;
      });
    });
  }, [setNodes]);

  return {
    isPositionInContainer,
    findContainersAtPosition,
    getLaneAtPosition,
    getLaneCenterPosition,
    calculateOverlapPercentage,
    autoSnapToContainer,
    removeNodeFromContainers
  };
};
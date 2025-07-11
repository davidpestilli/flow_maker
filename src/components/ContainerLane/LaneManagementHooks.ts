//LaneManagementHooks.ts =====
// Hook customizado para gerenciamento de state e operações das lanes
import { useState } from 'react';
import type { ContainerData, LaneData } from '../../types/containers';
import { ContainerUtils } from '../../types/containers';

export const useLaneManagement = (
  containerData: ContainerData,
  onUpdate: (updates: Partial<ContainerData>) => void
) => {
  const [selectedLaneId, setSelectedLaneId] = useState<string | null>(null);

  // Atualizar uma lane específica
  const updateLane = (laneId: string, updates: Partial<LaneData>) => {
    const updatedLanes = containerData.lanes!.map(lane =>
      lane.id === laneId ? { ...lane, ...updates } : lane
    );
    onUpdate({ lanes: updatedLanes });
  };

  // Adicionar nova lane
  const addLane = () => {
    const newLane: LaneData = {
      id: ContainerUtils.generateId(),
      label: `Lane ${containerData.lanes!.length + 1}`,
      backgroundColor: '#f1f5f9',
      borderColor: '#64748b',
      textColor: '#1e293b',
      containedNodes: []
    };
    
    const updatedLanes = [...containerData.lanes!, newLane];
    onUpdate({ lanes: updatedLanes });
  };

  // Remover lane (apenas se houver mais de 2)
  const removeLane = (laneId: string) => {
    if (containerData.lanes!.length <= 2) {
      return; // Manter pelo menos 2 lanes
    }
    
    const updatedLanes = containerData.lanes!.filter(lane => lane.id !== laneId);
    onUpdate({ lanes: updatedLanes });
    
    if (selectedLaneId === laneId) {
      setSelectedLaneId(null);
    }
  };

  // Reordenar lanes
  const moveLane = (fromIndex: number, toIndex: number) => {
    const lanes = [...containerData.lanes!];
    const [movedLane] = lanes.splice(fromIndex, 1);
    lanes.splice(toIndex, 0, movedLane);
    onUpdate({ lanes });
  };

  // Aplicar template de cores
  const applyColorTemplate = (templateType: 'neutral' | 'colorful' | 'minimal') => {
    let updatedLanes;

    switch (templateType) {
      case 'neutral':
        const neutralColors = ['#f1f5f9', '#e2e8f0', '#cbd5e1'];
        updatedLanes = containerData.lanes!.map((lane, index) => ({
          ...lane,
          backgroundColor: neutralColors[index % neutralColors.length],
          borderColor: '#64748b',
          textColor: '#1e293b'
        }));
        break;

      case 'colorful':
        const colorfulColors = ['#fef3c7', '#dbeafe', '#dcfce7'];
        const borderColors = ['#d97706', '#2563eb', '#16a34a'];
        const textColors = ['#92400e', '#1d4ed8', '#15803d'];
        
        updatedLanes = containerData.lanes!.map((lane, index) => ({
          ...lane,
          backgroundColor: colorfulColors[index % colorfulColors.length],
          borderColor: borderColors[index % borderColors.length],
          textColor: textColors[index % textColors.length]
        }));
        break;

      case 'minimal':
        updatedLanes = containerData.lanes!.map((lane) => ({
          ...lane,
          backgroundColor: '#ffffff',
          borderColor: '#e5e7eb',
          textColor: '#374151'
        }));
        break;

      default:
        return;
    }

    onUpdate({ lanes: updatedLanes });
  };

  const selectedLane = selectedLaneId ? 
    containerData.lanes!.find(lane => lane.id === selectedLaneId) : null;

  return {
    selectedLaneId,
    setSelectedLaneId,
    updateLane,
    addLane,
    removeLane,
    moveLane,
    selectedLane,
    applyColorTemplate
  };
};
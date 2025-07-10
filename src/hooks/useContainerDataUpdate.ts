// hooks/useContainerDataUpdate.ts
import { useCallback } from 'react';
import type { ContainerData } from '../types/containers';

export const useContainerDataUpdate = (
  containerData: ContainerData,
  onUpdate: (updates: Partial<ContainerData>) => void
) => {
  const safeUpdate = useCallback((updates: Partial<ContainerData>) => {
    // Preservar lanes e outras propriedades complexas explicitamente
    const safeUpdates: Partial<ContainerData> = {
      ...updates,
      // Se lanes não está sendo atualizada, preservar a atual
      lanes: updates.lanes !== undefined ? updates.lanes : containerData.lanes,
      // Se containedNodes não está sendo atualizada, preservar a atual
      containedNodes: updates.containedNodes !== undefined ? updates.containedNodes : containerData.containedNodes,
      // Se listItems não está sendo atualizada, preservar a atual
      listItems: updates.listItems !== undefined ? updates.listItems : containerData.listItems,
    };
    
    console.log('🔄 Safe update:', {
      updates,
      preservedLanes: containerData.lanes?.length || 0,
      finalLanes: safeUpdates.lanes?.length || 0
    });
    
    onUpdate(safeUpdates);
  }, [containerData, onUpdate]);
  
  return safeUpdate;
};
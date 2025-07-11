// ContainerInfoSection.tsx - Seção de informações do container
import React from 'react';
import type { ContainerData } from '../../types/containers';

interface ContainerInfoSectionProps {
  containerData: ContainerData;
}

export const ContainerInfoSection: React.FC<ContainerInfoSectionProps> = ({
  containerData
}) => {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <h4 className="text-sm font-semibold text-blue-800 mb-2">ℹ️ Informações</h4>
      <div className="text-xs text-blue-700 space-y-1">
        <div>• <strong>Tipo:</strong> {containerData.type}</div>
        <div>• <strong>Nós contidos:</strong> {containerData.containedNodes.length}</div>
        {containerData.lanes && (
          <div>• <strong>Lanes:</strong> {containerData.lanes.length}</div>
        )}
        {containerData.listItems && (
          <div>• <strong>Itens de lista:</strong> {containerData.listItems.length}</div>
        )}
      </div>
    </div>
  );
};
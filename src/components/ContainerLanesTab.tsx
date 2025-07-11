// ===== ARQUIVO ORQUESTRADOR: ContainerLanesTab.tsx =====
// ContainerLanesTab.tsx - Orquestrador principal (arquivo original refatorado)
import React from 'react';
import type { ContainerData } from '../types/containers';

// Importações dos módulos fragmentados
import { useLaneManagement } from './ContainerLane/LaneManagementHooks';
import { LaneList } from './ContainerLane/LaneListComponent';
import { LaneEditor } from './ContainerLane/LaneEditorComponent';
import { ColorTemplates } from './ContainerLane/ColorTemplatesComponent';
import { LaneTipsSection } from './ContainerLane/LaneTipsComponent';

interface ContainerLanesTabProps {
  containerData: ContainerData;
  onUpdate: (updates: Partial<ContainerData>) => void;
}

export const ContainerLanesTab: React.FC<ContainerLanesTabProps> = ({
  containerData,
  onUpdate
}) => {
  // Hook customizado para gerenciamento de lanes
  const {
    selectedLaneId,
    setSelectedLaneId,
    updateLane,
    addLane,
    removeLane,
    moveLane,
    selectedLane,
    applyColorTemplate
  } = useLaneManagement(containerData, onUpdate);

  // Verificar se o container tem lanes (mantido no orquestrador)
  if (!containerData.lanes || containerData.lanes.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <div className="text-4xl mb-4">🚫</div>
        <div className="text-sm">
          Este tipo de container não possui lanes editáveis.
        </div>
        <div className="text-xs mt-2 text-gray-400">
          Disponível apenas para Pools (Horizontal e Vertical)
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium text-gray-700 mb-4">
        🏊‍♀️ Configuração de Lanes
      </div>

      {/* Lista de Lanes */}
      <LaneList
        lanes={containerData.lanes}
        selectedLaneId={selectedLaneId}
        onSelectLane={setSelectedLaneId}
        onAddLane={addLane}
        onRemoveLane={removeLane}
        onMoveLane={moveLane}
      />

      {/* Editor da Lane Selecionada */}
      {selectedLane && (
        <LaneEditor
          lane={selectedLane}
          onUpdateLane={updateLane}
        />
      )}

      {/* Templates de Cores */}
      <ColorTemplates
        onApplyTemplate={applyColorTemplate}
      />

      {/* Dicas */}
      <LaneTipsSection />
    </div>
  );
};
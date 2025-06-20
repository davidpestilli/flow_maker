// ContainerLanesTab.tsx - Tab para edição específica de lanes de pools
import React, { useState } from 'react';
import type { ContainerData, LaneData } from '../types/containers';
import { ContainerUtils } from '../types/containers';

interface ContainerLanesTabProps {
  containerData: ContainerData;
  onUpdate: (updates: Partial<ContainerData>) => void;
}

export const ContainerLanesTab: React.FC<ContainerLanesTabProps> = ({
  containerData,
  onUpdate
}) => {
  const [selectedLaneId, setSelectedLaneId] = useState<string | null>(null);

  // Verificar se o container tem lanes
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

  // Cores predefinidas para lanes
  const laneColorPalette = [
    '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b',
    '#fef2f2', '#fee2e2', '#fecaca', '#f87171', '#ef4444',
    '#fef3c7', '#fde68a', '#fcd34d', '#f59e0b', '#d97706',
    '#ecfdf5', '#d1fae5', '#a7f3d0', '#34d399', '#10b981',
    '#eff6ff', '#dbeafe', '#bfdbfe', '#60a5fa', '#3b82f6',
    '#f3e8ff', '#e9d5ff', '#d8b4fe', '#a855f7', '#9333ea'
  ];

  // Atualizar uma lane específica
  const updateLane = (laneId: string, updates: Partial<LaneData>) => {
    const updatedLanes = containerData.lanes!.map(lane =>
      lane.id === laneId ? { ...lane, ...updates } : lane
    );
    onUpdate({ lanes: updatedLanes });
  };

  // Adicionar nova lane (para containers extensíveis futuramente)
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

  const selectedLane = selectedLaneId ? 
    containerData.lanes!.find(lane => lane.id === selectedLaneId) : null;

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium text-gray-700 mb-4">
        🏊‍♀️ Configuração de Lanes
      </div>

      {/* Lista de Lanes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-700">
            Lanes ({containerData.lanes.length})
          </h3>
          <div className="flex space-x-2">
            {containerData.lanes.length < 5 && (
              <button
                onClick={addLane}
                className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                title="Adicionar Nova Lane"
              >
                + Adicionar
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {containerData.lanes.map((lane, index) => (
            <div
              key={lane.id}
              className={`border rounded-lg p-3 cursor-pointer transition-all ${
                selectedLaneId === lane.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:bg-gray-50'
              }`}
              onClick={() => setSelectedLaneId(lane.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {/* Preview da cor */}
                  <div
                    className="w-4 h-4 rounded border"
                    style={{ 
                      backgroundColor: lane.backgroundColor,
                      borderColor: lane.borderColor 
                    }}
                  />
                  
                  {/* Nome da lane */}
                  <div>
                    <div className="font-medium text-sm text-gray-800">
                      {lane.label}
                    </div>
                    <div className="text-xs text-gray-500">
                      {lane.containedNodes.length} nó(s) contido(s)
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {/* Botões de reordenação */}
                  <div className="flex flex-col space-y-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (index > 0) moveLane(index, index - 1);
                      }}
                      disabled={index === 0}
                      className={`text-xs px-1 py-0.5 rounded ${
                        index === 0 
                          ? 'text-gray-300 cursor-not-allowed' 
                          : 'text-gray-600 hover:bg-gray-200'
                      }`}
                      title="Mover para cima"
                    >
                      ↑
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (index < containerData.lanes!.length - 1) moveLane(index, index + 1);
                      }}
                      disabled={index === containerData.lanes!.length - 1}
                      className={`text-xs px-1 py-0.5 rounded ${
                        index === containerData.lanes!.length - 1 
                          ? 'text-gray-300 cursor-not-allowed' 
                          : 'text-gray-600 hover:bg-gray-200'
                      }`}
                      title="Mover para baixo"
                    >
                      ↓
                    </button>
                  </div>

                  {/* Botão de remoção */}
                  {containerData.lanes!.length > 2 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeLane(lane.id);
                      }}
                      className="text-red-500 hover:bg-red-100 rounded px-2 py-1 text-xs"
                      title="Remover Lane"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor da Lane Selecionada */}
      {selectedLane && (
        <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
          <h3 className="text-sm font-semibold text-blue-800 mb-4">
            ✏️ Editando: {selectedLane.label}
          </h3>

          <div className="space-y-4">
            {/* Nome da Lane */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Lane
              </label>
              <input
                type="text"
                value={selectedLane.label}
                onChange={(e) => updateLane(selectedLane.id, { label: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                placeholder="Digite o nome da lane..."
              />
            </div>

            {/* Cor de Fundo */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cor de Fundo da Lane
              </label>
              <div className="grid grid-cols-10 gap-1 mb-3">
                {laneColorPalette.map((color) => (
                  <button
                    key={color}
                    onClick={() => updateLane(selectedLane.id, { backgroundColor: color })}
                    className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                      selectedLane.backgroundColor === color
                        ? 'border-blue-600 shadow-md'
                        : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <input
                type="color"
                value={selectedLane.backgroundColor || '#f1f5f9'}
                onChange={(e) => updateLane(selectedLane.id, { backgroundColor: e.target.value })}
                className="w-full h-8 rounded border border-gray-300"
              />
            </div>

            {/* Cor da Borda */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cor da Borda da Lane
              </label>
              <div className="grid grid-cols-10 gap-1 mb-3">
                {laneColorPalette.slice(4, 14).map((color) => (
                  <button
                    key={color}
                    onClick={() => updateLane(selectedLane.id, { borderColor: color })}
                    className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                      selectedLane.borderColor === color
                        ? 'border-blue-600 shadow-md'
                        : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <input
                type="color"
                value={selectedLane.borderColor || '#64748b'}
                onChange={(e) => updateLane(selectedLane.id, { borderColor: e.target.value })}
                className="w-full h-8 rounded border border-gray-300"
              />
            </div>

            {/* Cor do Texto */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cor do Texto da Lane
              </label>
              <div className="grid grid-cols-10 gap-1 mb-3">
                {laneColorPalette.slice(8, 18).map((color) => (
                  <button
                    key={color}
                    onClick={() => updateLane(selectedLane.id, { textColor: color })}
                    className={`w-6 h-6 rounded border-2 hover:scale-110 transition-transform ${
                      selectedLane.textColor === color
                        ? 'border-blue-600 shadow-md'
                        : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <input
                type="color"
                value={selectedLane.textColor || '#1e293b'}
                onChange={(e) => updateLane(selectedLane.id, { textColor: e.target.value })}
                className="w-full h-8 rounded border border-gray-300"
              />
            </div>

            {/* Preview da Lane */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preview
              </label>
              <div
                className="w-full h-16 rounded border-2 flex items-center justify-center"
                style={{
                  backgroundColor: selectedLane.backgroundColor,
                  borderColor: selectedLane.borderColor,
                  color: selectedLane.textColor
                }}
              >
                <span className="text-sm font-medium">
                  {selectedLane.label}
                </span>
              </div>
            </div>

            {/* Informações da Lane */}
            <div className="bg-white rounded-lg p-3 border border-gray-200">
              <h4 className="text-xs font-semibold text-gray-700 mb-2">
                📊 Estatísticas da Lane
              </h4>
              <div className="text-xs text-gray-600 space-y-1">
                <div>• <strong>ID:</strong> {selectedLane.id}</div>
                <div>• <strong>Nós contidos:</strong> {selectedLane.containedNodes.length}</div>
                {selectedLane.containedNodes.length > 0 && (
                  <div>• <strong>IDs dos nós:</strong> {selectedLane.containedNodes.join(', ')}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Templates de Cores para Lanes */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          🎨 Templates de Cores
        </h3>
        
        <div className="space-y-3">
          {/* Template Neutro */}
          <button
            onClick={() => {
              const neutralColors = ['#f1f5f9', '#e2e8f0', '#cbd5e1'];
              const updatedLanes = containerData.lanes!.map((lane, index) => ({
                ...lane,
                backgroundColor: neutralColors[index % neutralColors.length],
                borderColor: '#64748b',
                textColor: '#1e293b'
              }));
              onUpdate({ lanes: updatedLanes });
            }}
            className="w-full p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="flex space-x-1">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f1f5f9' }} />
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#e2e8f0' }} />
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#cbd5e1' }} />
              </div>
              <div>
                <div className="text-sm font-medium">Template Neutro</div>
                <div className="text-xs text-gray-500">Tons de cinza suaves</div>
              </div>
            </div>
          </button>

          {/* Template Colorido */}
          <button
            onClick={() => {
              const colorfulColors = ['#fef3c7', '#dbeafe', '#dcfce7'];
              const borderColors = ['#d97706', '#2563eb', '#16a34a'];
              const textColors = ['#92400e', '#1d4ed8', '#15803d'];
              
              const updatedLanes = containerData.lanes!.map((lane, index) => ({
                ...lane,
                backgroundColor: colorfulColors[index % colorfulColors.length],
                borderColor: borderColors[index % borderColors.length],
                textColor: textColors[index % textColors.length]
              }));
              onUpdate({ lanes: updatedLanes });
            }}
            className="w-full p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="flex space-x-1">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#fef3c7' }} />
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#dbeafe' }} />
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#dcfce7' }} />
              </div>
              <div>
                <div className="text-sm font-medium">Template Colorido</div>
                <div className="text-xs text-gray-500">Amarelo, azul e verde</div>
              </div>
            </div>
          </button>

          {/* Template Minimalista */}
          <button
            onClick={() => {
              const updatedLanes = containerData.lanes!.map((lane) => ({
                ...lane,
                backgroundColor: '#ffffff',
                borderColor: '#e5e7eb',
                textColor: '#374151'
              }));
              onUpdate({ lanes: updatedLanes });
            }}
            className="w-full p-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="flex space-x-1">
                <div className="w-4 h-4 rounded border" style={{ backgroundColor: '#ffffff' }} />
                <div className="w-4 h-4 rounded border" style={{ backgroundColor: '#ffffff' }} />
                <div className="w-4 h-4 rounded border" style={{ backgroundColor: '#ffffff' }} />
              </div>
              <div>
                <div className="text-sm font-medium">Template Minimalista</div>
                <div className="text-xs text-gray-500">Fundo branco, bordas sutis</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Dicas */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-yellow-800 mb-2">💡 Dicas</h4>
        <div className="text-xs text-yellow-700 space-y-1">
          <div>• Clique em uma lane acima para editá-la</div>
          <div>• Use cores contrastantes para facilitar a leitura</div>
          <div>• Templates aplicam cores automaticamente a todas as lanes</div>
          <div>• Reordene as lanes usando os botões ↑ ↓</div>
          <div>• Mínimo de 2 lanes, máximo de 5 lanes por container</div>
        </div>
      </div>
    </div>
  );
};
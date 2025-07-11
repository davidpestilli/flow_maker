// PainelResumo/containerSections.tsx - Renderização de seções de container
import React from "react";
import { SectionHeader } from '../sidebar/SectionHeader';
import CustomTemplateSystem from '../CustomTemplateSystem';
import { ContainerStyleTab } from '../ContainerStyleTab';

// Importar interface do arquivo de tipos
import type { SectionProps } from './types';

// Renderizar indicador de tipo de container
export const renderContainerIndicator = (selectedNode: any) => (
  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
    <div className="flex items-center space-x-2">
      <span className="text-green-600 text-lg">📦</span>
      <div>
        <div className="text-sm font-medium text-green-800">
          Container: {selectedNode.data.containerData?.type || selectedNode.data.label}
        </div>
        <div className="text-xs text-green-600">
          {selectedNode.data.containerData?.title || 'Sem título'}
        </div>
      </div>
    </div>
  </div>
);

// Renderizar seção de templates para containers
export const renderContainerTemplatesSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Templates"
      icon="🎭"
      isExpanded={props.expandedContainerGroups.templates}
      onClick={() => props.toggleContainerGroup('templates')}
    />
    {props.expandedContainerGroups.templates && (
      <div className="mt-2 pl-2">
        <CustomTemplateSystem
          selectedNode={props.selectedNode}
          selectedEdge={props.selectedEdge}
          selectedNodes={props.selectedNodes}
          selectedEdges={props.selectedEdges}
          globalTemplate={props.globalTemplate}
          showTemplateSuccess={props.showTemplateSuccess}
          onCopyNodeTemplate={props.onCopyNodeTemplate}
          onCopyEdgeTemplate={props.onCopyEdgeTemplate}
          onApplyNodeTemplate={props.onApplyNodeTemplate}
          onApplyEdgeTemplate={props.onApplyEdgeTemplate}
          onClearTemplate={props.onClearTemplate}
          currentNodeData={props.nodeData}
          currentEdgeData={props.edgeData}
        />
      </div>
    )}
  </div>
);

// Renderizar seção de estilo de container
export const renderContainerStyleSection = (props: SectionProps) => (
  <div>
    <SectionHeader
      title="Estilo e Aparência"
      icon="🎨"
      isExpanded={props.expandedContainerGroups.style}
      onClick={() => props.toggleContainerGroup('style')}
    />
    {props.expandedContainerGroups.style && (
      <div className="mt-2 pl-2">
        {/* Placeholder para desenvolvimento futuro */}
        <div className="space-y-3">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="text-sm text-yellow-800">
              🚧 Estilo de Container em desenvolvimento
            </div>
            <div className="text-xs text-yellow-600 mt-1">
              Use as abas de aparência e layout por enquanto
            </div>
          </div>
          
          {/* Exemplo básico de controle de container */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Título do Container
            </label>
            <input
              type="text"
              value={props.selectedNode.data.containerData?.title || ''}
              onChange={(e) => props.updateContainerData({ title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Digite o título..."
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={props.selectedNode.data.containerData?.autoSnap !== false}
                onChange={(e) => props.updateContainerData({ autoSnap: e.target.checked })}
                className="rounded border-gray-300"
              />
              <span className="text-sm text-gray-700">Auto-snap de elementos</span>
            </label>
          </div>
        </div>
        
        {/* ContainerStyleTab quando implementado */}
        <div>
          <ContainerStyleTab
            containerData={props.selectedNode.data.containerData || {}}
            onUpdate={props.updateContainerData}
          />
        </div>
      </div>
    )}
  </div>
);

// Renderizar seção de lanes (apenas para pools)
export const renderContainerLanesSection = (props: SectionProps) => {
  const shouldShowLanes = props.selectedNode.data.containerData?.lanes || 
                          props.selectedNode.data.label === 'swimlane';
  
  if (!shouldShowLanes) return null;

  return (
    <div>
      <SectionHeader
        title="Configuração de Lanes"
        icon="🏊‍♀️"
        isExpanded={props.expandedContainerGroups.lanes}
        onClick={() => props.toggleContainerGroup('lanes')}
      />
      {props.expandedContainerGroups.lanes && (
        <div className="mt-2 pl-2">
          <div className="space-y-3">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-sm text-blue-800">
                🏊‍♀️ Configuração de Lanes em desenvolvimento
              </div>
              <div className="text-xs text-blue-600 mt-1">
                Funcionalidade será adicionada em breve
              </div>
            </div>

            {/* Exemplo básico de controle de lanes */}
            <div className="space-y-2">
              <button
                onClick={() => {
                  const currentLanes = props.selectedNode.data.containerData?.lanes || [];
                  const newLane = {
                    id: `lane-${Date.now()}`,
                    title: `Lane ${currentLanes.length + 1}`,
                    containedNodes: []
                  };
                  props.updateContainerData({ 
                    lanes: [...currentLanes, newLane] 
                  });
                }}
                className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
              >
                ➕ Adicionar Lane
              </button>
              {props.selectedNode.data.containerData?.lanes && (
                <div className="text-xs text-gray-600">
                  Lanes atuais: {props.selectedNode.data.containerData.lanes.length}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Renderizar seção de conteúdo (apenas para listas)
export const renderContainerContentSection = (props: SectionProps) => {
  const shouldShowContent = props.selectedNode.data.containerData?.type === 'list';
  
  if (!shouldShowContent) return null;

  return (
    <div>
      <SectionHeader
        title="Conteúdo da Lista"
        icon="📝"
        isExpanded={props.expandedContainerGroups.content}
        onClick={() => props.toggleContainerGroup('content')}
      />
      {props.expandedContainerGroups.content && (
        <div className="mt-2 pl-2">
          <div className="space-y-3">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
              <div className="text-sm text-purple-800">
                📝 Edição de Conteúdo em desenvolvimento
              </div>
              <div className="text-xs text-purple-600 mt-1">
                Gerenciamento de itens será adicionado
              </div>
            </div>

            {/* Exemplo básico de controle de conteúdo */}
            <div className="space-y-2">
              <button
                onClick={() => {
                  const currentItems = props.selectedNode.data.containerData?.listItems || [];
                  const newItem = {
                    id: `item-${Date.now()}`,
                    text: `Item ${currentItems.length + 1}`,
                    completed: false
                  };
                  props.updateContainerData({ 
                    listItems: [...currentItems, newItem] 
                  });
                }}
                className="w-full px-3 py-2 bg-purple-500 text-white text-sm rounded hover:bg-purple-600"
              >
                ➕ Adicionar Item
              </button>
              {props.selectedNode.data.containerData?.listItems && (
                <div className="text-xs text-gray-600">
                  Itens atuais: {props.selectedNode.data.containerData.listItems.length}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Renderizar informações do container
export const renderContainerInfo = (selectedNode: any) => (
  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
    <h4 className="text-sm font-semibold text-blue-800 mb-2">ℹ️ Informações</h4>
    <div className="text-xs text-blue-700 space-y-1">
      <div>• <strong>ID:</strong> {selectedNode.id}</div>
      <div>• <strong>Tipo:</strong> {selectedNode.data.containerData?.type || selectedNode.data.label}</div>
      <div>• <strong>Nós contidos:</strong> {selectedNode.data.containerData?.containedNodes?.length || 0}</div>
      {selectedNode.data.containerData?.lanes && (
        <div>• <strong>Lanes:</strong> {selectedNode.data.containerData.lanes.length}</div>
      )}
      {selectedNode.data.containerData?.listItems && (
        <div>• <strong>Itens:</strong> {selectedNode.data.containerData.listItems.length}</div>
      )}
    </div>
  </div>
);
// SidebarContent.tsx - Versão Refatorada como Orquestrador (Atualizado com suporte para edição de containers)
import React, { useState } from "react";
import type { Node, Edge } from "reactflow";
import { SectionHeader } from './sidebar/SectionHeader';
import { FilesSection } from './sidebar/FilesSection';
import { ShapesSection } from './sidebar/ShapesSection';
import CustomTemplateSystem from './CustomTemplateSystem';
import InteractionsTab from './InteractionsTab';
import { StyleTab } from './sidebar/node-tabs/StyleTab';
import { TextTab } from './sidebar/node-tabs/TextTab';
import { LayoutTab } from './sidebar/node-tabs/LayoutTab';
import { EffectsTab } from './sidebar/node-tabs/EffectsTab';
import { ContainerStyleTab } from './ContainerStyleTab';

// Imports para containers (comentados até serem implementados)
// import { ContainerStyleTab } from './ContainerStyleTab';
// import { ContainerLanesTab } from './ContainerLanesTab';
// import { ContainerContentTab } from './ContainerContentTab';
// import { ContainerUtils } from './types/containers';

interface SidebarContentProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes: Node[];
  selectedEdges: Edge[];
  nodeData: any;
  edgeData: any;
  updateNodeData: (updates: any) => void;
  updateEdgeData: (updates: any) => void;
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  fileData: {
    localFlowTitle: string;
    showPublishSuccess: boolean;
    handleFlowTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePublishFlow: () => void;
    nodes: Node[];
    edges: Edge[];
  };
  publishedFlows?: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
  }>;
}

const SidebarContent = ({
  selectedNode,
  selectedEdge,
  selectedNodes,
  selectedEdges,
  nodeData,
  edgeData,
  updateNodeData,
  updateEdgeData,
  globalTemplate,
  showTemplateSuccess,
  onCopyNodeTemplate,
  onCopyEdgeTemplate,
  onApplyNodeTemplate,
  onApplyEdgeTemplate,
  onClearTemplate,
  fileData,
  publishedFlows = []
}: SidebarContentProps) => {
  // Estados para controlar seções expandidas
  const [expandedSections, setExpandedSections] = useState({
    files: false,     // Arquivos fechado por padrão
    shapes: false,   // Formas fechado por padrão
    editing: false   // Edição fechado por padrão
  });

  // Estados para grupos de edição de nós normais
  const [expandedNodeGroups, setExpandedNodeGroups] = useState({
    templates: false,
    textTypography: false,
    appearance: false,
    dimensions: false,
    effects: false,
    actions: false
  });

  // Estados para grupos de edição de containers
  const [expandedContainerGroups, setExpandedContainerGroups] = useState({
    style: false,
    lanes: false,
    content: false,
    templates: false
  });

  // Estados para grupos de edição de conexões
  const [expandedEdgeGroups, setExpandedEdgeGroups] = useState({
    templates: false,
    text: false,
    appearance: false,
    behavior: false,
    actions: false
  });

  // Função para toggle de seções principais
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Função para toggle de grupos de nós
  const toggleNodeGroup = (group: keyof typeof expandedNodeGroups) => {
    setExpandedNodeGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  // Função para toggle de grupos de containers
  const toggleContainerGroup = (group: keyof typeof expandedContainerGroups) => {
    setExpandedContainerGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  // Função para toggle de grupos de conexões
  const toggleEdgeGroup = (group: keyof typeof expandedEdgeGroups) => {
    setExpandedEdgeGroups(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  // Auto-expandir edição quando algo for selecionado
  React.useEffect(() => {
    if (selectedNode || selectedEdge) {
      setExpandedSections(prev => ({
        ...prev,
        editing: true
      }));
    }
  }, [selectedNode, selectedEdge]);

  // Fechar todas as seções de edição quando um novo elemento for selecionado
  React.useEffect(() => {
    if (selectedNode) {
      // Reset todos os grupos de nó para fechado
      setExpandedNodeGroups({
        templates: false,
        textTypography: false,
        appearance: false,
        dimensions: false,
        effects: false,
        actions: false
      });
      // Reset grupos de container também
      setExpandedContainerGroups({
        style: false,
        lanes: false,
        content: false,
        templates: false
      });
    }
    
    if (selectedEdge) {
      // Reset todos os grupos de edge para fechado
      setExpandedEdgeGroups({
        templates: false,
        text: false,
        appearance: false,
        behavior: false,
        actions: false
      });
    }
  }, [selectedNode?.id, selectedEdge?.id]); // Usar IDs para detectar mudanças de seleção

  // Função para drag and drop de formas
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  // Verificar se o nó selecionado é um container (implementação básica)
const isContainerType = (nodeData: any): boolean => {
  // Verificar pelo type do containerData (mais confiável)
  if (nodeData.containerData?.type) {
    return ['containerSimple', 'poolHorizontal3', 'poolHorizontalAlt', 
            'poolVertical3', 'poolVerticalAlt', 'listContainer'].includes(nodeData.containerData.type);
  }
  
  // Fallback para verificação pelo label (compatibilidade)
  const containerLabels = ['container', 'swimlane', 'list', 'kanban', 'frame'];
  return containerLabels.includes(nodeData.label);
};

// Corrigir a verificação no componente:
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

  return (
    <div className="p-3 space-y-4">
      
      {/* ===== SEÇÃO 1: ARQUIVOS ===== */}
      <FilesSection
        isExpanded={expandedSections.files}
        onToggle={() => toggleSection('files')}
        fileData={fileData}
      />

      {/* ===== SEÇÃO 2: FORMAS ===== */}
      <ShapesSection
        isExpanded={expandedSections.shapes}
        onToggle={() => toggleSection('shapes')}
        onDragStart={onDragStart}
      />

      {/* ===== SEÇÃO 3: EDIÇÃO ===== */}
      <div>
        <SectionHeader
          title={
            selectedNode 
              ? (isContainerSelected ? "Editar Container" : "Editar Nó")
              : selectedEdge 
                ? "Editar Conexão" 
                : "Edição"
          }
          icon="✏️"
          isExpanded={expandedSections.editing}
          onClick={() => toggleSection('editing')}
          badge={selectedNode || selectedEdge ? "Ativo" : null}
        />
        
        {expandedSections.editing && (
          <div className="mt-3 pl-4 pr-2 border-l-2 border-blue-100">
            
            {/* ===== CONTAINER SELECIONADO ===== */}
            {isContainerSelected && (
              <div className="space-y-4">
                
                {/* Indicador de Tipo de Container */}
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

                {/* Grupo: Templates para Containers */}
                <div>
                  <SectionHeader
                    title="Templates"
                    icon="🎭"
                    isExpanded={expandedContainerGroups.templates}
                    onClick={() => toggleContainerGroup('templates')}
                  />
                  {expandedContainerGroups.templates && (
                    <div className="mt-2 pl-2">
                      <CustomTemplateSystem
                        selectedNode={selectedNode}
                        selectedEdge={selectedEdge}
                        selectedNodes={selectedNodes}
                        selectedEdges={selectedEdges}
                        globalTemplate={globalTemplate}
                        showTemplateSuccess={showTemplateSuccess}
                        onCopyNodeTemplate={onCopyNodeTemplate}
                        onCopyEdgeTemplate={onCopyEdgeTemplate}
                        onApplyNodeTemplate={onApplyNodeTemplate}
                        onApplyEdgeTemplate={onApplyEdgeTemplate}
                        onClearTemplate={onClearTemplate}
                        currentNodeData={nodeData}
                        currentEdgeData={edgeData}
                      />
                    </div>
                  )}
                </div>

                {/* Grupo: Estilo do Container */}
                <div>
                  <SectionHeader
                    title="Estilo e Aparência"
                    icon="🎨"
                    isExpanded={expandedContainerGroups.style}
                    onClick={() => toggleContainerGroup('style')}
                  />
                  {expandedContainerGroups.style && (
                    <div className="mt-2 pl-2">
                      {/* Placeholder para ContainerStyleTab com exemplo de uso */}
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
                            value={selectedNode.data.containerData?.title || ''}
                            onChange={(e) => updateContainerData({ title: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Digite o título..."
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={selectedNode.data.containerData?.autoSnap !== false}
                              onChange={(e) => updateContainerData({ autoSnap: e.target.checked })}
                              className="rounded border-gray-300"
                            />
                            <span className="text-sm text-gray-700">Auto-snap de elementos</span>
                          </label>
                        </div>
                      </div>
                      {/* Grupo: Estilo do Container */}
                      <div>
                        <SectionHeader
                          title="Estilo e Aparência"
                          icon="🎨"
                          isExpanded={expandedContainerGroups.style}
                          onClick={() => toggleContainerGroup('style')}
                        />
                        {expandedContainerGroups.style && (
                          <div className="mt-2 pl-2">
                            <ContainerStyleTab
                              containerData={selectedNode.data.containerData || {}}
                              onUpdate={updateContainerData}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Grupo: Lanes (apenas para pools) */}
                {(selectedNode.data.containerData?.lanes || selectedNode.data.label === 'swimlane') && (
                  <div>
                    <SectionHeader
                      title="Configuração de Lanes"
                      icon="🏊‍♀️"
                      isExpanded={expandedContainerGroups.lanes}
                      onClick={() => toggleContainerGroup('lanes')}
                    />
                    {expandedContainerGroups.lanes && (
                      <div className="mt-2 pl-2">
                        {/* Placeholder para ContainerLanesTab com exemplo de uso */}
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
                                const currentLanes = selectedNode.data.containerData?.lanes || [];
                                const newLane = {
                                  id: `lane-${Date.now()}`,
                                  title: `Lane ${currentLanes.length + 1}`,
                                  containedNodes: []
                                };
                                updateContainerData({ 
                                  lanes: [...currentLanes, newLane] 
                                });
                              }}
                              className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                            >
                              ➕ Adicionar Lane
                            </button>
                            {selectedNode.data.containerData?.lanes && (
                              <div className="text-xs text-gray-600">
                                Lanes atuais: {selectedNode.data.containerData.lanes.length}
                              </div>
                            )}
                          </div>
                        </div>
                        {/* Quando implementado, substituir por:
                        <ContainerLanesTab
                          containerData={selectedNode.data.containerData || {}}
                          onUpdate={updateContainerData}
                        />
                        */}
                      </div>
                    )}
                  </div>
                )}

                {/* Grupo: Conteúdo (apenas para listas) */}
                {selectedNode.data.containerData?.type === 'list' && (
                  <div>
                    <SectionHeader
                      title="Conteúdo da Lista"
                      icon="📝"
                      isExpanded={expandedContainerGroups.content}
                      onClick={() => toggleContainerGroup('content')}
                    />
                    {expandedContainerGroups.content && (
                      <div className="mt-2 pl-2">
                        {/* Placeholder para ContainerContentTab com exemplo de uso */}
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
                                const currentItems = selectedNode.data.containerData?.listItems || [];
                                const newItem = {
                                  id: `item-${Date.now()}`,
                                  text: `Item ${currentItems.length + 1}`,
                                  completed: false
                                };
                                updateContainerData({ 
                                  listItems: [...currentItems, newItem] 
                                });
                              }}
                              className="w-full px-3 py-2 bg-purple-500 text-white text-sm rounded hover:bg-purple-600"
                            >
                              ➕ Adicionar Item
                            </button>
                            {selectedNode.data.containerData?.listItems && (
                              <div className="text-xs text-gray-600">
                                Itens atuais: {selectedNode.data.containerData.listItems.length}
                              </div>
                            )}
                          </div>
                        </div>
                        {/* Quando implementado, substituir por:
                        <ContainerContentTab
                          containerData={selectedNode.data.containerData || {}}
                          onUpdate={updateContainerData}
                        />
                        */}
                      </div>
                    )}
                  </div>
                )}

                {/* Informações do Container */}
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
              </div>
            )}

            {/* ===== NÓ NORMAL SELECIONADO ===== */}
            {selectedNode && !isContainerSelected && (
              <div className="space-y-4">
                
                {/* Grupo: Templates */}
                <div>
                  <SectionHeader
                    title="Templates"
                    icon="🎭"
                    isExpanded={expandedNodeGroups.templates}
                    onClick={() => toggleNodeGroup('templates')}
                  />
                  {expandedNodeGroups.templates && (
                    <div className="mt-2 pl-2">
                      <CustomTemplateSystem
                        selectedNode={selectedNode}
                        selectedEdge={selectedEdge}
                        selectedNodes={selectedNodes}
                        selectedEdges={selectedEdges}
                        globalTemplate={globalTemplate}
                        showTemplateSuccess={showTemplateSuccess}
                        onCopyNodeTemplate={onCopyNodeTemplate}
                        onCopyEdgeTemplate={onCopyEdgeTemplate}
                        onApplyNodeTemplate={onApplyNodeTemplate}
                        onApplyEdgeTemplate={onApplyEdgeTemplate}
                        onClearTemplate={onClearTemplate}
                        currentNodeData={nodeData}
                        currentEdgeData={edgeData}
                      />
                    </div>
                  )}
                </div>

                {/* Grupo: Texto e Tipografia */}
                <div>
                  <SectionHeader
                    title="Texto e Tipografia"
                    icon="📝"
                    isExpanded={expandedNodeGroups.textTypography}
                    onClick={() => toggleNodeGroup('textTypography')}
                  />
                  {expandedNodeGroups.textTypography && (
                    <div className="mt-2 pl-2">
                      <TextTab nodeData={nodeData} updateNodeData={updateNodeData} />
                    </div>
                  )}
                </div>

                {/* Grupo: Aparência e Cores */}
                <div>
                  <SectionHeader
                    title="Aparência e Cores"
                    icon="🎨"
                    isExpanded={expandedNodeGroups.appearance}
                    onClick={() => toggleNodeGroup('appearance')}
                  />
                  {expandedNodeGroups.appearance && (
                    <div className="mt-2 pl-2">
                      <StyleTab nodeData={nodeData} updateNodeData={updateNodeData} />
                    </div>
                  )}
                </div>

                {/* Grupo: Dimensões e Layout */}
                <div>
                  <SectionHeader
                    title="Dimensões e Layout"
                    icon="📐"
                    isExpanded={expandedNodeGroups.dimensions}
                    onClick={() => toggleNodeGroup('dimensions')}
                  />
                  {expandedNodeGroups.dimensions && (
                    <div className="mt-2 pl-2">
                      <LayoutTab nodeData={nodeData} updateNodeData={updateNodeData} />
                    </div>
                  )}
                </div>

                {/* Grupo: Efeitos */}
                <div>
                  <SectionHeader
                    title="Efeitos"
                    icon="✨"
                    isExpanded={expandedNodeGroups.effects}
                    onClick={() => toggleNodeGroup('effects')}
                  />
                  {expandedNodeGroups.effects && (
                    <div className="mt-2 pl-2">
                      <EffectsTab nodeData={nodeData} updateNodeData={updateNodeData} />
                    </div>
                  )}
                </div>

                {/* Grupo: Ações e Interações */}
                <div>
                  <SectionHeader
                    title="Ações e Interações"
                    icon="⚡"
                    isExpanded={expandedNodeGroups.actions}
                    onClick={() => toggleNodeGroup('actions')}
                  />
                  {expandedNodeGroups.actions && (
                    <div className="mt-2 pl-2">
                      <InteractionsTab
                        selectedNode={selectedNode}
                        nodeData={nodeData}
                        updateNodeData={updateNodeData}
                        publishedFlows={publishedFlows}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===== CONEXÃO SELECIONADA ===== */}
            {selectedEdge && !selectedNode && (
              <div className="space-y-4">
                
                {/* Grupo: Templates */}
                <div>
                  <SectionHeader
                    title="Templates"
                    icon="🎭"
                    isExpanded={expandedEdgeGroups.templates}
                    onClick={() => toggleEdgeGroup('templates')}
                  />
                  {expandedEdgeGroups.templates && (
                    <div className="mt-2 pl-2">
                      <CustomTemplateSystem
                        selectedNode={selectedNode}
                        selectedEdge={selectedEdge}
                        selectedNodes={selectedNodes}
                        selectedEdges={selectedEdges}
                        globalTemplate={globalTemplate}
                        showTemplateSuccess={showTemplateSuccess}
                        onCopyNodeTemplate={onCopyNodeTemplate}
                        onCopyEdgeTemplate={onCopyEdgeTemplate}
                        onApplyNodeTemplate={onApplyNodeTemplate}
                        onApplyEdgeTemplate={onApplyEdgeTemplate}
                        onClearTemplate={onClearTemplate}
                        currentNodeData={nodeData}
                        currentEdgeData={edgeData}
                      />
                    </div>
                  )}
                </div>

                {/* Grupo: Texto da Conexão */}
                <div>
                  <SectionHeader
                    title="Texto da Conexão"
                    icon="📝"
                    isExpanded={expandedEdgeGroups.text}
                    onClick={() => toggleEdgeGroup('text')}
                  />
                  {expandedEdgeGroups.text && (
                    <div className="mt-2 pl-2 space-y-4">
                      {/* Texto da Conexão */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Texto da Conexão
                        </label>
                        <input
                          type="text"
                          value={edgeData.label || ''}
                          onChange={(e) => updateEdgeData({ label: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Digite o texto..."
                        />
                      </div>

                      {/* Cor do Texto */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Cor do Texto
                        </label>
                        <div className="flex items-center space-x-2 mb-2">
                          <input
                            type="color"
                            value={edgeData.labelColor}
                            onChange={(e) => updateEdgeData({ labelColor: e.target.value })}
                            className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            value={edgeData.labelColor}
                            onChange={(e) => updateEdgeData({ labelColor: e.target.value })}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Tamanho do Texto */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tamanho: {edgeData.labelSize || 14}px
                        </label>
                        <input
                          type="range"
                          min="10"
                          max="24"
                          value={edgeData.labelSize || 14}
                          onChange={(e) => updateEdgeData({ labelSize: parseInt(e.target.value) })}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      {/* Estilo do Texto */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Estilo do Texto
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => updateEdgeData({ labelBold: !edgeData.labelBold })}
                            className={`px-2 py-1 text-xs rounded font-bold ${
                              edgeData.labelBold ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            B
                          </button>
                          <button
                            onClick={() => updateEdgeData({ labelItalic: !edgeData.labelItalic })}
                            className={`px-2 py-1 text-xs rounded italic ${
                              edgeData.labelItalic ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            I
                          </button>
                          <button
                            onClick={() => updateEdgeData({ labelUnderline: !edgeData.labelUnderline })}
                            className={`px-2 py-1 text-xs rounded underline ${
                              edgeData.labelUnderline ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
                            }`}
                          >
                            U
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Grupo: Aparência da Conexão */}
                <div>
                  <SectionHeader
                    title="Aparência da Conexão"
                    icon="🎨"
                    isExpanded={expandedEdgeGroups.appearance}
                    onClick={() => toggleEdgeGroup('appearance')}
                  />
                  {expandedEdgeGroups.appearance && (
                    <div className="mt-2 pl-2 space-y-4">
                      {/* Cor da Linha */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Cor da Linha
                        </label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="color"
                            value={edgeData.color}
                            onChange={(e) => updateEdgeData({ color: e.target.value })}
                            className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            value={edgeData.color}
                            onChange={(e) => updateEdgeData({ color: e.target.value })}
                            className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
                          />
                        </div>
                      </div>

                      {/* Espessura da Linha */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Espessura: {edgeData.width}px
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="8"
                          value={edgeData.width}
                          onChange={(e) => updateEdgeData({ width: parseInt(e.target.value) })}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      {/* Estilo da Linha */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Estilo da Linha
                        </label>
                        <select
                          value={edgeData.style}
                          onChange={(e) => updateEdgeData({ style: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        >
                          <option value="solid">Sólida</option>
                          <option value="dashed">Tracejada</option>
                          <option value="dotted">Pontilhada</option>
                        </select>
                      </div>

                      {/* Opacidade */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Opacidade: {Math.round(edgeData.opacity * 100)}%
                        </label>
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.1"
                          value={edgeData.opacity}
                          onChange={(e) => updateEdgeData({ opacity: parseFloat(e.target.value) })}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      {/* Animação da Conexão */}
                      <div>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={edgeData.animated}
                            onChange={(e) => updateEdgeData({ animated: e.target.checked })}
                            className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                          />
                          <span className="text-sm text-gray-700">Animação da conexão</span>
                        </label>
                      </div>

                      {/* Tipo de Conexão */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tipo de Conexão
                        </label>
                        <select
                          value={edgeData.type || "smoothstep"}
                          onChange={(e) => updateEdgeData({ type: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                        >
                          <option value="smoothstep">Curva Suave</option>
                          <option value="straight">Linha Reta</option>
                          <option value="step">Degraus</option>
                          <option value="default">Curva Bezier</option>
                          <option value="simplebezier">Bezier Simples</option>
                        </select>
                      </div>

                      {/* Marcadores */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Marcadores
                        </label>
                        <div className="space-y-2">
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={edgeData.markerStart}
                              onChange={(e) => updateEdgeData({ markerStart: e.target.checked })}
                              className="rounded border-gray-300"
                            />
                            <span className="text-sm text-gray-700">Seta no início</span>
                          </label>
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={edgeData.markerEnd}
                              onChange={(e) => updateEdgeData({ markerEnd: e.target.checked })}
                              className="rounded border-gray-300"
                            />
                            <span className="text-sm text-gray-700">Seta no final</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Grupo: Comportamento */}
                <div>
                  <SectionHeader
                    title="Comportamento"
                    icon="⚙️"
                    isExpanded={expandedEdgeGroups.behavior}
                    onClick={() => toggleEdgeGroup('behavior')}
                  />
                  {expandedEdgeGroups.behavior && (
                    <div className="mt-2 pl-2 space-y-4">
                      {/* Controles de Comportamento */}
                      {edgeData.type !== "draggableStep" ? (
                        <button
                          onClick={() => updateEdgeData({ type: "draggableStep" })}
                          className="w-full px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 mb-2"
                        >
                          ⚡ Tornar Arrastável
                        </button>
                      ) : (
                        <div className="space-y-2">
                          <button
                            onClick={() => updateEdgeData({ type: "smoothstep" })}
                            className="w-full px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600"
                          >
                            📌 Tornar Estática
                          </button>
                          <div className="text-xs text-green-600 font-medium">
                            ✅ Conexão arrastável ativa
                          </div>
                        </div>
                      )}

                      {/* Informações da Conexão */}
                      <div>
                        <h5 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                          ℹ️ Informações
                        </h5>
                        <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded space-y-1">
                          <p><strong>ID:</strong> {selectedEdge.id}</p>
                          <p><strong>De:</strong> {selectedEdge.source} → <strong>Para:</strong> {selectedEdge.target}</p>
                          <p><strong>Tipo:</strong> {edgeData.type || "smoothstep"}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Grupo: Ações */}
                <div>
                  <SectionHeader
                    title="Ações"
                    icon="⚡"
                    isExpanded={expandedEdgeGroups.actions}
                    onClick={() => toggleEdgeGroup('actions')}
                  />
                  {expandedEdgeGroups.actions && (
                    <div className="mt-2 pl-2 space-y-2">
                      <button className="w-full px-3 py-2 bg-red-500 text-white text-sm rounded hover:bg-red-600">
                        🗑️ Excluir Conexão
                      </button>
                      <button className="w-full px-3 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600">
                        📋 Duplicar Conexão
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===== NENHUM ELEMENTO SELECIONADO ===== */}
            {!selectedNode && !selectedEdge && (
              <div className="text-center py-8">
                <div className="text-gray-400 text-4xl mb-4">🎨</div>
                <p className="text-sm text-gray-500 mb-2">
                  Selecione um elemento para editá-lo
                </p>
                <p className="text-xs text-gray-400">
                  Clique em um nó, container ou conexão para ver as opções de personalização
                </p>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};

export default SidebarContent;
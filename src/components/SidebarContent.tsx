// SidebarContent.tsx - Versão Accordion com Seções Colapsáveis
import React, { useState } from "react";
import type { Node, Edge } from "reactflow";
import { MarkerType } from "reactflow";
import CustomTemplateSystem from './CustomTemplateSystem';
import InteractionsTab from './InteractionsTab';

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
    files: true,     // Arquivos sempre visível inicialmente
    shapes: false,   // Formas fechado por padrão
    editing: false   // Edição fechado por padrão
  });

  // Estados para abas dentro da edição
  const [activeTab, setActiveTab] = useState("style");

  // Função para toggle de seções
  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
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

  // Presets de nós
  const nodePresets = [
    { name: "Processo", bg: "#3b82f6", border: "#1d4ed8", text: "#ffffff" },
    { name: "Decisão", bg: "#f59e0b", border: "#d97706", text: "#ffffff" },
    { name: "Início/Fim", bg: "#10b981", border: "#059669", text: "#ffffff" },
    { name: "Dados", bg: "#8b5cf6", border: "#7c3aed", text: "#ffffff" },
    { name: "Documento", bg: "#ef4444", border: "#dc2626", text: "#ffffff" },
    { name: "Banco de Dados", bg: "#06b6d4", border: "#0891b2", text: "#ffffff" },
  ];

  // Ícones comuns
  const commonIcons = ["📊", "💡", "⚙️", "📈", "🎯", "✓", "⚠️", "🚀", "📋", "🔄", "⭐", "🔒", "📁", "🌐", "💬", "📞"];

  // Cores predefinidas
  const presetColors = [
    "#ffffff", "#f3f4f6", "#e5e7eb", "#d1d5db", "#9ca3af", "#6b7280", "#374151", "#000000",
    "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16",
    "#fef3c7", "#dbeafe", "#dcfce7", "#fce7f3", "#e0e7ff", "#f3e8ff", "#cffafe", "#ecfdf5"
  ];

  // Função para drag and drop de formas
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData("application/reactflow", nodeType);
    event.dataTransfer.effectAllowed = "move";
  };

  // Função para aplicar preset
  const applyPreset = (preset: any) => {
    updateNodeData({
      backgroundColor: preset.bg,
      borderColor: preset.border,
      textColor: preset.text,
    });
  };

  // Componente de Header de Seção
  const SectionHeader = ({ 
    title, 
    icon, 
    isExpanded, 
    onClick, 
    badge = null 
  }: {
    title: string;
    icon: string;
    isExpanded: boolean;
    onClick: () => void;
    badge?: string | null;
  }) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between p-3 text-left transition-all duration-200 rounded-lg ${
        isExpanded 
          ? 'bg-blue-50 text-blue-700 border border-blue-200' 
          : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
      }`}
    >
      <div className="flex items-center space-x-2">
        <span className="text-lg">{icon}</span>
        <span className="font-semibold text-sm">{title}</span>
        {badge && (
          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">
            {badge}
          </span>
        )}
      </div>
      <span className={`text-sm transition-transform duration-200 ${
        isExpanded ? 'rotate-180' : 'rotate-0'
      }`}>
        ▼
      </span>
    </button>
  );

  // Componente de abas
  const TabButton = ({ id, label, icon, isActive, onClick }: any) => (
    <button
      onClick={() => onClick(id)}
      className={`py-2 px-3 text-xs font-medium border-b-2 transition-colors ${
        isActive
          ? 'border-blue-500 text-blue-600 bg-blue-50'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
      }`}
    >
      <span className="mr-1">{icon}</span>
      {label}
    </button>
  );

  // Componente de palete de cores
  const ColorPalette = ({ currentColor, onColorChange, label }: any) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <div className="flex items-center space-x-2 mb-2">
        <input
          type="color"
          value={currentColor}
          onChange={onColorChange}
          className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
        />
        <input
          type="text"
          value={currentColor}
          onChange={onColorChange}
          className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs font-mono"
        />
      </div>
      
      <div className="grid grid-cols-8 gap-1">
        {presetColors.map((color) => (
          <button
            key={color}
            onClick={() => onColorChange({ target: { value: color } })}
            className="w-6 h-6 border border-gray-300 rounded cursor-pointer hover:scale-110 transition-transform"
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-3 space-y-4">
      
      {/* ===== SEÇÃO 1: ARQUIVOS ===== */}
      <div>
        <SectionHeader
          title="Arquivos"
          icon="📁"
          isExpanded={expandedSections.files}
          onClick={() => toggleSection('files')}
          badge={`${fileData.nodes.length + fileData.edges.length}`}
        />
        
        {expandedSections.files && (
          <div className="mt-3 pl-4 pr-2 space-y-3 border-l-2 border-blue-100">
            {/* Subseção: Nome do Fluxograma */}
            <div>
              <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                📝 Identificação
              </h4>
              <input
                type="text"
                value={fileData.localFlowTitle}
                onChange={fileData.handleFlowTitleChange}
                placeholder="Digite o nome do fluxograma..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Subseção: Publicação */}
            <div>
              <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                📤 Publicação
              </h4>
              <button
                onClick={fileData.handlePublishFlow}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <span>📤</span>
                <span>Publicar Fluxograma</span>
              </button>
              
              {fileData.showPublishSuccess && (
                <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700 text-center">
                  ✅ Fluxograma publicado com sucesso!
                </div>
              )}
            </div>

            {/* Subseção: Status */}
            <div>
              <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                📊 Status
              </h4>
              <div className="text-xs text-gray-600 space-y-1 bg-gray-50 p-2 rounded">
                <p><strong>Elementos:</strong> {fileData.nodes.length} nó(s), {fileData.edges.length} conexão(ões)</p>
                <p><strong>Nome:</strong> {fileData.localFlowTitle.trim() || "Sem nome"}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===== SEÇÃO 2: FORMAS ===== */}
      <div>
        <SectionHeader
          title="Formas"
          icon="🎨"
          isExpanded={expandedSections.shapes}
          onClick={() => toggleSection('shapes')}
          badge="4"
        />
        
        {expandedSections.shapes && (
          <div className="mt-3 pl-4 pr-2 space-y-3 border-l-2 border-blue-100">
            {/* Subseção: Formas Básicas */}
            <div>
              <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                🔧 Formas Básicas
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "rectangle")}
                  draggable
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-blue-500">
                    <rect x="1" y="1" width="18" height="14" fill="none" stroke="currentColor" strokeWidth="2" rx="2"/>
                  </svg>
                  <span className="text-gray-700">Retângulo</span>
                </div>

                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "ellipse")}
                  draggable
                >
                  <svg width="20" height="16" viewBox="0 0 20 16" className="text-green-500">
                    <ellipse cx="10" cy="8" rx="9" ry="7" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Elipse</span>
                </div>

                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "circle")}
                  draggable
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" className="text-purple-500">
                    <circle cx="9" cy="9" r="8" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Círculo</span>
                </div>

                <div
                  className="p-3 bg-white border rounded text-center cursor-move hover:bg-gray-50 transition-colors text-xs flex flex-col items-center space-y-1"
                  onDragStart={(e) => onDragStart(e, "triangle")}
                  draggable
                >
                  <svg width="18" height="16" viewBox="0 0 18 16" className="text-orange-500">
                    <polygon points="9,1 17,15 1,15" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span className="text-gray-700">Triângulo</span>
                </div>
              </div>
            </div>

            {/* Subseção: Dica de Uso */}
            <div>
              <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                💡 Como Usar
              </h4>
              <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                Arraste as formas para o canvas para criar novos elementos
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===== SEÇÃO 3: EDIÇÃO ===== */}
      <div>
        <SectionHeader
          title={selectedNode ? "Editar Nó" : selectedEdge ? "Editar Conexão" : "Edição"}
          icon="✏️"
          isExpanded={expandedSections.editing}
          onClick={() => toggleSection('editing')}
          badge={selectedNode || selectedEdge ? "Ativo" : null}
        />
        
        {expandedSections.editing && (
          <div className="mt-3 pl-4 pr-2 border-l-2 border-blue-100">
            
            {/* ESTADO: NÓ SELECIONADO */}
            {selectedNode && (
              <div className="space-y-4">
                {/* Subseção: Sistema de Templates */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                    🎭 Templates
                  </h4>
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

                {/* Subseção: Abas de Edição */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                    🔧 Propriedades
                  </h4>
                  
                  {/* Abas para Nós */}
                  <div className="border-b border-gray-200 -mx-4 mb-4">
                    <nav className="flex px-4 overflow-x-auto">
                      <TabButton 
                        id="style" 
                        label="Estilo" 
                        icon="🎨" 
                        isActive={activeTab === "style"} 
                        onClick={setActiveTab}
                      />
                      <TabButton 
                        id="text" 
                        label="Texto" 
                        icon="📝" 
                        isActive={activeTab === "text"} 
                        onClick={setActiveTab}
                      />
                      <TabButton 
                        id="layout" 
                        label="Layout" 
                        icon="📐" 
                        isActive={activeTab === "layout"} 
                        onClick={setActiveTab}
                      />
                      <TabButton 
                        id="effects" 
                        label="Efeitos" 
                        icon="✨" 
                        isActive={activeTab === "effects"} 
                        onClick={setActiveTab}
                      />
                      <TabButton 
                        id="interactions" 
                        label="Interações" 
                        icon="🎯" 
                        isActive={activeTab === "interactions"} 
                        onClick={setActiveTab}
                      />
                    </nav>
                  </div>

                  {/* Conteúdo das abas */}
                  <div>
                    {activeTab === "style" && (
                      <div className="space-y-4">
                        {/* Templates Rápidos */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Templates Rápidos
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {nodePresets.map((preset) => (
                              <button
                                key={preset.name}
                                onClick={() => applyPreset(preset)}
                                className="p-2 text-xs border rounded hover:opacity-80 transition-opacity"
                                style={{ 
                                  backgroundColor: preset.bg, 
                                  borderColor: preset.border,
                                  color: preset.text 
                                }}
                              >
                                {preset.name}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Cor de Fundo */}
                        <ColorPalette 
                          currentColor={nodeData.backgroundColor}
                          onColorChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNodeData({ backgroundColor: e.target.value })}
                          label="Cor de Fundo"
                        />

                        {/* Cor da Borda */}
                        <ColorPalette 
                          currentColor={nodeData.borderColor}
                          onColorChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNodeData({ borderColor: e.target.value })}
                          label="Cor da Borda"
                        />

                        {/* Espessura da Borda */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Espessura da Borda: {nodeData.borderWidth}px
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="6"
                            value={nodeData.borderWidth}
                            onChange={(e) => updateNodeData({ borderWidth: parseInt(e.target.value) })}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>

                        {/* Arredondamento */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Arredondamento: {nodeData.borderRadius}px
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="20"
                            value={nodeData.borderRadius}
                            onChange={(e) => updateNodeData({ borderRadius: parseInt(e.target.value) })}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>

                        {/* Preview do Nó */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Preview
                          </label>
                          <div className="bg-gray-50 p-4 border rounded-md flex items-center justify-center">
                            <div
                              style={{
                                backgroundColor: nodeData.backgroundColor,
                                borderColor: nodeData.borderColor,
                                borderWidth: `${nodeData.borderWidth}px`,
                                borderStyle: 'solid',
                                borderRadius: nodeData.label === 'circle' ? '50%' : 
                                            nodeData.label === 'ellipse' ? '50%' : 
                                            `${nodeData.borderRadius}px`,
                                color: nodeData.textColor,
                                fontSize: `${nodeData.fontSize}px`,
                                fontFamily: nodeData.fontFamily,
                                fontWeight: nodeData.isBold ? 'bold' : 'normal',
                                fontStyle: nodeData.isItalic ? 'italic' : 'normal',
                                textDecoration: nodeData.isStrikethrough ? 'underline' : 'none',
                                padding: `${Math.round(nodeData.padding / 2)}px`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                minWidth: '80px',
                                minHeight: '40px',
                                maxWidth: '120px',
                                textAlign: 'center',
                                wordBreak: 'break-word',
                                boxShadow: nodeData.hasShadow ? 
                                  `0 2px 4px rgba(0, 0, 0, ${nodeData.shadowOpacity})` : 'none',
                                opacity: nodeData.nodeOpacity,
                                // Ajuste para triângulo
                                ...(nodeData.label === 'triangle' && {
                                  clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                                  borderRadius: 0,
                                  minHeight: '60px'
                                })
                              }}
                            >
                              <span>
                                {nodeData.selectedIcon && (
                                  <span style={{ marginRight: nodeData.selectedIcon ? '4px' : '0' }}>
                                    {nodeData.selectedIcon}
                                  </span>
                                )}
                                {nodeData.text || 'Preview'}
                              </span>
                            </div>
                          </div>
                          
                          <div className="text-xs text-gray-500 mt-2 text-center">
                            Forma: {nodeData.label} • Opacidade: {Math.round(nodeData.nodeOpacity * 100)}%
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ABA TEXTO */}
                    {activeTab === "text" && (
                      <div className="space-y-4">
                        {/* Campo de Texto */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Texto
                          </label>
                          <input
                            type="text"
                            value={nodeData.text}
                            onChange={(e) => updateNodeData({ text: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Digite o texto..."
                          />
                        </div>

                        {/* Ícone/Emoji */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Ícone/Emoji
                          </label>
                          <div className="grid grid-cols-8 gap-1 mb-2">
                            {commonIcons.map((icon) => (
                              <button
                                key={icon}
                                onClick={() => updateNodeData({ selectedIcon: icon })}
                                className={`p-1 text-sm border rounded hover:bg-gray-50 ${
                                  nodeData.selectedIcon === icon ? 'bg-blue-100 border-blue-400' : 'border-gray-300'
                                }`}
                              >
                                {icon}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={nodeData.selectedIcon}
                            onChange={(e) => updateNodeData({ selectedIcon: e.target.value })}
                            placeholder="Ou digite um emoji/ícone"
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          />
                        </div>

                        {/* Cor do Texto */}
                        <ColorPalette 
                          currentColor={nodeData.textColor}
                          onColorChange={(e: React.ChangeEvent<HTMLInputElement>) => updateNodeData({ textColor: e.target.value })}
                          label="Cor do Texto"
                        />

                        {/* Tamanho da Fonte */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Tamanho da Fonte: {nodeData.fontSize}px
                          </label>
                          <input
                            type="range"
                            min="10"
                            max="24"
                            value={nodeData.fontSize}
                            onChange={(e) => updateNodeData({ fontSize: parseInt(e.target.value) })}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>

                        {/* Família da Fonte */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Família da Fonte
                          </label>
                          <select
                            value={nodeData.fontFamily}
                            onChange={(e) => updateNodeData({ fontFamily: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                          >
                            <option value="Inter">Inter</option>
                            <option value="Arial">Arial</option>
                            <option value="Helvetica">Helvetica</option>
                            <option value="Times New Roman">Times New Roman</option>
                            <option value="Courier New">Courier New</option>
                            <option value="Georgia">Georgia</option>
                          </select>
                        </div>

                        {/* Alinhamento do Texto */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Alinhamento do Texto
                          </label>
                          <div className="flex gap-1">
                            {[
                              { value: "left", icon: "⬅️", label: "Esquerda" },
                              { value: "center", icon: "⬌", label: "Centro" },
                              { value: "right", icon: "➡️", label: "Direita" }
                            ].map((align) => (
                              <button
                                key={align.value}
                                onClick={() => updateNodeData({ textAlign: align.value })}
                                className={`flex-1 px-2 py-2 text-xs border rounded transition-colors ${
                                  nodeData.textAlign === align.value 
                                    ? 'bg-blue-500 text-white border-blue-500' 
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                }`}
                                title={align.label}
                              >
                                {align.icon}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Formatação de Texto */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Formatação
                          </label>
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateNodeData({ isBold: !nodeData.isBold })}
                              className={`px-3 py-2 text-sm font-bold border rounded transition-colors ${
                                nodeData.isBold 
                                  ? 'bg-blue-500 text-white border-blue-500' 
                                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                              }`}
                              title="Negrito"
                            >
                              <strong>B</strong>
                            </button>
                            <button
                              onClick={() => updateNodeData({ isItalic: !nodeData.isItalic })}
                              className={`px-3 py-2 text-sm italic border rounded transition-colors ${
                                nodeData.isItalic 
                                  ? 'bg-blue-500 text-white border-blue-500' 
                                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                              }`}
                              title="Itálico"
                            >
                              <em>I</em>
                            </button>
                            <button
                              onClick={() => updateNodeData({ isStrikethrough: !nodeData.isStrikethrough })}
                              className={`px-3 py-2 text-sm border rounded transition-colors ${
                                nodeData.isStrikethrough 
                                  ? 'bg-blue-500 text-white border-blue-500' 
                                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                              }`}
                              title="Sublinhado"
                            >
                              <span style={{ textDecoration: 'underline' }}>U</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ABA LAYOUT */}
                    {activeTab === "layout" && (
                      <div className="space-y-4">
                        {/* Largura */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Largura
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              value={nodeData.nodeWidth === "auto" ? "" : nodeData.nodeWidth}
                              onChange={(e) => updateNodeData({ nodeWidth: e.target.value || "auto" })}
                              placeholder="Auto"
                              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                            />
                            <button
                              onClick={() => updateNodeData({ nodeWidth: "auto" })}
                              className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
                            >
                              Auto
                            </button>
                          </div>
                        </div>

                        {/* Altura */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Altura
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              value={nodeData.nodeHeight === "auto" ? "" : nodeData.nodeHeight}
                              onChange={(e) => updateNodeData({ nodeHeight: e.target.value || "auto" })}
                              placeholder="Auto"
                              className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                            />
                            <button
                              onClick={() => updateNodeData({ nodeHeight: "auto" })}
                              className="px-3 py-1 text-sm bg-gray-200 rounded hover:bg-gray-300"
                            >
                              Auto
                            </button>
                          </div>
                        </div>

                        {/* Espaçamento Interno */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Espaçamento Interno: {nodeData.padding}px
                          </label>
                          <input
                            type="range"
                            min="8"
                            max="32"
                            value={nodeData.padding}
                            onChange={(e) => updateNodeData({ padding: parseInt(e.target.value) })}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          />
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>8px</span>
                            <span>32px</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ABA EFEITOS */}
                    {activeTab === "effects" && (
                      <div className="space-y-4">
                        {/* Opacidade do Nó */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Opacidade: {Math.round(nodeData.nodeOpacity * 100)}%
                          </label>
                          <input
                            type="range"
                            min="0.1"
                            max="1"
                            step="0.05"
                            value={nodeData.nodeOpacity}
                            onChange={(e) => updateNodeData({ nodeOpacity: parseFloat(e.target.value) })}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                          />
                          <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>10%</span>
                            <span>100%</span>
                          </div>
                        </div>

                        {/* Sombra */}
                        <div>
                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={nodeData.hasShadow}
                              onChange={(e) => updateNodeData({ hasShadow: e.target.checked })}
                              className="w-4 h-4 text-blue-600"
                            />
                            <span className="text-sm font-medium text-gray-700">Sombra</span>
                          </label>
                          
                          {nodeData.hasShadow && (
                            <div className="mt-2">
                              <label className="block text-sm text-gray-600 mb-1">
                                Intensidade: {Math.round(nodeData.shadowOpacity * 100)}%
                              </label>
                              <input
                                type="range"
                                min="0"
                                max="0.5"
                                step="0.05"
                                value={nodeData.shadowOpacity}
                                onChange={(e) => updateNodeData({ shadowOpacity: parseFloat(e.target.value) })}
                                className="w-full h-2 bg-gray-200 rounded-lg"
                              />
                              <div className="flex justify-between text-xs text-gray-500 mt-1">
                                <span>0%</span>
                                <span>50%</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ABA INTERAÇÕES */}
                    {activeTab === "interactions" && (
                      <InteractionsTab
                        selectedNode={selectedNode}
                        nodeData={nodeData}
                        updateNodeData={updateNodeData}
                        publishedFlows={publishedFlows}
                      />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ESTADO: EDGE SELECIONADO */}
            {selectedEdge && !selectedNode && (
              <div className="space-y-4">
                {/* Subseção: Sistema de Templates para Edges */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                    🎭 Templates
                  </h4>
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

                {/* Subseção: Propriedades da Conexão */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
                    🔗 Propriedades da Conexão
                  </h4>
                  
                  <div className="space-y-4">
                    {/* Texto da Conexão */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Texto da Conexão
                      </label>
                      <input
                        type="text"
                        value={edgeData.label}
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

                    {/* Formatação do Texto */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Formatação do Texto
                      </label>
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateEdgeData({ labelBold: !edgeData.labelBold })}
                          className={`px-3 py-2 text-sm font-bold border rounded transition-colors ${
                            edgeData.labelBold 
                              ? 'bg-blue-500 text-white border-blue-500' 
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                          title="Negrito"
                        >
                          <strong>B</strong>
                        </button>
                        <button
                          onClick={() => updateEdgeData({ labelItalic: !edgeData.labelItalic })}
                          className={`px-3 py-2 text-sm italic border rounded transition-colors ${
                            edgeData.labelItalic 
                              ? 'bg-blue-500 text-white border-blue-500' 
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                          title="Itálico"
                        >
                          <em>I</em>
                        </button>
                        <button
                          onClick={() => updateEdgeData({ labelUnderline: !edgeData.labelUnderline })}
                          className={`px-3 py-2 text-sm border rounded transition-colors ${
                            edgeData.labelUnderline 
                              ? 'bg-blue-500 text-white border-blue-500' 
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                          title="Sublinhado"
                        >
                          <span style={{ textDecoration: 'underline' }}>U</span>
                        </button>
                      </div>
                    </div>

                    {/* Cor da Linha */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cor da Linha
                      </label>
                      <div className="flex items-center space-x-2 mb-2">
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
                      
                      <div className="grid grid-cols-6 gap-1">
                        {presetColors.slice(0, 12).map((color) => (
                          <button
                            key={color}
                            onClick={() => updateEdgeData({ color })}
                            className="w-6 h-6 border border-gray-300 rounded cursor-pointer hover:scale-110 transition-transform"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Espessura */}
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

                    {/* Tipo de Conexão */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tipo de Conexão
                      </label>
                      <select
                        value={edgeData.type}
                        onChange={(e) => updateEdgeData({ type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                      >
                        <option value="smoothstep">Suave (SmoothStep)</option>
                        <option value="straight">Reta</option>
                        <option value="step">Degraus</option>
                        <option value="default">Bezier</option>
                        <option value="simplebezier">Bezier Simples</option>
                      </select>
                    </div>

                    {/* Animação */}
                    <div>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={edgeData.animated}
                          onChange={(e) => updateEdgeData({ animated: e.target.checked })}
                          className="w-4 h-4 text-blue-600"
                        />
                        <span className="text-sm font-medium text-gray-700">
                          Animação da linha
                        </span>
                      </label>
                    </div>

                    {/* Tipo de Seta */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tipo de Seta
                      </label>
                      <select
                        value={edgeData.arrowType}
                        onChange={(e) => {
                          const newType = e.target.value as MarkerType | "none";
                          updateEdgeData({ 
                            arrowType: newType,
                            hasStartArrow: newType === "none" ? false : edgeData.hasStartArrow
                          });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                      >
                        <option value={MarkerType.ArrowClosed}>Seta Fechada</option>
                        <option value="none">Sem Seta</option>
                      </select>
                    </div>

                    {/* Tamanho da Seta */}
                    {edgeData.arrowType !== "none" && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Tamanho da Seta: {edgeData.arrowSize}px
                        </label>
                        <input
                          type="range"
                          min="10"
                          max="40"
                          value={edgeData.arrowSize}
                          onChange={(e) => updateEdgeData({ arrowSize: parseInt(e.target.value) })}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    )}

                    {/* Seta Dupla */}
                    {edgeData.arrowType !== "none" && (
                      <div>
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={edgeData.hasStartArrow}
                            onChange={(e) => {
                              if (edgeData.arrowType === "none") return;
                              updateEdgeData({ hasStartArrow: e.target.checked });
                            }}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            Seta dupla (início e fim)
                          </span>
                        </label>
                      </div>
                    )}

                    {/* Preview da Linha */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preview
                      </label>
                      <div className="bg-white p-4 border rounded-md">
                        <svg width="100%" height="60">
                          <defs>
                            {edgeData.arrowType === MarkerType.ArrowClosed && (
                              <marker
                                id="arrowEnd"
                                markerWidth={edgeData.arrowSize}
                                markerHeight={edgeData.arrowSize}
                                refX={edgeData.arrowSize - 2}
                                refY={edgeData.arrowSize / 2}
                                orient="auto"
                                markerUnits="strokeWidth"
                              >
                                <polygon
                                  points={`0,0 0,${edgeData.arrowSize} ${edgeData.arrowSize},${edgeData.arrowSize / 2}`}
                                  fill={edgeData.color}
                                  fillOpacity={edgeData.opacity}
                                />
                              </marker>
                            )}
                            {edgeData.hasStartArrow && edgeData.arrowType === MarkerType.ArrowClosed && (
                              <marker
                                id="arrowStart"
                                markerWidth={edgeData.arrowSize}
                                markerHeight={edgeData.arrowSize}
                                refX="2"
                                refY={edgeData.arrowSize / 2}
                                orient="auto"
                                markerUnits="strokeWidth"
                              >
                                <polygon
                                  points={`${edgeData.arrowSize},0 ${edgeData.arrowSize},${edgeData.arrowSize} 0,${edgeData.arrowSize / 2}`}
                                  fill={edgeData.color}
                                  fillOpacity={edgeData.opacity}
                                />
                              </marker>
                            )}
                          </defs>
                          
                          <line
                            x1="15"
                            y1="30"
                            x2="85%"
                            y2="30"
                            stroke={edgeData.color}
                            strokeWidth={edgeData.width}
                            strokeOpacity={edgeData.opacity}
                            strokeDasharray={
                              edgeData.style === "dashed" ? "5,5" : 
                              edgeData.style === "dotted" ? "2,2" : "none"
                            }
                            markerEnd={edgeData.arrowType !== "none" ? "url(#arrowEnd)" : "none"}
                            markerStart={edgeData.hasStartArrow && edgeData.arrowType !== "none" ? "url(#arrowStart)" : "none"}
                          />
                          
                          {edgeData.label && (
                            <text
                              x="50%"
                              y="20"
                              textAnchor="middle"
                              fontSize="12"
                              fill={edgeData.labelColor}
                              fillOpacity={edgeData.opacity}
                              fontWeight={edgeData.labelBold ? 'bold' : 'normal'}
                              fontStyle={edgeData.labelItalic ? 'italic' : 'normal'}
                              textDecoration={edgeData.labelUnderline ? 'underline' : 'none'}
                            >
                              {edgeData.label}
                            </text>
                          )}
                          
                          {edgeData.animated && (
                            <circle
                              cx="15"
                              cy="30"
                              r="2"
                              fill={edgeData.color}
                              fillOpacity={edgeData.opacity}
                            >
                              <animateTransform
                                attributeName="transform"
                                type="translate"
                                values="0,0; 75,0; 0,0"
                                dur="2s"
                                repeatCount="indefinite"
                              />
                            </circle>
                          )}
                        </svg>
                        
                        <div className="text-xs text-gray-500 mt-2 text-center">
                          {edgeData.type === "smoothstep" && "Linha com curvas suaves"}
                          {edgeData.type === "straight" && "Linha reta"}
                          {edgeData.type === "step" && "Linha em degraus"}
                          {edgeData.type === "default" && "Curva Bezier"}
                          {edgeData.type === "simplebezier" && "Curva Bezier simples"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subseção: Informações da Conexão */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                    ℹ️ Informações
                  </h4>
                  <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded space-y-1">
                    <p><strong>ID:</strong> {selectedEdge.id}</p>
                    <p><strong>De:</strong> {selectedEdge.source} → <strong>Para:</strong> {selectedEdge.target}</p>
                    <p><strong>Tipo:</strong> {selectedEdge.type || "smoothstep"}</p>
                  </div>
                </div>
              </div>
            )}

            {/* ESTADO VAZIO */}
            {!selectedNode && !selectedEdge && (
              <div className="text-center py-8">
                <div className="text-gray-400 text-4xl mb-4">🎨</div>
                <p className="text-sm text-gray-500 mb-2">
                  Selecione um elemento para editá-lo
                </p>
                <p className="text-xs text-gray-400">
                  Clique em um nó ou conexão para ver as opções de personalização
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
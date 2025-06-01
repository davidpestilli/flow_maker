import React, { useState } from 'react';
import type { Node, Edge } from 'reactflow';

interface CustomTemplateSystemProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes?: Node[];
  selectedEdges?: Edge[];
  onUpdateNode: (nodeId: string, updates: any) => void;
  onUpdateEdge: (edgeId: string, updates: any) => void;
  onUpdateMultipleNodes?: (nodeIds: string[], updates: any) => void;
  onUpdateMultipleEdges?: (edgeIds: string[], updates: any) => void;
}

const CustomTemplateSystem = ({
  selectedNode,
  selectedEdge,
  selectedNodes = [],
  selectedEdges = [],
  onUpdateNode,
  onUpdateEdge,
  onUpdateMultipleNodes,
  onUpdateMultipleEdges
}: CustomTemplateSystemProps) => {
  const [template, setTemplate] = useState<any>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Função para copiar template de nó
  const copyNodeTemplate = () => {
    if (!selectedNode) return;

    const nodeTemplate = {
      type: 'node',
      data: {
        // Propriedades de estilo
        backgroundColor: selectedNode.data.backgroundColor,
        borderColor: selectedNode.data.borderColor,
        borderWidth: selectedNode.data.borderWidth,
        borderRadius: selectedNode.data.borderRadius,
        
        // Propriedades de texto
        textColor: selectedNode.data.textColor,
        fontSize: selectedNode.data.fontSize,
        fontFamily: selectedNode.data.fontFamily,
        textAlign: selectedNode.data.textAlign,
        isBold: selectedNode.data.isBold,
        isItalic: selectedNode.data.isItalic,
        isStrikethrough: selectedNode.data.isStrikethrough,
        
        // Propriedades de layout
        nodeWidth: selectedNode.data.nodeWidth,
        nodeHeight: selectedNode.data.nodeHeight,
        padding: selectedNode.data.padding,
        
        // Propriedades de efeitos
        hasShadow: selectedNode.data.hasShadow,
        shadowOpacity: selectedNode.data.shadowOpacity,
        nodeOpacity: selectedNode.data.nodeOpacity,
        
        // Ícone
        selectedIcon: selectedNode.data.selectedIcon,
      },
      sourceNodeId: selectedNode.id
    };

    setTemplate(nodeTemplate);
    
    // Mostrar feedback visual
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  // Função para copiar template de edge
  const copyEdgeTemplate = () => {
    if (!selectedEdge) return;

    const edgeTemplate = {
      type: 'edge',
      data: {
        // Propriedades de estilo
        color: selectedEdge.style?.stroke || '#374151',
        width: selectedEdge.style?.strokeWidth || 2,
        style: selectedEdge.style?.strokeDasharray ? 
          (selectedEdge.style.strokeDasharray === "2,2" ? "dotted" : "dashed") : "solid",
        opacity: selectedEdge.style?.opacity || 1,
        
        // Propriedades de comportamento
        type: selectedEdge.type || 'smoothstep',
        animated: selectedEdge.animated || false,
        
        // Propriedades de texto
        label: selectedEdge.label || '',
        labelColor: selectedEdge.labelStyle?.fill || '#374151',
        
        // Propriedades de setas
        markerEnd: selectedEdge.markerEnd,
        markerStart: selectedEdge.markerStart,
      },
      sourceEdgeId: selectedEdge.id
    };

    setTemplate(edgeTemplate);
    
    // Mostrar feedback visual
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2000);
  };

  // Função para aplicar template em nó
  const applyNodeTemplate = () => {
    if (!template || template.type !== 'node') return;

    // Se há múltiplos nós selecionados
    if (selectedNodes.length > 1 && onUpdateMultipleNodes) {
      const nodeIds = selectedNodes.map(node => node.id);
      onUpdateMultipleNodes(nodeIds, template.data);
    }
    // Se há um nó único selecionado
    else if (selectedNode) {
      onUpdateNode(selectedNode.id, template.data);
    }

    // Mostrar feedback visual
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 1500);
  };

  // Função para aplicar template em edge
  const applyEdgeTemplate = () => {
    if (!template || template.type !== 'edge') return;

    const edgeUpdates: any = {
      style: {
        stroke: template.data.color,
        strokeWidth: template.data.width,
        opacity: template.data.opacity,
      },
      type: template.data.type,
      animated: template.data.animated,
    };

    // Adicionar strokeDasharray baseado no estilo
    if (template.data.style === "dashed") {
      edgeUpdates.style.strokeDasharray = "5,5";
    } else if (template.data.style === "dotted") {
      edgeUpdates.style.strokeDasharray = "2,2";
    }

    // Adicionar label se existir
    if (template.data.label) {
      edgeUpdates.label = template.data.label;
      edgeUpdates.labelStyle = { fill: template.data.labelColor };
    }

    // Adicionar markers
    if (template.data.markerEnd) {
      edgeUpdates.markerEnd = {
        ...template.data.markerEnd,
        color: template.data.color
      };
    }

    if (template.data.markerStart) {
      edgeUpdates.markerStart = {
        ...template.data.markerStart,
        color: template.data.color
      };
    }

    // Se há múltiplos edges selecionados
    if (selectedEdges.length > 1 && onUpdateMultipleEdges) {
      const edgeIds = selectedEdges.map(edge => edge.id);
      onUpdateMultipleEdges(edgeIds, edgeUpdates);
    }
    // Se há um edge único selecionado
    else if (selectedEdge) {
      onUpdateEdge(selectedEdge.id, edgeUpdates);
    }

    // Mostrar feedback visual
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 1500);
  };

  // Limpar template
  const clearTemplate = () => {
    setTemplate(null);
  };

  // Verificar se há template disponível
  const hasNodeTemplate = template && template.type === 'node';
  const hasEdgeTemplate = template && template.type === 'edge';

  // Verificar se pode aplicar template de nó
  const canApplyNodeTemplate = hasNodeTemplate && (selectedNode || selectedNodes.length > 0);
  
  // Verificar se pode aplicar template de edge
  const canApplyEdgeTemplate = hasEdgeTemplate && (selectedEdge || selectedEdges.length > 0);

  return (
    <div className="border rounded-lg p-3 bg-gray-50">
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-gray-700">
          🎨 Template Personalizado
        </label>
        {(hasNodeTemplate || hasEdgeTemplate) && (
          <button
            onClick={clearTemplate}
            className="text-xs text-red-600 hover:text-red-800 hover:bg-red-50 px-2 py-1 rounded"
            title="Limpar template"
          >
            ✕
          </button>
        )}
      </div>

      {/* Seção de Nós */}
      {(selectedNode || selectedNodes.length > 0) && (
        <div className="mb-3">
          <div className="flex gap-2 mb-2">
            <button
              onClick={copyNodeTemplate}
              disabled={!selectedNode}
              className="flex-1 px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              title={selectedNode ? "Copiar estilo deste nó" : "Selecione um nó para copiar"}
            >
              📋 Copiar Nó
            </button>
            
            {canApplyNodeTemplate && (
              <button
                onClick={applyNodeTemplate}
                className="flex-1 px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors animate-pulse"
                title={selectedNodes.length > 1 ? 
                  `Aplicar template em ${selectedNodes.length} nós` : 
                  "Aplicar template no nó selecionado"}
              >
                ✨ Apply {selectedNodes.length > 1 ? `(${selectedNodes.length})` : ''}
              </button>
            )}
          </div>
          
          {hasNodeTemplate && (
            <div className="text-xs text-gray-600 bg-white p-2 rounded border">
              <div className="flex items-center justify-between">
                <span>📄 Template de Nó Copiado</span>
                <div 
                  className="w-4 h-4 border rounded" 
                  style={{ 
                    backgroundColor: template.data.backgroundColor,
                    borderColor: template.data.borderColor 
                  }}
                />
              </div>
              {canApplyNodeTemplate && (
                <div className="mt-1 text-green-600 font-medium">
                  ✓ Pronto para aplicar
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Seção de Edges */}
      {(selectedEdge || selectedEdges.length > 0) && (
        <div>
          <div className="flex gap-2 mb-2">
            <button
              onClick={copyEdgeTemplate}
              disabled={!selectedEdge}
              className="flex-1 px-2 py-1 text-xs bg-purple-500 text-white rounded hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              title={selectedEdge ? "Copiar estilo desta conexão" : "Selecione uma conexão para copiar"}
            >
              📋 Copiar Conexão
            </button>
            
            {canApplyEdgeTemplate && (
              <button
                onClick={applyEdgeTemplate}
                className="flex-1 px-2 py-1 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors animate-pulse"
                title={selectedEdges.length > 1 ? 
                  `Aplicar template em ${selectedEdges.length} conexões` : 
                  "Aplicar template na conexão selecionada"}
              >
                ✨ Apply {selectedEdges.length > 1 ? `(${selectedEdges.length})` : ''}
              </button>
            )}
          </div>
          
          {hasEdgeTemplate && (
            <div className="text-xs text-gray-600 bg-white p-2 rounded border">
              <div className="flex items-center justify-between">
                <span>🔗 Template de Conexão Copiado</span>
                <div 
                  className="w-8 h-1 rounded" 
                  style={{ 
                    backgroundColor: template.data.color,
                    opacity: template.data.opacity 
                  }}
                />
              </div>
              {canApplyEdgeTemplate && (
                <div className="mt-1 text-green-600 font-medium">
                  ✓ Pronto para aplicar
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Feedback de sucesso */}
      {showSuccess && (
        <div className="mt-2 p-2 bg-green-100 border border-green-300 rounded text-xs text-green-800 text-center animate-fade-in">
          ✅ Template aplicado com sucesso!
        </div>
      )}

      {/* Instruções quando não há elementos selecionados */}
      {!selectedNode && !selectedEdge && selectedNodes.length === 0 && selectedEdges.length === 0 && (
        <div className="text-xs text-gray-500 text-center py-2">
          Selecione um elemento para usar templates
        </div>
      )}
    </div>
  );
};

export default CustomTemplateSystem;
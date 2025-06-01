import React, { useState, useEffect } from "react";
import { MarkerType } from "reactflow";

// Tipos para o sistema de custom template
interface CustomTemplate {
  type: 'node' | 'edge';
  data: any;
  preview: {
    name: string;
    description: string;
    visual: any;
  };
  createdAt: Date;
}

interface CustomTemplateSystemProps {
  selectedNode?: any;
  selectedEdge?: any;
  selectedNodes?: any[]; // Para seleção múltipla
  selectedEdges?: any[]; // Para seleção múltipla
  onUpdateNode: (nodeId: string, updates: any) => void;
  onUpdateEdge: (edgeId: string, updates: any) => void;
  onUpdateMultipleNodes?: (nodeIds: string[], updates: any) => void;
  onUpdateMultipleEdges?: (edgeIds: string[], updates: any) => void;
}

const CustomTemplateSystem: React.FC<CustomTemplateSystemProps> = ({
  selectedNode,
  selectedEdge,
  selectedNodes = [],
  selectedEdges = [],
  onUpdateNode,
  onUpdateEdge,
  onUpdateMultipleNodes,
  onUpdateMultipleEdges,
}) => {
  const [customTemplate, setCustomTemplate] = useState<CustomTemplate | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [showCompatibilityWarning, setShowCompatibilityWarning] = useState(false);

  // Limpar template ao recarregar página
  useEffect(() => {
    const handleBeforeUnload = () => {
      setCustomTemplate(null);
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Função para mostrar feedback temporário
  const showFeedback = (message: string, duration = 3000) => {
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(null), duration);
  };

  // Função para copiar template do nó
  const copyNodeTemplate = () => {
    if (!selectedNode) return;
    
    const nodeData = {
      // Texto e Tipografia
      text: selectedNode.data.text,
      textColor: selectedNode.data.textColor,
      fontSize: selectedNode.data.fontSize,
      fontFamily: selectedNode.data.fontFamily,
      textAlign: selectedNode.data.textAlign,
      isBold: selectedNode.data.isBold,
      isItalic: selectedNode.data.isItalic,
      isStrikethrough: selectedNode.data.isStrikethrough,
      selectedIcon: selectedNode.data.selectedIcon,
      
      // Cores e Estilo
      backgroundColor: selectedNode.data.backgroundColor,
      borderColor: selectedNode.data.borderColor,
      borderWidth: selectedNode.data.borderWidth,
      borderRadius: selectedNode.data.borderRadius,
      
      // Layout e Dimensões
      nodeWidth: selectedNode.data.nodeWidth,
      nodeHeight: selectedNode.data.nodeHeight,
      padding: selectedNode.data.padding,
      
      // Efeitos
      hasShadow: selectedNode.data.hasShadow,
      shadowOpacity: selectedNode.data.shadowOpacity,
      nodeOpacity: selectedNode.data.nodeOpacity,
    };

    const template: CustomTemplate = {
      type: 'node',
      data: nodeData,
      preview: {
        name: `Nó ${selectedNode.data.label || 'Personalizado'}`,
        description: selectedNode.data.text || selectedNode.data.label || 'Sem texto',
        visual: {
          backgroundColor: nodeData.backgroundColor,
          borderColor: nodeData.borderColor,
          textColor: nodeData.textColor,
          shape: selectedNode.data.label,
          icon: nodeData.selectedIcon,
        }
      },
      createdAt: new Date()
    };

    setCustomTemplate(template);
    setShowCompatibilityWarning(false);
    showFeedback(`Template de nó copiado: "${template.preview.description}"`);
  };

  // Função para copiar template da conexão
  const copyEdgeTemplate = () => {
    if (!selectedEdge) return;
    
    const edgeData = {
      // Texto
      label: selectedEdge.label,
      labelColor: selectedEdge.labelStyle?.fill,
      
      // Linha
      color: selectedEdge.style?.stroke,
      width: selectedEdge.style?.strokeWidth,
      style: selectedEdge.style?.strokeDasharray ? 
        (selectedEdge.style.strokeDasharray === "2,2" ? "dotted" : "dashed") : "solid",
      opacity: selectedEdge.style?.opacity,
      type: selectedEdge.type,
      animated: selectedEdge.animated,
      
      // Setas
      markerEnd: selectedEdge.markerEnd,
      markerStart: selectedEdge.markerStart,
      arrowType: selectedEdge.markerEnd?.type,
      arrowSize: selectedEdge.markerEnd?.width,
      hasStartArrow: !!selectedEdge.markerStart,
    };

    const template: CustomTemplate = {
      type: 'edge',
      data: edgeData,
      preview: {
        name: 'Conexão Personalizada',
        description: edgeData.label || `Linha ${edgeData.style} ${edgeData.color}`,
        visual: {
          color: edgeData.color,
          width: edgeData.width,
          style: edgeData.style,
          hasArrow: !!edgeData.markerEnd,
          animated: edgeData.animated,
        }
      },
      createdAt: new Date()
    };

    setCustomTemplate(template);
    setShowCompatibilityWarning(false);
    showFeedback(`Template de conexão copiado: "${template.preview.description}"`);
  };

  // Função para aplicar template
  const applyCustomTemplate = () => {
    if (!customTemplate) return;

    // Verificar se há elementos selecionados
    const hasSelectedNodes = selectedNode || selectedNodes.length > 0;
    const hasSelectedEdges = selectedEdge || selectedEdges.length > 0;
    
    if (!hasSelectedNodes && !hasSelectedEdges) {
      showFeedback("Selecione um elemento para aplicar o template", 4000);
      return;
    }

    // Verificar compatibilidade
    if (customTemplate.type === 'node') {
      // Template de nó, verificar se seleção é compatível
      if (hasSelectedEdges && !hasSelectedNodes) {
        setShowCompatibilityWarning(true);
        return;
      }

      // Aplicar a nós
      let appliedCount = 0;
      
      if (selectedNode) {
        onUpdateNode(selectedNode.id, customTemplate.data);
        appliedCount = 1;
      }
      
      if (selectedNodes.length > 0 && onUpdateMultipleNodes) {
        selectedNodes.forEach(node => {
          onUpdateNode(node.id, customTemplate.data);
        });
        appliedCount = selectedNodes.length;
      }

      showFeedback(`Template aplicado a ${appliedCount} nó${appliedCount > 1 ? 's' : ''}`);
      
    } else if (customTemplate.type === 'edge') {
      // Template de conexão, verificar se seleção é compatível
      if (hasSelectedNodes && !hasSelectedEdges) {
        setShowCompatibilityWarning(true);
        return;
      }

      // Aplicar a conexões
      let appliedCount = 0;
      
      if (selectedEdge) {
        const updates: any = {
          label: customTemplate.data.label,
          style: {
            stroke: customTemplate.data.color,
            strokeWidth: customTemplate.data.width,
            strokeDasharray: customTemplate.data.style === 'dashed' ? '5,5' : 
                            customTemplate.data.style === 'dotted' ? '2,2' : undefined,
            opacity: customTemplate.data.opacity,
          },
          type: customTemplate.data.type,
          animated: customTemplate.data.animated,
          labelStyle: {
            fill: customTemplate.data.labelColor,
          },
          markerEnd: customTemplate.data.markerEnd,
          markerStart: customTemplate.data.markerStart,
        };
        
        onUpdateEdge(selectedEdge.id, updates);
        appliedCount = 1;
      }
      
      if (selectedEdges.length > 0 && onUpdateMultipleEdges) {
        selectedEdges.forEach(edge => {
          const updates: any = {
            label: customTemplate.data.label,
            style: {
              stroke: customTemplate.data.color,
              strokeWidth: customTemplate.data.width,
              strokeDasharray: customTemplate.data.style === 'dashed' ? '5,5' : 
                              customTemplate.data.style === 'dotted' ? '2,2' : undefined,
              opacity: customTemplate.data.opacity,
            },
            type: customTemplate.data.type,
            animated: customTemplate.data.animated,
            labelStyle: {
              fill: customTemplate.data.labelColor,
            },
            markerEnd: customTemplate.data.markerEnd,
            markerStart: customTemplate.data.markerStart,
          };
          
          onUpdateEdge(edge.id, updates);
        });
        appliedCount = selectedEdges.length;
      }

      showFeedback(`Template aplicado a ${appliedCount} conexão${appliedCount > 1 ? 'ões' : ''}`);
    }
  };

  // Função para limpar template
  const clearCustomTemplate = () => {
    setCustomTemplate(null);
    setShowCompatibilityWarning(false);
    showFeedback("Template limpo");
  };

  // Verificar se há elementos selecionados para mostrar botão Apply
  const hasElementsSelected = () => {
    return !!(selectedNode || selectedEdge || selectedNodes.length > 0 || selectedEdges.length > 0);
  };

  // Renderizar preview do template
  const renderTemplatePreview = () => {
    if (!customTemplate) return null;

    if (customTemplate.type === 'node') {
      const visual = customTemplate.preview.visual;
      return (
        <div
          className="w-8 h-6 border-2 rounded flex items-center justify-center text-xs"
          style={{
            backgroundColor: visual.backgroundColor,
            borderColor: visual.borderColor,
            color: visual.textColor,
            borderRadius: visual.shape === 'circle' ? '50%' : 
                         visual.shape === 'ellipse' ? '50%' : '3px'
          }}
        >
          {visual.icon || 'N'}
        </div>
      );
    } else {
      const visual = customTemplate.preview.visual;
      return (
        <div className="w-8 h-6 flex items-center justify-center">
          <svg width="24" height="12">
            <line
              x1="2"
              y1="6"
              x2="22"
              y2="6"
              stroke={visual.color}
              strokeWidth={Math.min(visual.width, 2)}
              strokeDasharray={
                visual.style === "dashed" ? "2,1" : 
                visual.style === "dotted" ? "1,1" : "none"
              }
              markerEnd={visual.hasArrow ? "url(#miniArrow)" : "none"}
            />
            {visual.animated && (
              <circle
                cx="6"
                cy="6"
                r="1"
                fill={visual.color}
              >
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0,0; 12,0; 0,0"
                  dur="1.5s"
                  repeatCount="indefinite"
                />
              </circle>
            )}
            <defs>
              <marker
                id="miniArrow"
                markerWidth="4"
                markerHeight="4"
                refX="3"
                refY="2"
                orient="auto"
              >
                <polygon
                  points="0,0 0,4 4,2"
                  fill={visual.color}
                />
              </marker>
            </defs>
          </svg>
        </div>
      );
    }
  };

  return (
    <div className="space-y-3">
      {/* Feedback Message */}
      {feedbackMessage && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-2">
          <div className="flex items-center">
            <span className="text-blue-500 mr-2">ℹ️</span>
            <p className="text-sm text-blue-800">{feedbackMessage}</p>
          </div>
        </div>
      )}

      {/* Compatibility Warning */}
      {showCompatibilityWarning && (
        <div className="bg-orange-50 border border-orange-200 rounded-md p-3">
          <div className="flex items-start">
            <span className="text-orange-500 mr-2 mt-0.5">⚠️</span>
            <div className="flex-1">
              <p className="text-sm text-orange-800 mb-2">
                Template copiado é de <strong>{customTemplate?.type === 'node' ? 'nó' : 'conexão'}</strong>, 
                mas sua seleção é incompatível.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowCompatibilityWarning(false)}
                  className="px-2 py-1 text-xs bg-orange-200 text-orange-800 rounded hover:bg-orange-300"
                >
                  Entendi
                </button>
                <button
                  onClick={() => {
                    if (customTemplate?.type === 'node' && selectedEdge) {
                      copyEdgeTemplate();
                    } else if (customTemplate?.type === 'edge' && selectedNode) {
                      copyNodeTemplate();
                    }
                  }}
                  className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Copiar {customTemplate?.type === 'node' ? 'Conexão' : 'Nó'} Selecionado
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Template Section */}
      <div className="border-t pt-3">
        <h4 className="font-semibold text-sm text-gray-800 mb-3">Template Personalizado</h4>
        
        {/* Copy Template Button */}
        <div className="space-y-2">
          {(selectedNode || selectedEdge) && (
            <button
              onClick={selectedNode ? copyNodeTemplate : copyEdgeTemplate}
              className="w-full py-2 px-3 bg-purple-500 text-white rounded-md text-sm font-medium hover:bg-purple-600 transition-colors flex items-center justify-center gap-2"
            >
              <span>📋</span>
              Custom Template
            </button>
          )}

          {/* Template Status */}
          {customTemplate && (
            <div className="bg-gray-50 border rounded-md p-3">
              <div className="flex items-center gap-3">
                {renderTemplatePreview()}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-800">
                      ✅ {customTemplate.preview.name}
                    </span>
                    <span className="px-1.5 py-0.5 bg-purple-100 text-purple-800 text-xs rounded">
                      {customTemplate.type === 'node' ? 'Nó' : 'Conexão'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">
                    {customTemplate.preview.description}
                  </p>
                </div>
                <button
                  onClick={clearCustomTemplate}
                  className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                  title="Limpar template"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Apply Template Button */}
          {customTemplate && hasElementsSelected() && (
            <button
              onClick={applyCustomTemplate}
              className="w-full py-2 px-3 bg-green-500 text-white rounded-md text-sm font-medium hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
            >
              <span>🎨</span>
              Apply Custom Template
              {(selectedNodes.length > 1 || selectedEdges.length > 1) && (
                <span className="bg-green-400 text-green-900 px-1.5 py-0.5 rounded text-xs">
                  {selectedNodes.length > 1 ? selectedNodes.length : selectedEdges.length}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-3 text-xs text-gray-500 space-y-1">
          <p><strong>📋 Copiar:</strong> Selecione um elemento e clique "Custom Template"</p>
          <p><strong>🎨 Aplicar:</strong> Selecione elemento(s) e clique "Apply Custom Template"</p>
          <p><strong>🔄 Múltiplo:</strong> Template pode ser aplicado várias vezes</p>
          <p><strong>⚠️ Compatibilidade:</strong> Nós só aplicam em nós, conexões só em conexões</p>
        </div>
      </div>
    </div>
  );
};

export default CustomTemplateSystem;
import React from "react";
import type { Node, Edge } from "reactflow";

interface CustomTemplateSystemProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes?: Node[];
  selectedEdges?: Edge[];
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: (templateData: any) => void;
  onCopyEdgeTemplate: (templateData: any) => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  // NOVO: Estados atuais da sidebar
  currentNodeData?: any;
  currentEdgeData?: any;
}

const CustomTemplateSystem = ({
  selectedNode,
  selectedEdge,
  selectedNodes = [],
  selectedEdges = [],
  globalTemplate,
  showTemplateSuccess,
  onCopyNodeTemplate,
  onCopyEdgeTemplate,
  onApplyNodeTemplate,
  onApplyEdgeTemplate,
  onClearTemplate,
  currentNodeData, // NOVO
  currentEdgeData, // NOVO
}: CustomTemplateSystemProps) => {
  
  // Função para extrair template de nó diretamente dos dados atuais
  const extractNodeTemplate = (node: Node) => {
    return {
      // Propriedades de texto
      text: node.data.text || node.data.label,
      fontSize: node.data.fontSize || 14,
      fontFamily: node.data.fontFamily || "Inter",
      textAlign: node.data.textAlign || "center",
      isBold: node.data.isBold || false,
      isItalic: node.data.isItalic || false,
      isStrikethrough: node.data.isStrikethrough || false,
      textColor: node.data.textColor || "#000000",
      
      // Propriedades de estilo
      backgroundColor: node.data.backgroundColor || "#ffffff",
      borderColor: node.data.borderColor || "#9ca3af",
      borderWidth: node.data.borderWidth || 2,
      borderRadius: node.data.borderRadius || 8,
      
      // Propriedades de layout
      nodeWidth: node.data.nodeWidth || "auto",
      nodeHeight: node.data.nodeHeight || "auto",
      padding: node.data.padding || 16,
      
      // Propriedades de efeitos
      hasShadow: node.data.hasShadow !== false,
      shadowOpacity: node.data.shadowOpacity || 0.1,
      nodeOpacity: node.data.nodeOpacity || 1,
      
      // Ícone
      selectedIcon: node.data.selectedIcon || "",
    };
  };

  // Função para extrair template de edge diretamente dos dados atuais
  const extractEdgeTemplate = (edge: Edge) => {
    return {
      // Propriedades básicas
      label: edge.label ? String(edge.label) : "",
      type: edge.type || "smoothstep",
      animated: edge.animated !== false,
      
      // Propriedades de estilo
      color: edge.style?.stroke || "#374151",
      width: typeof edge.style?.strokeWidth === 'number' ? 
        edge.style.strokeWidth : 
        parseInt(edge.style?.strokeWidth as string) || 2,
      opacity: typeof edge.style?.opacity === 'number' ? 
        edge.style.opacity : 
        parseFloat(edge.style?.opacity as string) || 1,
      strokeDasharray: edge.style?.strokeDasharray,
      
      // Propriedades de label
      labelColor: edge.labelStyle?.fill || "#374151",
      labelBold: edge.labelStyle?.fontWeight === 'bold' || false,
      labelItalic: edge.labelStyle?.fontStyle === 'italic' || false,
      labelUnderline: edge.labelStyle?.textDecoration === 'underline' || false,
      
      // Propriedades de setas
      markerEnd: edge.markerEnd,
      markerStart: edge.markerStart,
    };
  };

  const handleCopyNodeTemplate = () => {
    if (selectedNode && currentNodeData) {
      // Usar os dados atuais da sidebar em vez dos dados do nó
      const templateData = {
        text: currentNodeData.text,
        fontSize: currentNodeData.fontSize,
        fontFamily: currentNodeData.fontFamily,
        textAlign: currentNodeData.textAlign,
        isBold: currentNodeData.isBold,
        isItalic: currentNodeData.isItalic,
        isStrikethrough: currentNodeData.isStrikethrough,
        textColor: currentNodeData.textColor,
        backgroundColor: currentNodeData.backgroundColor,
        borderColor: currentNodeData.borderColor,
        borderWidth: currentNodeData.borderWidth,
        borderRadius: currentNodeData.borderRadius,
        nodeWidth: currentNodeData.nodeWidth,
        nodeHeight: currentNodeData.nodeHeight,
        padding: currentNodeData.padding,
        hasShadow: currentNodeData.hasShadow,
        shadowOpacity: currentNodeData.shadowOpacity,
        nodeOpacity: currentNodeData.nodeOpacity,
        selectedIcon: currentNodeData.selectedIcon,
      };
      console.log('Copying node template with CURRENT sidebar data:', templateData);
      onCopyNodeTemplate(templateData);
    }
  };

  const handleCopyEdgeTemplate = () => {
    if (selectedEdge && currentEdgeData) {
      // Usar os dados atuais da sidebar em vez dos dados do edge
      const templateData = {
        label: currentEdgeData.label,
        type: currentEdgeData.type,
        animated: currentEdgeData.animated,
        color: currentEdgeData.color,
        width: currentEdgeData.width,
        opacity: currentEdgeData.opacity,
        style: currentEdgeData.style,
        labelColor: currentEdgeData.labelColor,
        labelBold: currentEdgeData.labelBold,
        labelItalic: currentEdgeData.labelItalic,
        labelUnderline: currentEdgeData.labelUnderline,
        arrowType: currentEdgeData.arrowType,
        arrowSize: currentEdgeData.arrowSize,
        hasStartArrow: currentEdgeData.hasStartArrow,
      };
      console.log('Copying edge template with CURRENT sidebar data:', templateData);
      onCopyEdgeTemplate(templateData);
    }
  };

  const hasNodeTemplate = globalTemplate && globalTemplate.type === 'node';
  const hasEdgeTemplate = globalTemplate && globalTemplate.type === 'edge';

  return (
    <div className="border rounded-lg p-3 bg-gray-50">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-700">
          🎭 Templates Personalizados
        </h4>
        {(hasNodeTemplate || hasEdgeTemplate) && (
          <button
            onClick={onClearTemplate}
            className="text-xs text-red-600 hover:text-red-800 underline"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Seção para Nós */}
      {selectedNode && (
        <div className="mb-3">
          <div className="flex gap-2 mb-2">
            <button
              onClick={handleCopyNodeTemplate}
              className="flex-1 px-3 py-2 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              📋 Copiar Estilo do Nó
            </button>
            
            {hasNodeTemplate && (
              <button
                onClick={onApplyNodeTemplate}
                className="flex-1 px-3 py-2 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
              >
                🎨 Aplicar Template
              </button>
            )}
          </div>
          
          {hasNodeTemplate && (
            <div className="text-xs text-gray-600 bg-white p-2 rounded border">
              <strong>Template de Nó:</strong> 
              <span className="ml-1">
                Texto: "{globalTemplate.data.text || 'vazio'}", 
                Cor: {globalTemplate.data.backgroundColor}, 
                Fonte: {globalTemplate.data.fontSize}px
              </span>
            </div>
          )}
        </div>
      )}

      {/* Seção para Edges */}
      {selectedEdge && !selectedNode && (
        <div className="mb-3">
          <div className="flex gap-2 mb-2">
            <button
              onClick={handleCopyEdgeTemplate}
              className="flex-1 px-3 py-2 text-xs bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
            >
              📋 Copiar Estilo da Conexão
            </button>
            
            {hasEdgeTemplate && (
              <button
                onClick={onApplyEdgeTemplate}
                className="flex-1 px-3 py-2 text-xs bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
              >
                🎨 Aplicar Template
              </button>
            )}
          </div>
          
          {hasEdgeTemplate && (
            <div className="text-xs text-gray-600 bg-white p-2 rounded border">
              <strong>Template de Conexão:</strong> 
              <span className="ml-1">
                Cor: {globalTemplate.data.color}, 
                Largura: {globalTemplate.data.width}px, 
                Tipo: {globalTemplate.data.type}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Seleção Múltipla */}
      {selectedNodes.length > 1 && (
        <div className="mb-2">
          <button
            onClick={() => {
              if (hasNodeTemplate) {
                onApplyNodeTemplate();
              }
            }}
            disabled={!hasNodeTemplate}
            className={`w-full px-3 py-2 text-xs rounded transition-colors ${
              hasNodeTemplate
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            🎨 Aplicar Template a {selectedNodes.length} Nós
          </button>
        </div>
      )}

      {selectedEdges.length > 1 && (
        <div className="mb-2">
          <button
            onClick={() => {
              if (hasEdgeTemplate) {
                onApplyEdgeTemplate();
              }
            }}
            disabled={!hasEdgeTemplate}
            className={`w-full px-3 py-2 text-xs rounded transition-colors ${
              hasEdgeTemplate
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            🎨 Aplicar Template a {selectedEdges.length} Conexões
          </button>
        </div>
      )}

      {/* Feedback visual */}
      {showTemplateSuccess && (
        <div className="text-xs text-green-600 bg-green-50 p-2 rounded border border-green-200 animate-pulse">
          ✅ Template aplicado com sucesso!
        </div>
      )}

      {/* Instruções */}
      <div className="text-xs text-gray-500 mt-2">
        💡 <strong>Como usar:</strong> 
        {selectedNode && " Personalize este nó, clique em 'Copiar Estilo', depois aplique em outros nós."}
        {selectedEdge && !selectedNode && " Personalize esta conexão, clique em 'Copiar Estilo', depois aplique em outras conexões."}
        {!selectedNode && !selectedEdge && " Selecione um elemento para usar templates."}
      </div>
    </div>
  );
};

export default CustomTemplateSystem;
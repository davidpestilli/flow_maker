// Sidebar.tsx - Arquivo Principal com indicador de edição
import React, { useState, useEffect } from "react";
import type { Node, Edge } from "reactflow";
import { MarkerType } from "reactflow";
import SidebarContent from './SidebarContent';

interface SidebarProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  selectedNodes?: Node[];
  selectedEdges?: Edge[];
  onUpdateNode: (nodeId: string, updates: any) => void;
  onUpdateEdge: (edgeId: string, updates: any) => void;
  onUpdateMultipleNodes?: (nodeIds: string[], updates: any) => void;
  onUpdateMultipleEdges?: (edgeIds: string[], updates: any) => void;
  // PROPS DO TEMPLATE:
  globalTemplate: any;
  showTemplateSuccess: boolean;
  onCopyNodeTemplate: () => void;
  onCopyEdgeTemplate: () => void;
  onApplyNodeTemplate: () => void;
  onApplyEdgeTemplate: () => void;
  onClearTemplate: () => void;
  onUpdateCurrentData?: (nodeData: any, edgeData: any) => void;
  // PROPS PARA ARQUIVOS:
  flowTitle: string;
  onFlowTitleChange: (title: string) => void;
  onPublishFlow: () => void;
  nodes: Node[];
  edges: Edge[];
  // PROP PARA INTERAÇÕES:
  publishedFlows?: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
  }>;
  // NOVAS PROPS PARA EDIÇÃO:
  editingFlowId?: string | null;
  onCancelEdit?: () => void;
  // ✅ ADICIONAR APENAS ESTA PROPRIEDADE:
  fileData: {
    localFlowTitle: string;
    showPublishSuccess: boolean;
    publishMessage?: string;
    handleFlowTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handlePublishFlow: () => void;
    nodes: Node[];
    edges: Edge[];
  };
}

const Sidebar = ({ 
  selectedNode, 
  selectedEdge, 
  selectedNodes = [],
  selectedEdges = [],
  onUpdateNode, 
  onUpdateEdge,
  globalTemplate,
  showTemplateSuccess,
  onCopyNodeTemplate,
  onCopyEdgeTemplate,
  onApplyNodeTemplate,
  onApplyEdgeTemplate,
  onClearTemplate,
  // PROPS PARA ARQUIVOS:
  flowTitle,
  onFlowTitleChange,
  onPublishFlow,
  nodes,
  edges,
  // PROP PARA INTERAÇÕES:
  publishedFlows = [],
  // NOVAS PROPS PARA EDIÇÃO:
  editingFlowId = null,
  onCancelEdit,
  onUpdateCurrentData
}: SidebarProps) => {
  // Estados centralizados para nós - Texto e Tipografia
  const [nodeText, setNodeText] = useState("");
  const [fontSize, setFontSize] = useState(14);
  const [fontFamily, setFontFamily] = useState("Inter");
  const [textAlign, setTextAlign] = useState("center");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isStrikethrough, setIsStrikethrough] = useState(false);
  const [textColor, setTextColor] = useState("#000000");

  // Estados centralizados para nós - Cores e Estilo
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [borderColor, setBorderColor] = useState("#9ca3af");
  const [borderWidth, setBorderWidth] = useState(2);
  const [borderRadius, setBorderRadius] = useState(8);

  // Estados centralizados para nós - Layout e Dimensões
  const [nodeWidth, setNodeWidth] = useState("auto");
  const [nodeHeight, setNodeHeight] = useState("auto");
  const [padding, setPadding] = useState(16);

  // Estados centralizados para nós - Efeitos
  const [hasShadow, setHasShadow] = useState(true);
  const [shadowOpacity, setShadowOpacity] = useState(0.1);
  const [nodeOpacity, setNodeOpacity] = useState(1);

  // Estados centralizados para nós - Ícones
  const [selectedIcon, setSelectedIcon] = useState("");

  // Estados centralizados para nós - Interações
  const [isInteractive, setIsInteractive] = useState(false);
  const [actionType, setActionType] = useState('none');
  const [linkedFlowId, setLinkedFlowId] = useState('');
  const [customContent, setCustomContent] = useState({});

  // Estados centralizados para edges
  const [edgeLabel, setEdgeLabel] = useState("");
  const [edgeColor, setEdgeColor] = useState("#374151");
  const [edgeWidth, setEdgeWidth] = useState(2);
  const [edgeStyle, setEdgeStyle] = useState("solid");
  const [edgeOpacity, setEdgeOpacity] = useState(1);
  const [edgeType, setEdgeType] = useState("smoothstep");
  const [edgeAnimated, setEdgeAnimated] = useState(true);
  const [edgeLabelColor, setEdgeLabelColor] = useState("#374151");
  const [arrowType, setArrowType] = useState<MarkerType | "none">(MarkerType.ArrowClosed);
  const [arrowSize, setArrowSize] = useState(20);
  const [hasStartArrow, setHasStartArrow] = useState(false);
  // Estados para formatação do label do edge
  const [edgeLabelBold, setEdgeLabelBold] = useState(false);
  const [edgeLabelItalic, setEdgeLabelItalic] = useState(false);
  const [edgeLabelUnderline, setEdgeLabelUnderline] = useState(false);
  const [edgeLabelFontSize, setEdgeLabelFontSize] = useState(12);

  // Estados para arquivos
  const [localFlowTitle, setLocalFlowTitle] = useState(flowTitle);
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);

  // Sincronizar estados quando um novo nó é selecionado
  useEffect(() => {
    if (selectedNode) {
      setNodeText(selectedNode.data.text || selectedNode.data.label || "");
      setBackgroundColor(selectedNode.data.backgroundColor || "#ffffff");
      setBorderColor(selectedNode.data.borderColor || "#9ca3af");
      setBorderWidth(selectedNode.data.borderWidth || 2);
      setBorderRadius(selectedNode.data.borderRadius || 8);
      setIsBold(selectedNode.data.isBold || false);
      setIsItalic(selectedNode.data.isItalic || false);
      setIsStrikethrough(selectedNode.data.isStrikethrough || false);
      setTextColor(selectedNode.data.textColor || "#000000");
      setFontSize(selectedNode.data.fontSize || 14);
      setFontFamily(selectedNode.data.fontFamily || "Inter");
      setTextAlign(selectedNode.data.textAlign || "center");
      setNodeWidth(selectedNode.data.nodeWidth || "auto");
      setNodeHeight(selectedNode.data.nodeHeight || "auto");
      setPadding(selectedNode.data.padding || 16);
      setHasShadow(selectedNode.data.hasShadow !== false);
      setShadowOpacity(selectedNode.data.shadowOpacity ?? 0.1);
      setNodeOpacity(selectedNode.data.nodeOpacity || 1);
      setSelectedIcon(selectedNode.data.selectedIcon || "");
      setIsInteractive(selectedNode.data.isInteractive || false);
      setActionType(selectedNode.data.actionType || 'none');
      setLinkedFlowId(selectedNode.data.linkedFlowId || '');
      setCustomContent(selectedNode.data.customContent || {});
    }
  }, [selectedNode?.id]);

  // Sincronizar estados quando um novo edge é selecionado
  useEffect(() => {
    if (selectedEdge) {
      setEdgeLabel(selectedEdge.label ? String(selectedEdge.label) : "");
      setEdgeColor(selectedEdge.style?.stroke || "#374151");
      setEdgeWidth(typeof selectedEdge.style?.strokeWidth === 'number' ? selectedEdge.style.strokeWidth : parseInt(selectedEdge.style?.strokeWidth as string) || 2);
      setEdgeStyle(selectedEdge.style?.strokeDasharray ? 
        (selectedEdge.style.strokeDasharray === "2,2" ? "dotted" : "dashed") : "solid");
      setEdgeOpacity(typeof selectedEdge.style?.opacity === 'number' ? selectedEdge.style.opacity : parseFloat(selectedEdge.style?.opacity as string) || 1);
      setEdgeType(selectedEdge.type || "smoothstep");
      setEdgeAnimated(selectedEdge.animated !== false);
      setEdgeLabelColor(selectedEdge.labelStyle?.fill || "#374151");

      setEdgeLabelFontSize(typeof selectedEdge.labelStyle?.fontSize === 'number' ? selectedEdge.labelStyle.fontSize : parseInt(selectedEdge.labelStyle?.fontSize as string) || 12);
      
      setEdgeLabelBold(selectedEdge.labelStyle?.fontWeight === 'bold' || false);
      setEdgeLabelItalic(selectedEdge.labelStyle?.fontStyle === 'italic' || false);
      setEdgeLabelUnderline(selectedEdge.labelStyle?.textDecoration === 'underline' || false);
      
      if (selectedEdge.markerEnd && typeof selectedEdge.markerEnd === 'object' && selectedEdge.markerEnd?.type) {
        setArrowType(selectedEdge.markerEnd.type);
      } else {
        setArrowType("none");
      }
      
      setArrowSize(typeof selectedEdge.markerEnd === 'object' && selectedEdge.markerEnd?.width ? selectedEdge.markerEnd.width : 20);
      setHasStartArrow(!!selectedEdge.markerStart);
    }
  }, [selectedEdge?.id]);

  // Sincronizar título local com o título global
  useEffect(() => {
    setLocalFlowTitle(flowTitle);
  }, [flowTitle]);

  // Objeto com todos os dados do nó para passar ao componente filho
  const nodeData = {
    text: nodeText,
    fontSize,
    fontFamily,
    textAlign,
    isBold,
    isItalic,
    isStrikethrough,
    textColor,
    backgroundColor,
    borderColor,
    borderWidth,
    borderRadius,
    nodeWidth,
    nodeHeight,
    padding,
    hasShadow,
    shadowOpacity,
    nodeOpacity,
    selectedIcon,
    isInteractive,
    actionType,
    linkedFlowId,
    customContent,
  };

  // Objeto com todos os dados do edge para passar ao componente filho
  const edgeData = {
    label: edgeLabel,
    color: edgeColor,
    width: edgeWidth,
    style: edgeStyle,
    opacity: edgeOpacity,
    type: edgeType,
    animated: edgeAnimated,
    labelColor: edgeLabelColor,
    labelBold: edgeLabelBold,
    labelItalic: edgeLabelItalic,
    labelUnderline: edgeLabelUnderline,
    arrowType,
    arrowSize,
    hasStartArrow,
    labelFontSize: edgeLabelFontSize,
  };

  // Função para atualizar dados do nó
  const updateNodeData = (updates: any) => {
    // Atualizar estados locais
    if (updates.text !== undefined) setNodeText(updates.text);
    if (updates.fontSize !== undefined) setFontSize(updates.fontSize);
    if (updates.fontFamily !== undefined) setFontFamily(updates.fontFamily);
    if (updates.textAlign !== undefined) setTextAlign(updates.textAlign);
    if (updates.isBold !== undefined) setIsBold(updates.isBold);
    if (updates.isItalic !== undefined) setIsItalic(updates.isItalic);
    if (updates.isStrikethrough !== undefined) setIsStrikethrough(updates.isStrikethrough);
    if (updates.textColor !== undefined) setTextColor(updates.textColor);
    if (updates.backgroundColor !== undefined) setBackgroundColor(updates.backgroundColor);
    if (updates.borderColor !== undefined) setBorderColor(updates.borderColor);
    if (updates.borderWidth !== undefined) setBorderWidth(updates.borderWidth);
    if (updates.borderRadius !== undefined) setBorderRadius(updates.borderRadius);
    if (updates.nodeWidth !== undefined) setNodeWidth(updates.nodeWidth);
    if (updates.nodeHeight !== undefined) setNodeHeight(updates.nodeHeight);
    if (updates.padding !== undefined) setPadding(updates.padding);
    if (updates.hasShadow !== undefined) setHasShadow(updates.hasShadow);
    if (updates.shadowOpacity !== undefined) setShadowOpacity(updates.shadowOpacity);
    if (updates.nodeOpacity !== undefined) setNodeOpacity(updates.nodeOpacity);
    if (updates.selectedIcon !== undefined) setSelectedIcon(updates.selectedIcon);
    if (updates.isInteractive !== undefined) setIsInteractive(updates.isInteractive);
    if (updates.actionType !== undefined) setActionType(updates.actionType);
    if (updates.linkedFlowId !== undefined) setLinkedFlowId(updates.linkedFlowId);
    if (updates.customContent !== undefined) setCustomContent(updates.customContent);

    // Propagar para o ReactFlow
    if (selectedNode) {
      onUpdateNode(selectedNode.id, updates);
    }
  };

  // Função para atualizar dados do edge
  const updateEdgeData = (updates: any) => {
    // Atualizar estados locais
      if (updates.label !== undefined) {
    console.log('📝 Atualizando label local para:', updates.label);
    setEdgeLabel(updates.label);
  }
    if (updates.color !== undefined) setEdgeColor(updates.color);
    if (updates.width !== undefined) setEdgeWidth(updates.width);
    if (updates.style !== undefined) setEdgeStyle(updates.style);
    if (updates.opacity !== undefined) setEdgeOpacity(updates.opacity);
    if (updates.type !== undefined) setEdgeType(updates.type);
    if (updates.animated !== undefined) setEdgeAnimated(updates.animated);
    if (updates.labelColor !== undefined) setEdgeLabelColor(updates.labelColor);
    if (updates.labelBold !== undefined) setEdgeLabelBold(updates.labelBold);
    if (updates.labelItalic !== undefined) setEdgeLabelItalic(updates.labelItalic);
    if (updates.labelUnderline !== undefined) setEdgeLabelUnderline(updates.labelUnderline);
    if (updates.arrowType !== undefined) setArrowType(updates.arrowType);
    if (updates.arrowSize !== undefined) setArrowSize(updates.arrowSize);
    if (updates.hasStartArrow !== undefined) setHasStartArrow(updates.hasStartArrow);
    if (updates.labelFontSize !== undefined) setEdgeLabelFontSize(updates.labelFontSize);

    // Propagar para o ReactFlow (conversão dos dados da sidebar para formato ReactFlow)
    if (selectedEdge) {
      const edgeUpdates: any = {};
      
      if (updates.label !== undefined) edgeUpdates.label = updates.label;
      if (updates.type !== undefined) edgeUpdates.type = updates.type;
      if (updates.animated !== undefined) edgeUpdates.animated = updates.animated;
      
      // Style updates
      if (updates.color || updates.width || updates.opacity || updates.style) {
        edgeUpdates.style = {};
        if (updates.color) edgeUpdates.style.stroke = updates.color;
        if (updates.width) edgeUpdates.style.strokeWidth = updates.width;
        if (updates.opacity !== undefined) edgeUpdates.style.opacity = updates.opacity;
        if (updates.style) {
          if (updates.style === "dashed") edgeUpdates.style.strokeDasharray = "5,5";
          else if (updates.style === "dotted") edgeUpdates.style.strokeDasharray = "2,2";
          else edgeUpdates.style.strokeDasharray = undefined;
        }
      }
      
      // Label style updates
      if (updates.labelColor || updates.labelBold !== undefined || 
        updates.labelItalic !== undefined || updates.labelUnderline !== undefined ||
        updates.labelFontSize !== undefined) {
        edgeUpdates.labelStyle = {};
        if (updates.labelColor) edgeUpdates.labelStyle.fill = updates.labelColor;
        if (updates.labelBold !== undefined) {
          edgeUpdates.labelStyle.fontWeight = updates.labelBold ? 'bold' : 'normal';
        }
        if (updates.labelItalic !== undefined) {
          edgeUpdates.labelStyle.fontStyle = updates.labelItalic ? 'italic' : 'normal';
        }
        if (updates.labelUnderline !== undefined) {
          edgeUpdates.labelStyle.textDecoration = updates.labelUnderline ? 'underline' : 'none';
        }
      }

if (updates.labelFontSize) {
  const fontSize = updates.labelFontSize;
  
  edgeUpdates.labelStyle = {
    ...edgeUpdates.labelStyle,
    fontSize: `${fontSize}px`,
    textAnchor: 'middle',        // 👈 FORÇA centralização horizontal
    dominantBaseline: 'alphabetic', // 👈 FORÇA centralização vertical
    textAlign: 'center',         // 👈 Adicional para garantir centralização
    display: 'flex',             // 👈 Se necessário
    alignItems: 'center',        // 👈 Se necessário  
    justifyContent: 'center'     // 👈 Se necessário
  };
  
  edgeUpdates.labelBgPadding = [fontSize * 0.8, fontSize * 0.6];
  edgeUpdates.labelBgBorderRadius = fontSize * 0.2;
  edgeUpdates.labelBgStyle = { 
    fill: 'rgba(255, 255, 255, 0.9)', 
    stroke: 'rgba(0,0,0,0.1)', 
    strokeWidth: 1 ,
    transform: 'translateX(-9px)'
  };
}
      
      // Arrow updates
      if (updates.arrowType !== undefined || updates.arrowSize !== undefined || updates.hasStartArrow !== undefined) {
        const currentArrowType = updates.arrowType !== undefined ? updates.arrowType : arrowType;
        const currentArrowSize = updates.arrowSize !== undefined ? updates.arrowSize : arrowSize;
        const currentColor = updates.color || edgeColor;
        const currentHasStartArrow = updates.hasStartArrow !== undefined ? updates.hasStartArrow : hasStartArrow;
        
        if (currentArrowType === "none") {
          edgeUpdates.markerEnd = null;
          edgeUpdates.markerStart = null;
        } else {
          edgeUpdates.markerEnd = {
            type: currentArrowType,
            width: currentArrowSize,
            height: currentArrowSize,
            color: currentColor
          };
          
          edgeUpdates.markerStart = currentHasStartArrow ? {
            type: currentArrowType,
            width: currentArrowSize,
            height: currentArrowSize,
            color: currentColor
          } : null;
        }
      }
      console.log('Atualizando edge com:', edgeUpdates);
      onUpdateEdge(selectedEdge.id, edgeUpdates);
    }
  };

  // Handlers para arquivos
  const handleFlowTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setLocalFlowTitle(newTitle);
    onFlowTitleChange(newTitle);
  };

  const handlePublishFlow = () => {
    if (!localFlowTitle.trim()) {
      alert("Por favor, dê um nome ao fluxograma antes de publicar.");
      return;
    }
    
    if (nodes.length === 0) {
      alert("Adicione pelo menos um elemento ao fluxograma antes de publicar.");
      return;
    }
    
    onPublishFlow();
    setShowPublishSuccess(true);
    setTimeout(() => setShowPublishSuccess(false), 2000);
  };

  // Handler para cancelar edição
  const handleCancelEdit = () => {
    if (onCancelEdit) {
      if (window.confirm('Tem certeza que deseja cancelar a edição? Todas as alterações não salvas serão perdidas.')) {
        onCancelEdit();
      }
    }
  };

  // Objeto com dados dos arquivos para passar ao componente filho
  const fileData = {
    localFlowTitle,
    showPublishSuccess,
    handleFlowTitleChange,
    handlePublishFlow,
    nodes,
    edges,
    // NOVAS propriedades para edição
    editingFlowId,
    onCancelEdit: handleCancelEdit
  };

  // UseEffect para enviar dados atuais para o App sempre que mudarem
    useEffect(() => {
      if (onUpdateCurrentData) {
        onUpdateCurrentData(nodeData, edgeData);
      }
    }, [nodeData, edgeData, onUpdateCurrentData]);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      width: '100%'
    }}>
      {/* Cabeçalho fixo com indicador de edição */}
      <div style={{ 
        flexShrink: 0,
        padding: '12px',
        borderBottom: '1px solid #d1d5db',
        backgroundColor: editingFlowId ? '#fef3c7' : '#f3f4f6'
      }}>
        {editingFlowId ? (
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold text-amber-800 flex items-center space-x-2">
                <span>✏️</span>
                <span>Editando Fluxograma</span>
              </p>
              {onCancelEdit && (
                <button
                  onClick={onCancelEdit}
                  className="text-amber-600 hover:text-amber-800 text-sm underline"
                  title="Cancelar edição e criar novo fluxograma"
                >
                  Cancelar
                </button>
              )}
            </div>
            <p className="text-xs text-amber-700">
              Modificando: <strong>{localFlowTitle}</strong>
            </p>
            <p className="text-xs text-amber-600 mt-1">
              💡 Suas alterações serão salvas quando publicar
            </p>
          </div>
        ) : (
          <p className="font-semibold text-gray-800">Ferramentas</p>
        )}
      </div>

      {/* Área de scroll */}
      <div style={{ 
        flex: 1,
        overflowY: 'auto',
        overflowX: 'hidden'
      }}>
        {/* Conteúdo da Sidebar */}
        <SidebarContent
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          selectedNodes={selectedNodes}
          selectedEdges={selectedEdges}
          nodeData={nodeData}
          edgeData={edgeData}
          updateNodeData={updateNodeData}
          updateEdgeData={updateEdgeData}
          globalTemplate={globalTemplate}
          showTemplateSuccess={showTemplateSuccess}
          onCopyNodeTemplate={onCopyNodeTemplate}
          onCopyEdgeTemplate={onCopyEdgeTemplate}
          onApplyNodeTemplate={onApplyNodeTemplate}
          onApplyEdgeTemplate={onApplyEdgeTemplate}
          onClearTemplate={onClearTemplate}
          fileData={fileData}
          publishedFlows={publishedFlows}
        />
      </div>
    </div>
  );
};

export default Sidebar;
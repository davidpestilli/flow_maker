// PainelResumo/sidebarNodeStates.ts - Estados específicos para nós
import { useState, useEffect } from "react";
import type { Node } from "reactflow";

export const useSidebarNodeStates = (selectedNode: Node | null) => {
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

  return {
    // Estados
    nodeText, setNodeText,
    fontSize, setFontSize,
    fontFamily, setFontFamily,
    textAlign, setTextAlign,
    isBold, setIsBold,
    isItalic, setIsItalic,
    isStrikethrough, setIsStrikethrough,
    textColor, setTextColor,
    backgroundColor, setBackgroundColor,
    borderColor, setBorderColor,
    borderWidth, setBorderWidth,
    borderRadius, setBorderRadius,
    nodeWidth, setNodeWidth,
    nodeHeight, setNodeHeight,
    padding, setPadding,
    hasShadow, setHasShadow,
    shadowOpacity, setShadowOpacity,
    nodeOpacity, setNodeOpacity,
    selectedIcon, setSelectedIcon,
    isInteractive, setIsInteractive,
    actionType, setActionType,
    linkedFlowId, setLinkedFlowId,
    customContent, setCustomContent
  };
};

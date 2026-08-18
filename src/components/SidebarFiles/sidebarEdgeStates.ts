// PainelResumo/sidebarEdgeStates.ts - Estados específicos para edges
import { useState, useEffect } from "react";
import type { Edge } from "reactflow";
import { MarkerType } from "reactflow";

export const useSidebarEdgeStates = (selectedEdge: Edge | null) => {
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
  const [edgeLabelBold, setEdgeLabelBold] = useState(true);
  const [edgeLabelItalic, setEdgeLabelItalic] = useState(false);
  const [edgeLabelUnderline, setEdgeLabelUnderline] = useState(false);
  const [edgeLabelFontSize, setEdgeLabelFontSize] = useState(14);

  // Sincronizar estados quando um novo edge é selecionado
  useEffect(() => {
    if (selectedEdge) {
      console.log('🔄 Sincronizando estado edge:', {
        edgeId: selectedEdge.id,
        currentLabel: selectedEdge.label,
        labelType: typeof selectedEdge.label
      });
      setEdgeLabel(
        selectedEdge.data?.label
          ? String(selectedEdge.data.label)
          : selectedEdge.label
            ? String(selectedEdge.label)
            : ""
      );
      setEdgeColor(selectedEdge.style?.stroke || "#374151");
      setEdgeWidth(typeof selectedEdge.style?.strokeWidth === 'number' ? selectedEdge.style.strokeWidth : parseInt(selectedEdge.style?.strokeWidth as string) || 2);
      setEdgeStyle(selectedEdge.style?.strokeDasharray ? 
        (selectedEdge.style.strokeDasharray === "2,2" ? "dotted" : "dashed") : "solid");
      setEdgeOpacity(typeof selectedEdge.style?.opacity === 'number' ? selectedEdge.style.opacity : parseFloat(selectedEdge.style?.opacity as string) || 1);
      setEdgeType(selectedEdge.type || "smoothstep");
      setEdgeAnimated(selectedEdge.animated !== false);
      setEdgeLabelColor(selectedEdge.labelStyle?.fill || "#374151");

      const fontSize = selectedEdge.labelStyle?.fontSize;
      if (typeof fontSize === 'number') {
        setEdgeLabelFontSize(fontSize);
      } else if (typeof fontSize === 'string') {
        // Remove 'px' e qualquer espaço em branco, tenta converter para número
        const cleanedFontSize = fontSize.toString().replace(/px|em|rem|\s/g, '');
        const parsedSize = parseFloat(cleanedFontSize);
        setEdgeLabelFontSize(isNaN(parsedSize) ? 14 : Math.round(parsedSize));
      } else {
        setEdgeLabelFontSize(14);
      }
      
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

  return {
    // Estados
    edgeLabel, setEdgeLabel,
    edgeColor, setEdgeColor,
    edgeWidth, setEdgeWidth,
    edgeStyle, setEdgeStyle,
    edgeOpacity, setEdgeOpacity,
    edgeType, setEdgeType,
    edgeAnimated, setEdgeAnimated,
    edgeLabelColor, setEdgeLabelColor,
    arrowType, setArrowType,
    arrowSize, setArrowSize,
    hasStartArrow, setHasStartArrow,
    edgeLabelBold, setEdgeLabelBold,
    edgeLabelItalic, setEdgeLabelItalic,
    edgeLabelUnderline, setEdgeLabelUnderline,
    edgeLabelFontSize, setEdgeLabelFontSize
  };
};
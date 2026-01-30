// src/components/edges/DraggableStepEdge.tsx - Edge ortogonal estilo Draw.io
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { EdgeLabelRenderer, useReactFlow } from 'reactflow';
import type { EdgeProps } from 'reactflow';

interface ControlPoint {
  x: number;
  y: number;
  id: string;
}

interface DraggableStepEdgeData {
  controlPoints?: ControlPoint[];
  isDragging?: boolean;
  label?: string;
  labelColor?: string;
  labelFontSize?: number;
  labelBold?: boolean;
  labelItalic?: boolean;
  labelUnderline?: boolean;
}

interface DraggableStepEdgeProps extends EdgeProps {
  data?: DraggableStepEdgeData;
}

export const DraggableStepEdge: React.FC<DraggableStepEdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  style = {},
  markerEnd,
  data = {},
  selected
}) => {
  const { setEdges, screenToFlowPosition } = useReactFlow();
  const [draggingPointId, setDraggingPointId] = useState<string | null>(null);
  const [draggingSegmentIndex, setDraggingSegmentIndex] = useState<number | null>(null);
  const [dragStartPos, setDragStartPos] = useState<{ x: number; y: number } | null>(null);
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);
  const [hoveredSegmentIndex, setHoveredSegmentIndex] = useState<number | null>(null);
  
  // Estados para edição inline do label
  const [isEditing, setIsEditing] = useState(false);
  const [editingText, setEditingText] = useState(data.label || '');
  const inputRef = useRef<HTMLInputElement>(null);
  
  const generatePointId = () => `cp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Pontos de controle
  const controlPoints: ControlPoint[] = useMemo(() => {
    return (data.controlPoints || []).map((p: any, i: number) => ({
      x: p.x,
      y: p.y,
      id: p.id || `cp-legacy-${i}`
    }));
  }, [data.controlPoints]);
  
  // Calcula todos os pontos do caminho (source + controle + target)
  const getAllPoints = useCallback(() => {
    return [
      { x: sourceX, y: sourceY, id: 'source' },
      ...controlPoints,
      { x: targetX, y: targetY, id: 'target' }
    ];
  }, [sourceX, sourceY, targetX, targetY, controlPoints]);
  
  // Calcula o caminho SVG com linhas RETAS
  const calculatePath = useCallback((): string => {
    const points = getAllPoints();
    if (points.length < 2) return '';
    
    let path = `M ${points[0].x},${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x},${points[i].y}`;
    }
    return path;
  }, [getAllPoints]);
  
  // Calcula os pontos médios de cada segmento
  const getSegmentMidpoints = useCallback(() => {
    const points = getAllPoints();
    const midpoints: { x: number; y: number; segmentIndex: number; isHorizontal: boolean }[] = [];
    
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      
      const dx = Math.abs(p2.x - p1.x);
      const dy = Math.abs(p2.y - p1.y);
      const isHorizontal = dx > dy;
      
      midpoints.push({ x: midX, y: midY, segmentIndex: i, isHorizontal });
    }
    
    return midpoints;
  }, [getAllPoints]);
  
  // Calcula posição do label
  const getLabelPosition = useCallback(() => {
    const points = getAllPoints();
    if (points.length === 2) {
      return { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
    }
    
    let totalLength = 0;
    const segments: { start: any; end: any; length: number }[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const length = Math.sqrt((points[i + 1].x - points[i].x) ** 2 + (points[i + 1].y - points[i].y) ** 2);
      segments.push({ start: points[i], end: points[i + 1], length });
      totalLength += length;
    }
    
    let targetLength = totalLength / 2;
    for (const segment of segments) {
      if (targetLength <= segment.length) {
        const t = targetLength / segment.length;
        return {
          x: segment.start.x + t * (segment.end.x - segment.start.x),
          y: segment.start.y + t * (segment.end.y - segment.start.y)
        };
      }
      targetLength -= segment.length;
    }
    return { x: (sourceX + targetX) / 2, y: (sourceY + targetY) / 2 };
  }, [getAllPoints, sourceX, sourceY, targetX, targetY]);
  
  const labelPosition = getLabelPosition();
  const edgePath = calculatePath();
  const segmentMidpoints = getSegmentMidpoints();
  
  const getTextWidth = (text: string, fontSize: number) => text.length * fontSize * 0.6;
  
  // Handler para arrastar ponto de controle existente
  const handlePointMouseDown = useCallback((event: React.MouseEvent, pointId: string) => {
    event.stopPropagation();
    event.preventDefault();
    setDraggingPointId(pointId);
    setDraggingSegmentIndex(null);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  }, []);
  
  // Handler para arrastar segmento (cria novos pontos perpendiculares)
  const handleSegmentMouseDown = useCallback((event: React.MouseEvent, segmentIndex: number, isHorizontal: boolean) => {
    event.stopPropagation();
    event.preventDefault();
    
    const flowPos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const points = getAllPoints();
    const p1 = points[segmentIndex];
    const p2 = points[segmentIndex + 1];
    
    // Criar dois novos pontos para formar um "cotovelo" 
    const newPoint1Id = generatePointId();
    const newPoint2Id = generatePointId();
    
    // Posição inicial dos novos pontos (no meio do segmento)
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    
    let newPoint1: ControlPoint;
    let newPoint2: ControlPoint;
    
    if (isHorizontal) {
      // Segmento horizontal: criar dois pontos que podem ser movidos verticalmente
      newPoint1 = { x: midX - 30, y: midY, id: newPoint1Id };
      newPoint2 = { x: midX + 30, y: midY, id: newPoint2Id };
    } else {
      // Segmento vertical: criar dois pontos que podem ser movidos horizontalmente
      newPoint1 = { x: midX, y: midY - 30, id: newPoint1Id };
      newPoint2 = { x: midX, y: midY + 30, id: newPoint2Id };
    }
    
    // Inserir os novos pontos
    const newControlPoints = [...controlPoints];
    newControlPoints.splice(segmentIndex, 0, newPoint1, newPoint2);
    
    setEdges(edges => edges.map(edge =>
      edge.id === id ? { ...edge, data: { ...edge.data, controlPoints: newControlPoints, isDragging: true } } : edge
    ));
    
    // Guardar informações para o arraste do segmento
    setDraggingSegmentIndex(segmentIndex);
    setDragStartPos(flowPos);
    setDraggingPointId(null);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = isHorizontal ? 'ns-resize' : 'ew-resize';
  }, [id, controlPoints, screenToFlowPosition, getAllPoints, setEdges]);
  
  // Handler para criar ponto ao clicar na linha
  const handleLinePointerDown = useCallback((event: React.PointerEvent) => {
    event.stopPropagation();
    event.preventDefault();

    const flowPos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const points = getAllPoints();
    
    // Encontrar o segmento mais próximo
    let closestSegmentIndex = 0;
    let closestDistance = Infinity;
    let closestPoint = { x: flowPos.x, y: flowPos.y };
    
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const lengthSquared = dx * dx + dy * dy;
      
      if (lengthSquared === 0) continue;
      
      let t = ((flowPos.x - p1.x) * dx + (flowPos.y - p1.y) * dy) / lengthSquared;
      t = Math.max(0, Math.min(1, t));
      
      const projX = p1.x + t * dx;
      const projY = p1.y + t * dy;
      const distance = Math.sqrt((flowPos.x - projX) ** 2 + (flowPos.y - projY) ** 2);
      
      if (distance < closestDistance) {
        closestDistance = distance;
        closestSegmentIndex = i;
        closestPoint = { x: projX, y: projY };
      }
    }
    
    if (closestDistance > 50) return;
    
    // Criar um único ponto de controle
    const newPointId = generatePointId();
    const newPoint: ControlPoint = { x: closestPoint.x, y: closestPoint.y, id: newPointId };
    
    const newControlPoints = [...controlPoints];
    newControlPoints.splice(closestSegmentIndex, 0, newPoint);
    
    setEdges(edges => edges.map(edge =>
      edge.id === id ? { ...edge, data: { ...edge.data, controlPoints: newControlPoints, isDragging: true } } : edge
    ));

    setDraggingPointId(newPointId);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  }, [id, controlPoints, screenToFlowPosition, getAllPoints, setEdges]);
  
  // Handler para duplo clique em ponto (remover)
  const handlePointDoubleClick = useCallback((event: React.MouseEvent, pointId: string) => {
    event.stopPropagation();
    event.preventDefault();
    const newControlPoints = controlPoints.filter(p => p.id !== pointId);
    setEdges(edges => edges.map(edge =>
      edge.id === id ? { ...edge, data: { ...edge.data, controlPoints: newControlPoints } } : edge
    ));
  }, [id, controlPoints, setEdges]);
  
  // Handler para movimento do mouse durante arraste
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!draggingPointId && draggingSegmentIndex === null) return;
    
    const flowPos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    
    if (draggingPointId) {
      // Arrastar ponto individual
      const newControlPoints = controlPoints.map(p =>
        p.id === draggingPointId ? { ...p, x: flowPos.x, y: flowPos.y } : p
      );
      setEdges(edges => edges.map(edge =>
        edge.id === id ? { ...edge, data: { ...edge.data, controlPoints: newControlPoints, isDragging: true } } : edge
      ));
    } else if (draggingSegmentIndex !== null && dragStartPos) {
      // Arrastar segmento (mover os dois pontos criados)
      const deltaX = flowPos.x - dragStartPos.x;
      const deltaY = flowPos.y - dragStartPos.y;
      
      // Os dois pontos criados estão nos índices draggingSegmentIndex e draggingSegmentIndex + 1
      const point1Index = draggingSegmentIndex;
      const point2Index = draggingSegmentIndex + 1;
      
      if (point1Index < controlPoints.length && point2Index < controlPoints.length) {
        const newControlPoints = controlPoints.map((p, idx) => {
          if (idx === point1Index || idx === point2Index) {
            return { ...p, x: p.x + deltaX, y: p.y + deltaY };
          }
          return p;
        });
        
        setDragStartPos(flowPos);
        setEdges(edges => edges.map(edge =>
          edge.id === id ? { ...edge, data: { ...edge.data, controlPoints: newControlPoints, isDragging: true } } : edge
        ));
      }
    }
  }, [draggingPointId, draggingSegmentIndex, dragStartPos, id, controlPoints, setEdges, screenToFlowPosition]);
  
  // Handler para soltar o mouse
  const handleMouseUp = useCallback(() => {
    if (!draggingPointId && draggingSegmentIndex === null) return;
    setDraggingPointId(null);
    setDraggingSegmentIndex(null);
    setDragStartPos(null);
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
    setEdges(edges => edges.map(edge =>
      edge.id === id ? { ...edge, data: { ...edge.data, isDragging: false } } : edge
    ));
  }, [draggingPointId, draggingSegmentIndex, id, setEdges]);
  
  // Handler para hover em segmento
  const handleSegmentMouseEnter = useCallback((segmentIndex: number) => {
    setHoveredSegmentIndex(segmentIndex);
  }, []);
  
  const handleSegmentMouseLeave = useCallback(() => {
    setHoveredSegmentIndex(null);
  }, []);
  
  useEffect(() => {
    if (draggingPointId || draggingSegmentIndex !== null) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingPointId, draggingSegmentIndex, handleMouseMove, handleMouseUp]);
  
  // Handlers para edição de label
  const handleLabelDoubleClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    setIsEditing(true);
    setEditingText(data.label || '');
  }, [data.label]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setEditingText(e.target.value);
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    else if (e.key === 'Escape') { setIsEditing(false); setEditingText(data.label || ''); }
  };

  const handleSave = () => {
    setEdges(edges => edges.map(edge =>
      edge.id === id ? { ...edge, data: { ...edge.data, label: editingText } } : edge
    ));
    setIsEditing(false);
  };

  const handleBlur = () => handleSave();

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);
  
  const isDragging = !!draggingPointId || draggingSegmentIndex !== null;
  const points = getAllPoints();
  
  return (
    <g style={{ pointerEvents: 'all' }}>
      {/* Caminho principal */}
      <path
        id={id}
        style={{
          ...style,
          stroke: selected ? '#3b82f6' : (style.stroke || '#374151'),
          strokeWidth: selected ? 3 : (style.strokeWidth || 2),
          fill: 'none',
          transition: isDragging ? 'none' : 'stroke 0.2s, stroke-width 0.2s'
        }}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      
      {/* Áreas de interação para cada segmento */}
      {points.map((point, i) => {
        if (i >= points.length - 1) return null;
        const nextPoint = points[i + 1];
        const segmentPath = `M ${point.x},${point.y} L ${nextPoint.x},${nextPoint.y}`;
        const dx = Math.abs(nextPoint.x - point.x);
        const dy = Math.abs(nextPoint.y - point.y);
        const isHorizontal = dx > dy;
        const isHovered = hoveredSegmentIndex === i;
        
        return (
          <path
            key={`segment-${i}`}
            d={segmentPath}
            fill="none"
            stroke={isHovered && selected ? 'rgba(59, 130, 246, 0.3)' : 'transparent'}
            strokeWidth={25}
            strokeLinecap="round"
            style={{ 
              cursor: selected ? (isHorizontal ? 'ns-resize' : 'ew-resize') : 'pointer',
              pointerEvents: 'stroke'
            }}
            onMouseEnter={() => handleSegmentMouseEnter(i)}
            onMouseLeave={handleSegmentMouseLeave}
            onPointerDownCapture={(e) => {
              if (e.button === 0 && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
                e.stopPropagation();
                e.preventDefault();
                if (selected) {
                  handleSegmentMouseDown(e as any, i, isHorizontal);
                } else {
                  handleLinePointerDown(e);
                }
              }
            }}
          />
        );
      })}
      
      {/* Indicadores de ponto médio do segmento (quando selecionado) */}
      {selected && segmentMidpoints.map((midpoint, i) => {
        const isHovered = hoveredSegmentIndex === midpoint.segmentIndex;
        
        return (
          <g key={`midpoint-${i}`} style={{ pointerEvents: 'none' }}>
            <circle
              cx={midpoint.x}
              cy={midpoint.y}
              r={6}
              fill={isHovered ? '#3b82f6' : 'rgba(59, 130, 246, 0.6)'}
              stroke="#fff"
              strokeWidth={2}
              style={{ 
                filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))',
                transition: 'fill 0.15s'
              }}
            />
          </g>
        );
      })}
      
      {/* Pontos de controle (vértices) */}
      {controlPoints.map((point) => {
        const isHovered = hoveredPointId === point.id;
        const isBeingDragged = draggingPointId === point.id;
        
        return (
          <g key={point.id}>
            <circle
              cx={point.x} cy={point.y} r={16} fill="transparent"
              style={{ cursor: isBeingDragged ? 'grabbing' : 'grab' }}
              onMouseDown={(e) => handlePointMouseDown(e, point.id)}
              onDoubleClick={(e) => handlePointDoubleClick(e, point.id)}
              onMouseEnter={() => setHoveredPointId(point.id)}
              onMouseLeave={() => setHoveredPointId(null)}
            />
            <circle
              cx={point.x} cy={point.y} r={10}
              fill={isBeingDragged ? 'rgba(59, 130, 246, 0.2)' : 'rgba(6, 182, 212, 0.1)'}
              stroke={isBeingDragged ? '#3b82f6' : (isHovered ? '#06b6d4' : 'rgba(6, 182, 212, 0.6)')}
              strokeWidth={isHovered || isBeingDragged ? 2 : 1}
              strokeDasharray={isBeingDragged ? 'none' : '3,3'}
              style={{ pointerEvents: 'none', transition: isBeingDragged ? 'none' : 'all 0.15s' }}
            />
            <circle
              cx={point.x} cy={point.y} r={5}
              fill={isBeingDragged ? '#3b82f6' : (isHovered ? '#0891b2' : '#06b6d4')}
              stroke="#fff" strokeWidth={2}
              style={{ pointerEvents: 'none', filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))', transition: isBeingDragged ? 'none' : 'fill 0.15s' }}
            />
            {isHovered && !isBeingDragged && (
              <text x={point.x} y={point.y - 18} textAnchor="middle" fontSize="9" fill="#6b7280" style={{ pointerEvents: 'none' }}>
                2x clique = remover
              </text>
            )}
          </g>
        );
      })}
      
      {/* Label */}
      {data.label && data.label.length > 0 && !isEditing && (
        <>
          {(() => {
            const fontSize = data.labelFontSize || 14;
            const textWidth = getTextWidth(data.label, fontSize);
            const padding = fontSize * 0.5;
            const height = fontSize * 1.4;
            return (
              <rect
                x={labelPosition.x - textWidth / 2 - padding}
                y={labelPosition.y - height / 2}
                width={textWidth + padding * 2}
                height={height}
                fill="rgba(255, 255, 255, 0.95)"
                stroke="rgba(0,0,0,0.1)"
                strokeWidth={1}
                rx={4}
                style={{ pointerEvents: 'all', cursor: 'pointer' }}
                onDoubleClick={handleLabelDoubleClick}
              />
            );
          })()}
          <text
            x={labelPosition.x} y={labelPosition.y} dy="0.35em"
            textAnchor="middle" dominantBaseline="central"
            fontSize={data.labelFontSize || 14}
            fill={data.labelColor || '#374151'}
            fontWeight={data.labelBold ? 'bold' : 'normal'}
            fontStyle={data.labelItalic ? 'italic' : 'normal'}
            textDecoration={data.labelUnderline ? 'underline' : 'none'}
            style={{ pointerEvents: 'all', userSelect: 'none', cursor: 'pointer' }}
            onDoubleClick={handleLabelDoubleClick}
          >
            {data.label}
          </text>
        </>
      )}

      {/* Editor inline */}
      {isEditing && (
        <EdgeLabelRenderer>
          <div style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelPosition.x}px, ${labelPosition.y}px)`,
            zIndex: 1000,
            pointerEvents: 'all',
          }}>
            <input
              ref={inputRef}
              type="text"
              value={editingText}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              style={{
                padding: '4px 8px',
                fontSize: data.labelFontSize || 14,
                color: data.labelColor || '#374151',
                backgroundColor: 'white',
                border: '2px solid #3B82F6',
                borderRadius: '4px',
                outline: 'none',
                minWidth: '100px',
                textAlign: 'center',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              placeholder="Digite o texto..."
            />
          </div>
        </EdgeLabelRenderer>
      )}
    </g>
  );
};

export const edgeTypes = {
  draggableStep: DraggableStepEdge,
};

export default DraggableStepEdge;
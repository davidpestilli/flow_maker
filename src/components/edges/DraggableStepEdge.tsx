// src/components/edges/DraggableStepEdge.tsx - Edge estilo Draw.io com waypoints
import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { EdgeLabelRenderer, useReactFlow, getSmoothStepPath, BaseEdge } from 'reactflow';
import type { EdgeProps } from 'reactflow';

interface Waypoint {
  x: number;
  y: number;
  id: string;
}

interface DraggableStepEdgeData {
  waypoints?: Waypoint[];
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
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data = {},
  selected
}) => {
  const { setEdges, screenToFlowPosition } = useReactFlow();
  const [draggingWaypointId, setDraggingWaypointId] = useState<string | null>(null);
  const [hoveredWaypointId, setHoveredWaypointId] = useState<string | null>(null);
  
  // Estados para edição inline do label
  const [isEditing, setIsEditing] = useState(false);
  const [editingText, setEditingText] = useState(data.label || '');
  const inputRef = useRef<HTMLInputElement>(null);
  
  const generateId = () => `wp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Waypoints (pontos intermediários)
  const waypoints: Waypoint[] = useMemo(() => {
    return (data.waypoints || []).map((p: any, i: number) => ({
      x: p.x,
      y: p.y,
      id: p.id || `wp-legacy-${i}`
    }));
  }, [data.waypoints]);
  
  // Gera o caminho SVG baseado em waypoints
  // Se não há waypoints, usa o smoothstep padrão do ReactFlow
  // Se há waypoints, conecta: source -> waypoints -> target com linhas retas
  const { edgePath, labelX, labelY } = useMemo(() => {
    if (waypoints.length === 0) {
      // Sem waypoints: usar smoothstep padrão
      const [path, labelX, labelY] = getSmoothStepPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
        borderRadius: 8,
      });
      return { edgePath: path, labelX, labelY };
    }
    
    // Com waypoints: criar caminho com linhas retas passando pelos waypoints
    let path = `M ${sourceX},${sourceY}`;
    
    for (const wp of waypoints) {
      path += ` L ${wp.x},${wp.y}`;
    }
    
    path += ` L ${targetX},${targetY}`;
    
    // Calcular posição do label no meio do caminho
    const allPoints = [
      { x: sourceX, y: sourceY },
      ...waypoints,
      { x: targetX, y: targetY }
    ];
    
    // Encontrar o ponto médio do caminho total
    let totalLength = 0;
    const segments: { start: any; end: any; length: number }[] = [];
    for (let i = 0; i < allPoints.length - 1; i++) {
      const dx = allPoints[i + 1].x - allPoints[i].x;
      const dy = allPoints[i + 1].y - allPoints[i].y;
      const length = Math.sqrt(dx * dx + dy * dy);
      segments.push({ start: allPoints[i], end: allPoints[i + 1], length });
      totalLength += length;
    }
    
    let targetLength = totalLength / 2;
    let labelX = (sourceX + targetX) / 2;
    let labelY = (sourceY + targetY) / 2;
    
    for (const segment of segments) {
      if (targetLength <= segment.length) {
        const t = targetLength / segment.length;
        labelX = segment.start.x + t * (segment.end.x - segment.start.x);
        labelY = segment.start.y + t * (segment.end.y - segment.start.y);
        break;
      }
      targetLength -= segment.length;
    }
    
    return { edgePath: path, labelX, labelY };
  }, [sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, waypoints]);
  
  // Handler para arrastar waypoint
  const handleWaypointMouseDown = useCallback((event: React.MouseEvent, waypointId: string) => {
    event.stopPropagation();
    event.preventDefault();
    setDraggingWaypointId(waypointId);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  }, []);
  
  // Handler para duplo clique no waypoint (remover)
  const handleWaypointDoubleClick = useCallback((event: React.MouseEvent, waypointId: string) => {
    event.stopPropagation();
    event.preventDefault();
    const newWaypoints = waypoints.filter(wp => wp.id !== waypointId);
    setEdges(edges => edges.map(edge =>
      edge.id === id ? { ...edge, data: { ...edge.data, waypoints: newWaypoints } } : edge
    ));
  }, [id, waypoints, setEdges]);
  
  // Handler para clique na linha (criar waypoint)
  const handleEdgeClick = useCallback((event: React.MouseEvent) => {
    // Só criar waypoint se a edge estiver selecionada
    if (!selected) return;
    
    event.stopPropagation();
    event.preventDefault();
    
    const flowPos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    
    // Encontrar em qual segmento inserir o waypoint
    const allPoints = [
      { x: sourceX, y: sourceY },
      ...waypoints,
      { x: targetX, y: targetY }
    ];
    
    let closestSegmentIndex = 0;
    let closestDistance = Infinity;
    
    for (let i = 0; i < allPoints.length - 1; i++) {
      const p1 = allPoints[i];
      const p2 = allPoints[i + 1];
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
      }
    }
    
    // Criar novo waypoint
    const newWaypoint: Waypoint = {
      x: flowPos.x,
      y: flowPos.y,
      id: generateId()
    };
    
    const newWaypoints = [...waypoints];
    newWaypoints.splice(closestSegmentIndex, 0, newWaypoint);
    
    setEdges(edges => edges.map(edge =>
      edge.id === id ? { ...edge, data: { ...edge.data, waypoints: newWaypoints } } : edge
    ));
    
    // Iniciar arraste do novo waypoint
    setDraggingWaypointId(newWaypoint.id);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  }, [id, selected, waypoints, sourceX, sourceY, targetX, targetY, screenToFlowPosition, setEdges]);
  
  // Handler para movimento do mouse durante arraste de waypoint
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!draggingWaypointId) return;
    
    const flowPos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    
    const newWaypoints = waypoints.map(wp =>
      wp.id === draggingWaypointId ? { ...wp, x: flowPos.x, y: flowPos.y } : wp
    );
    
    setEdges(edges => edges.map(edge =>
      edge.id === id ? { ...edge, data: { ...edge.data, waypoints: newWaypoints } } : edge
    ));
  }, [draggingWaypointId, id, waypoints, setEdges, screenToFlowPosition]);
  
  // Handler para soltar o mouse
  const handleMouseUp = useCallback(() => {
    if (!draggingWaypointId) return;
    setDraggingWaypointId(null);
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
  }, [draggingWaypointId]);
  
  // Event listeners para drag de waypoints
  useEffect(() => {
    if (draggingWaypointId) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingWaypointId, handleMouseMove, handleMouseUp]);
  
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
  
  const isDragging = !!draggingWaypointId;
  const getTextWidth = (text: string, fontSize: number) => text.length * fontSize * 0.6;
  
  return (
    <>
      {/* Área de interação invisível para criar waypoints ao clicar */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={20}
        strokeLinecap="round"
        style={{ cursor: selected ? 'crosshair' : 'pointer' }}
        onClick={handleEdgeClick}
      />
      
      {/* Caminho principal visível */}
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: selected ? '#3b82f6' : (style.stroke || '#374151'),
          strokeWidth: selected ? 3 : (Number(style.strokeWidth) || 2),
          transition: isDragging ? 'none' : 'stroke 0.2s, stroke-width 0.2s'
        }}
      />
      
      {/* Waypoints (pontos arrastáveis) */}
      {waypoints.map((wp) => {
        const isHovered = hoveredWaypointId === wp.id;
        const isBeingDragged = draggingWaypointId === wp.id;
        
        return (
          <g key={wp.id}>
            {/* Área de clique maior */}
            <circle
              cx={wp.x}
              cy={wp.y}
              r={16}
              fill="transparent"
              style={{ cursor: isBeingDragged ? 'grabbing' : 'grab' }}
              onMouseDown={(e) => handleWaypointMouseDown(e, wp.id)}
              onDoubleClick={(e) => handleWaypointDoubleClick(e, wp.id)}
              onMouseEnter={() => setHoveredWaypointId(wp.id)}
              onMouseLeave={() => setHoveredWaypointId(null)}
            />
            {/* Círculo externo */}
            <circle
              cx={wp.x}
              cy={wp.y}
              r={10}
              fill={isBeingDragged ? 'rgba(59, 130, 246, 0.2)' : 'rgba(34, 197, 94, 0.1)'}
              stroke={isBeingDragged ? '#3b82f6' : (isHovered ? '#22c55e' : 'rgba(34, 197, 94, 0.6)')}
              strokeWidth={isHovered || isBeingDragged ? 2 : 1}
              strokeDasharray={isBeingDragged ? 'none' : '3,3'}
              style={{ pointerEvents: 'none', transition: isBeingDragged ? 'none' : 'all 0.15s' }}
            />
            {/* Círculo interno */}
            <circle
              cx={wp.x}
              cy={wp.y}
              r={5}
              fill={isBeingDragged ? '#3b82f6' : (isHovered ? '#16a34a' : '#22c55e')}
              stroke="#fff"
              strokeWidth={2}
              style={{ 
                pointerEvents: 'none', 
                filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.2))', 
                transition: isBeingDragged ? 'none' : 'fill 0.15s' 
              }}
            />
            {/* Tooltip */}
            {isHovered && !isBeingDragged && (
              <text 
                x={wp.x} 
                y={wp.y - 18} 
                textAnchor="middle" 
                fontSize="9" 
                fill="#6b7280" 
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                Duplo clique = remover
              </text>
            )}
          </g>
        );
      })}
      
      {/* Instrução quando selecionada */}
      {selected && waypoints.length === 0 && (
        <text 
          x={labelX} 
          y={labelY - 20} 
          textAnchor="middle" 
          fontSize="11" 
          fill="#6b7280"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          Clique para adicionar pontos
        </text>
      )}
      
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
                x={labelX - textWidth / 2 - padding}
                y={labelY - height / 2}
                width={textWidth + padding * 2}
                height={height}
                fill="rgba(255, 255, 255, 0.95)"
                stroke="rgba(0,0,0,0.1)"
                strokeWidth={1}
                rx={4}
                style={{ cursor: 'pointer' }}
                onDoubleClick={handleLabelDoubleClick}
              />
            );
          })()}
          <text
            x={labelX}
            y={labelY}
            dy="0.35em"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={data.labelFontSize || 14}
            fill={data.labelColor || '#374151'}
            fontWeight={data.labelBold ? 'bold' : 'normal'}
            fontStyle={data.labelItalic ? 'italic' : 'normal'}
            textDecoration={data.labelUnderline ? 'underline' : 'none'}
            style={{ userSelect: 'none', cursor: 'pointer' }}
            onDoubleClick={handleLabelDoubleClick}
          >
            {data.label}
          </text>
        </>
      )}

      {/* Editor inline de label */}
      {isEditing && (
        <EdgeLabelRenderer>
          <div style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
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
    </>
  );
};

export const edgeTypes = {
  draggableStep: DraggableStepEdge,
};

export default DraggableStepEdge;
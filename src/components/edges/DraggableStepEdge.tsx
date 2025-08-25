// src/components/edges/DraggableStepEdge.tsx - VERSÃO COM ARRASTE EM UMA DIREÇÃO E EDIÇÃO INLINE
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { EdgeLabelRenderer, useReactFlow } from 'reactflow';
import type { EdgeProps } from 'reactflow';

interface DraggableStepEdgeData {
  controlPoints?: { x: number; y: number }[];
  isDragging?: boolean;
  dragDirection?: 'horizontal' | 'vertical' | null;
  label?: string;        
  labelColor?: string;    
  labelFontSize?: number; 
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
  const [isDragging, setIsDragging] = useState(false);
  const [dragDirection, setDragDirection] = useState<'horizontal' | 'vertical' | null>(null);
  const [initialDragPos, setInitialDragPos] = useState({ x: 0, y: 0 });
  
  // Estados para edição inline
  const [isEditing, setIsEditing] = useState(false);
  const [editingText, setEditingText] = useState(data.label || '');
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Pontos de controle para o caminho em degraus
  const controlPoints = data.controlPoints || [];
  
  /**
   * Calcula o caminho em degraus com alongamento simétrico SIMPLES
   */
  const calculateStepPath = (): string => {
    if (controlPoints.length === 0) {
      // Caminho padrão: horizontal primeiro, depois vertical
      const midX = sourceX + (targetX - sourceX) / 2;
      return `M ${sourceX},${sourceY} L ${midX},${sourceY} L ${midX},${targetY} L ${targetX},${targetY}`;
    }
    
    const point = controlPoints[0];
    const centerX = (sourceX + targetX) / 2;
    const centerY = (sourceY + targetY) / 2;
    
    // Calcular o offset do centro
    const deltaX = point.x - centerX;
    const deltaY = point.y - centerY;
    
    // Determinar se é alongamento horizontal ou vertical
    const isHorizontalElongation = Math.abs(deltaX) > Math.abs(deltaY);
    
    if (isHorizontalElongation) {
      // ALONGAMENTO HORIZONTAL: usar X do ponto arrastado como ponto intermediário
      const intermediateX = point.x;
      return `M ${sourceX},${sourceY} L ${intermediateX},${sourceY} L ${intermediateX},${targetY} L ${targetX},${targetY}`;
      
    } else {
      // ALONGAMENTO VERTICAL: usar Y do ponto arrastado como ponto intermediário  
      const intermediateY = point.y;
      return `M ${sourceX},${sourceY} L ${sourceX},${intermediateY} L ${targetX},${intermediateY} L ${targetX},${targetY}`;
    }
  };
  
  /**
   * Usa uma abordagem mais generosa para garantir que o texto sempre caiba
   */
  const getTextWidth = (text: string, fontSize: number) => {
    // Usar uma estimativa mais generosa para evitar overflow
    const averageCharWidth = fontSize * 0.7; // Mais generoso
    return text.length * averageCharWidth;
  };

  /**
   * Calcula a posição do ponto de controle arrastável
   */
  const getDragPoint = () => {
    if (controlPoints.length > 0) {
      // Se há pontos de controle, usar o primeiro
      return controlPoints[0];
    }
    
    // Posição padrão no meio da conexão
    return {
      x: sourceX + (targetX - sourceX) / 2,
      y: sourceY + (targetY - sourceY) / 2
    };
  };
  
  const dragPoint = getDragPoint();
  const edgePath = calculateStepPath();
  
  // Handlers para edição inline
  const handleLabelDoubleClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    setIsEditing(true);
    setEditingText(data.label || '');
  }, [data.label]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditingText(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditingText(data.label || '');
    }
  };

  const handleSave = () => {
    // Atualizar diretamente no ReactFlow
    setEdges(edges => edges.map(edge => 
      edge.id === id 
        ? { 
            ...edge, 
            data: { 
              ...edge.data, 
              label: editingText
            } 
          }
        : edge
    ));
    setIsEditing(false);
  };

  const handleBlur = () => {
    handleSave();
  };

  // Focar no input quando entrar em modo de edição
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);
  
  /**
   * Inicia o arraste do ponto de controle
   */
  const handleMouseDown = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    
    const flowPos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    
    setIsDragging(true);
    setInitialDragPos(flowPos);
    setDragDirection(null); // Ainda não definida
    
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'grabbing';
  }, [screenToFlowPosition]);
  
  /**
   * Atualiza a posição durante o arraste - CRESCIMENTO SIMÉTRICO
   */
  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!isDragging) return;
    
    const flowPos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    
    // Calcular movimento desde o início do arraste
    const deltaX = Math.abs(flowPos.x - initialDragPos.x);
    const deltaY = Math.abs(flowPos.y - initialDragPos.y);
    
    // Definir direção na primeira movimentação significativa (threshold de 10px)
    let currentDirection = dragDirection;
    if (!currentDirection && (deltaX > 10 || deltaY > 10)) {
      currentDirection = deltaX > deltaY ? 'horizontal' : 'vertical';
      setDragDirection(currentDirection);
    }
    
    // Se ainda não há direção definida, não mover
    if (!currentDirection) return;
    
    // Calcular centro original da conexão
    const centerX = sourceX + (targetX - sourceX) / 2;
    const centerY = sourceY + (targetY - sourceY) / 2;
    
    let newX, newY;
    
    if (currentDirection === 'horizontal') {
      // Movimento horizontal - calcular distância do centro
      const distanceFromCenter = Math.abs(flowPos.x - centerX);
      
      // Aplicar o alongamento simetricamente
      // Se arrastar para direita do centro, usar posição positiva
      // Se arrastar para esquerda do centro, usar posição negativa
      const direction = flowPos.x > centerX ? 1 : -1;
      newX = centerX + (distanceFromCenter * direction);
      newY = controlPoints.length > 0 ? controlPoints[0].y : centerY;
      
    } else {
      // Movimento vertical - calcular distância do centro
      const distanceFromCenter = Math.abs(flowPos.y - centerY);
      
      // Aplicar o alongamento simetricamente
      // Se arrastar para baixo do centro, usar posição positiva
      // Se arrastar para cima do centro, usar posição negativa
      const direction = flowPos.y > centerY ? 1 : -1;
      newX = controlPoints.length > 0 ? controlPoints[0].x : centerX;
      newY = centerY + (distanceFromCenter * direction);
    }
    
    // Atualizar o ponto de controle na edge
    const newControlPoints = [{ x: newX, y: newY }];
    
    setEdges(edges => edges.map(edge => 
      edge.id === id 
        ? { 
            ...edge, 
            data: { 
              ...edge.data, 
              controlPoints: newControlPoints,
              isDragging: true,
              dragDirection: currentDirection
            } 
          }
        : edge
    ));
  }, [isDragging, dragDirection, initialDragPos, id, setEdges, screenToFlowPosition, sourceX, sourceY, targetX, targetY, controlPoints]);
  
  /**
   * Finaliza o arraste
   */
  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    
    setIsDragging(false);
    setDragDirection(null);
    
    // Restaurar cursor
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
    
    // Remove o flag de dragging da edge
    setEdges(edges => edges.map(edge => 
      edge.id === id 
        ? { 
            ...edge, 
            data: { 
              ...edge.data, 
              isDragging: false,
              dragDirection: null
            } 
          }
        : edge
    ));
  }, [isDragging, id, setEdges]);
  
  /**
   * Event listeners globais para o arraste
   */
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove, { passive: false });
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);
  
  return (
    <>
      {/* Caminho principal da conexão */}
      <path
        id={id}
        style={{
          ...style,
          stroke: selected ? '#ff6b6b' : (style.stroke || '#b1b1b7'),
          strokeWidth: selected ? 3 : (style.strokeWidth || 2),
          fill: 'none',
          transition: isDragging ? 'none' : 'stroke 0.2s, stroke-width 0.2s'
        }}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      
      {/* Caminho invisível mais grosso para facilitar seleção */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={15}
        className="react-flow__edge-interaction"
      />
      
      {/* Linhas guia quando arrastando */}
      {selected && isDragging && dragDirection && (
        <g>
          {dragDirection === 'horizontal' && (
            <>
              {/* Linha guia horizontal */}
              <line
                x1={sourceX - 50}
                y1={dragPoint.y}
                x2={targetX + 50}
                y2={dragPoint.y}
                stroke="rgba(59, 130, 246, 0.4)"
                strokeWidth={1}
                strokeDasharray="4,4"
                style={{ pointerEvents: 'none' }}
              />
              <text
                x={dragPoint.x}
                y={dragPoint.y - 25}
                textAnchor="middle"
                fontSize="10"
                fill="#3b82f6"
                fontWeight="600"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                ↔ Alongamento Simétrico
              </text>
            </>
          )}
          
          {dragDirection === 'vertical' && (
            <>
              {/* Linha guia vertical */}
              <line
                x1={dragPoint.x}
                y1={sourceY - 50}
                x2={dragPoint.x}
                y2={targetY + 50}
                stroke="rgba(59, 130, 246, 0.4)"
                strokeWidth={1}
                strokeDasharray="4,4"
                style={{ pointerEvents: 'none' }}
              />
              <text
                x={dragPoint.x + 25}
                y={dragPoint.y}
                textAnchor="middle"
                fontSize="10"
                fill="#3b82f6"
                fontWeight="600"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                ↕ Alongamento Simétrico
              </text>
            </>
          )}
        </g>
      )}
      
      {/* Ponto de controle arrastável (visível apenas quando selecionado) */}
      {selected && (
        <>
          {/* Área de clique maior */}
          <circle
            cx={dragPoint.x}
            cy={dragPoint.y}
            r={20}
            fill="transparent"
            style={{ 
              cursor: isDragging ? 'grabbing' : 'grab',
              pointerEvents: 'all'
            }}
            onMouseDown={handleMouseDown}
          />
          
          {/* Círculo principal do ponto de controle */}
          <circle
            cx={dragPoint.x}
            cy={dragPoint.y}
            r={8}
            fill={isDragging ? '#3b82f6' : '#4f46e5'}
            stroke="#ffffff"
            strokeWidth={3}
            style={{
              cursor: isDragging ? 'grabbing' : 'grab',
              pointerEvents: 'none',
              transition: isDragging ? 'none' : 'fill 0.2s',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))'
            }}
          />
          
          {/* Indicador visual de área arrastável */}
          <circle
            cx={dragPoint.x}
            cy={dragPoint.y}
            r={15}
            fill="rgba(79, 70, 229, 0.1)"
            stroke="rgba(79, 70, 229, 0.3)"
            strokeWidth={2}
            strokeDasharray="3,3"
            style={{
              opacity: isDragging ? 0.8 : 0.4,
              pointerEvents: 'none',
              transition: 'opacity 0.2s'
            }}
          />
          
          {/* Indicadores de direção quando não está arrastando */}
          {!isDragging && (
            <g>
              {/* Seta horizontal */}
              <path
                d={`M ${dragPoint.x - 12},${dragPoint.y} L ${dragPoint.x - 8},${dragPoint.y - 3} L ${dragPoint.x - 8},${dragPoint.y + 3} Z`}
                fill="rgba(79, 70, 229, 0.6)"
                style={{ pointerEvents: 'none' }}
              />
              <path
                d={`M ${dragPoint.x + 12},${dragPoint.y} L ${dragPoint.x + 8},${dragPoint.y - 3} L ${dragPoint.x + 8},${dragPoint.y + 3} Z`}
                fill="rgba(79, 70, 229, 0.6)"
                style={{ pointerEvents: 'none' }}
              />
              
              {/* Seta vertical */}
              <path
                d={`M ${dragPoint.x},${dragPoint.y - 12} L ${dragPoint.x - 3},${dragPoint.y - 8} L ${dragPoint.x + 3},${dragPoint.y - 8} Z`}
                fill="rgba(79, 70, 229, 0.6)"
                style={{ pointerEvents: 'none' }}
              />
              <path
                d={`M ${dragPoint.x},${dragPoint.y + 12} L ${dragPoint.x - 3},${dragPoint.y + 8} L ${dragPoint.x + 3},${dragPoint.y + 8} Z`}
                fill="rgba(79, 70, 229, 0.6)"
                style={{ pointerEvents: 'none' }}
              />
            </g>
          )}
        </>
      )}
      
      {/* Label da edge (se houver) */}
      {selected && !isDragging && (
        <text
          x={dragPoint.x}
          y={dragPoint.y - 30}
          textAnchor="middle"
          fontSize="11"
          fill="#6b7280"
          fontWeight="500"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          Arraste para alongamento simétrico
        </text>
      )}

      {/* Renderização do texto da conexão com fundo igual às conexões normais */}
      {data.label && data.label.length > 0 && !isEditing && (
        <>
          {/* Fundo branco com borda igual às conexões normais */}
          {(() => {
            const fontSize = data.labelFontSize || 14;
            const textWidth = getTextWidth(data.label, fontSize);
            // Aumentar padding para compensar possíveis imprecisões na estimativa
            const padding = fontSize * 0.5;
            const height = fontSize * 1.4;
            
            return (
              <rect
                x={dragPoint.x - textWidth / 2 - padding}
                y={dragPoint.y - height / 2}
                width={textWidth + padding * 2}
                height={height}
                fill="rgba(255, 255, 255, 0.9)"
                stroke="rgba(0,0,0,0.1)"
                strokeWidth={1}
                rx={fontSize * 0.15}
                ry={fontSize * 0.15}
                style={{ pointerEvents: 'all', cursor: 'pointer' }}
                onDoubleClick={handleLabelDoubleClick}
              />
            );
          })()}
          {/* Texto centralizado */}
          {(() => {
            const fontSize = data.labelFontSize || 14;
            const textWidth = getTextWidth(data.label, fontSize);
            const padding = fontSize * 0.4;
            const height = fontSize * 1.4;
            
            // Calcular o centro exato do retângulo
            const rectCenterX = dragPoint.x;
            const rectCenterY = dragPoint.y;
            
            return (
              <text
                x={rectCenterX}
                y={rectCenterY}
                dy="0.35em"
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fill={data.labelColor || '#374151'}
                fontWeight={data.labelBold ? 'bold' : 'normal'}
                fontStyle={data.labelItalic ? 'italic' : 'normal'}
                textDecoration={data.labelUnderline ? 'underline' : 'none'}
                style={{ pointerEvents: 'all', userSelect: 'none', cursor: 'pointer' }}
                onDoubleClick={handleLabelDoubleClick}
              >
                {data.label}
              </text>
            );
          })()}
        </>
      )}

      {/* Placeholder para adicionar texto quando não há label */}
      {(!data.label || data.label.length === 0) && !isEditing && selected && (
        <>
          {/* Fundo semi-transparente para o placeholder */}
          <rect
            x={dragPoint.x - 85}
            y={dragPoint.y - 8}
            width={170}
            height={16}
            fill="rgba(255, 255, 255, 0.7)"
            stroke="rgba(156, 163, 175, 0.3)"
            strokeWidth={1}
            rx={2}
            ry={2}
            style={{ pointerEvents: 'all', cursor: 'pointer' }}
            onDoubleClick={handleLabelDoubleClick}
          />
          <text
            x={dragPoint.x}
            y={dragPoint.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={10}
            fill="#9CA3AF"
            style={{ pointerEvents: 'all', userSelect: 'none', cursor: 'pointer' }}
            onDoubleClick={handleLabelDoubleClick}
          >
            Duplo clique para adicionar texto
          </text>
        </>
      )}

      {/* Renderização da edição inline usando EdgeLabelRenderer */}
      {isEditing && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${dragPoint.x}px, ${dragPoint.y}px)`,
              zIndex: 1000,
              pointerEvents: 'all',
            }}
          >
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
              placeholder="Digite o texto da conexão..."
            />
          </div>
        </EdgeLabelRenderer>
      )}

    </>
  );
};

// Export do mapa de tipos para usar no ReactFlow
export const edgeTypes = {
  draggableStep: DraggableStepEdge,
};

export default DraggableStepEdge;
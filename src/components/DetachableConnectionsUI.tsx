// components/DetachableConnectionsUI.tsx
import React, { useEffect } from 'react';
import { 
  useDetachableConnections, 
  useDetachableConnectionsDrag 
} from '../hooks/useDetachableConnections';
import type { 
  DetachableEdge, 
  Position,
  NodeWithHandles 
} from '../types/detachableConnections';
import { ConnectionState } from '../types/detachableConnections';

interface DetachableConnectionsUIProps {
  // Dados do fluxo
  nodes: NodeWithHandles[];
  edges: any[];
  
  // Callbacks para integração
  onEdgesChange: (edges: any[]) => void;
  onNodeClick?: (nodeId: string) => void;
  
  // Configurações visuais
  canvasRef: React.RefObject<HTMLDivElement>;
  width?: number;
  height?: number;
  
  // Estado do editor
  isReadOnly?: boolean;
}

/**
 * Componente principal para renderizar conexões desacopláveis
 */
export function DetachableConnectionsUI({
  nodes,
  edges,
  onEdgesChange,
  onNodeClick,
  canvasRef,
  width = 800,
  height = 600,
  isReadOnly = false
}: DetachableConnectionsUIProps) {
  const {
    edges: detachableEdges,
    dragState,
    isInitialized,
    initialize,
    startDetaching,
    updateDragPosition,
    completeDetaching,
    startReattaching,
    completeReattaching,
    cancelOperation,
    getConnectedEdges
  } = useDetachableConnections();
  
  // Inicializar sistema quando dados mudarem
  useEffect(() => {
    if (nodes.length > 0 && edges.length > 0) {
      initialize(edges, nodes);
    }
  }, [nodes, edges, initialize]);
  
  // Sincronizar mudanças de edges com o componente pai
  useEffect(() => {
    if (isInitialized) {
      const connectedEdges = getConnectedEdges();
      const standardEdges = connectedEdges.map(edge => ({
        id: edge.id,
        from: edge.from,
        to: edge.to,
        label: edge.label,
        color: edge.color,
        style: edge.style,
        animated: edge.animated
      }));
      onEdgesChange(standardEdges);
    }
  }, [detachableEdges, isInitialized, getConnectedEdges, onEdgesChange]);
  
  // Gerenciar eventos globais de drag
  useDetachableConnectionsDrag(
    dragState.isDragging,
    updateDragPosition,
    () => {
      if (dragState.draggedEdgeId) {
        completeDetaching(dragState.draggedEdgeId);
      }
    }
  );
  
  // Handlers de eventos
  const handleEdgeMouseDown = (e: React.MouseEvent, edgeId: string) => {
    if (isReadOnly) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const mousePosition = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    
    startDetaching(edgeId, mousePosition);
  };
  
  const handleNodeMouseUp = (e: React.MouseEvent, nodeId: string) => {
    if (!dragState.isDragging || !dragState.draggedEdgeId) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    // Tentar reconectar
    if (startReattaching(dragState.draggedEdgeId, nodeId)) {
      completeReattaching(dragState.draggedEdgeId);
    } else {
      cancelOperation(dragState.draggedEdgeId);
    }
  };
  
  const handleCanvasClick = (e: React.MouseEvent) => {
    if (dragState.isDragging && dragState.draggedEdgeId) {
      // Cancelar operação se clicar no canvas
      cancelOperation(dragState.draggedEdgeId);
    }
  };
  
  return (
    <div 
      ref={canvasRef}
      style={{ 
        position: 'relative', 
        width, 
        height, 
        overflow: 'hidden',
        cursor: dragState.isDragging ? 'grabbing' : 'default'
      }}
      onClick={handleCanvasClick}
    >
      {/* Renderizar nós */}
      {nodes.map(node => (
        <NodeComponent
          key={node.id}
          node={node}
          isDragTarget={dragState.validTargets.includes(node.id)}
          isInvalidTarget={dragState.invalidTargets.includes(node.id)}
          onMouseUp={(e) => handleNodeMouseUp(e, node.id)}
          onClick={() => onNodeClick?.(node.id)}
          showHandles={!isReadOnly}
        />
      ))}
      
      {/* Renderizar conexões */}
      <svg
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 1
        }}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="10"
            refY="3.5"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3.5, 0 7"
              fill="#666"
            />
          </marker>
        </defs>
        
        {detachableEdges.map(edge => (
          <EdgeComponent
            key={edge.id}
            edge={edge}
            nodes={nodes}
            onMouseDown={(e) => handleEdgeMouseDown(e, edge.id)}
            isReadOnly={isReadOnly}
          />
        ))}
      </svg>
      
      {/* Renderizar validação */}
      {dragState.isDragging && (
        <DragFeedback
          dragState={dragState}
          mousePosition={dragState.mousePosition}
        />
      )}
    </div>
  );
}

/**
 * Componente para renderizar um nó
 */
interface NodeComponentProps {
  node: NodeWithHandles;
  isDragTarget: boolean;
  isInvalidTarget: boolean;
  onMouseUp: (e: React.MouseEvent) => void;
  onClick: () => void;
  showHandles: boolean;
}

function NodeComponent({
  node,
  isDragTarget,
  isInvalidTarget,
  onMouseUp,
  onClick,
  showHandles
}: NodeComponentProps) {
  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    left: node.position.x,
    top: node.position.y,
    padding: '12px 16px',
    backgroundColor: '#ffffff',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    userSelect: 'none',
    zIndex: 2
  };
  
  // Aplicar estilos baseados no estado
  if (isDragTarget) {
    baseStyle.borderColor = '#10b981';
    baseStyle.backgroundColor = '#ecfdf5';
    baseStyle.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.1)';
  } else if (isInvalidTarget) {
    baseStyle.borderColor = '#ef4444';
    baseStyle.backgroundColor = '#fef2f2';
  }
  
  return (
    <div
      style={baseStyle}
      onMouseUp={onMouseUp}
      onClick={onClick}
    >
      {node.data.label}
      
      {/* Handles de conexão */}
      {showHandles && (
        <>
          <ConnectionHandleComponent
            position="left"
            type="target"
            visible={isDragTarget}
          />
          <ConnectionHandleComponent
            position="right"
            type="source"
            visible={false}
          />
        </>
      )}
    </div>
  );
}

/**
 * Componente para renderizar handles de conexão
 */
interface ConnectionHandleComponentProps {
  position: 'top' | 'right' | 'bottom' | 'left';
  type: 'source' | 'target';
  visible: boolean;
}

function ConnectionHandleComponent({
  position,
  type,
  visible
}: ConnectionHandleComponentProps) {
  const getPositionStyle = (): React.CSSProperties => {
    const baseStyle: React.CSSProperties = {
      position: 'absolute',
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      backgroundColor: type === 'source' ? '#3b82f6' : '#10b981',
      border: '2px solid #ffffff',
      opacity: visible ? 1 : 0,
      transition: 'opacity 0.2s ease',
      zIndex: 3
    };
    
    switch (position) {
      case 'top':
        return { ...baseStyle, top: '-6px', left: '50%', transform: 'translateX(-50%)' };
      case 'right':
        return { ...baseStyle, right: '-6px', top: '50%', transform: 'translateY(-50%)' };
      case 'bottom':
        return { ...baseStyle, bottom: '-6px', left: '50%', transform: 'translateX(-50%)' };
      case 'left':
        return { ...baseStyle, left: '-6px', top: '50%', transform: 'translateY(-50%)' };
    }
  };
  
  return <div style={getPositionStyle()} />;
}

/**
 * Componente para renderizar uma conexão
 */
interface EdgeComponentProps {
  edge: DetachableEdge;
  nodes: NodeWithHandles[];
  onMouseDown: (e: React.MouseEvent) => void;
  isReadOnly: boolean;
}

function EdgeComponent({
  edge,
  nodes,
  onMouseDown,
  isReadOnly
}: EdgeComponentProps) {
  const fromNode = nodes.find(n => n.id === edge.from);
  const toNode = nodes.find(n => n.id === edge.to);
  
  if (!fromNode) return null;
  
  // Calcular posições das conexões
  const startPos = {
    x: fromNode.position.x + 80, // Ajustar baseado no tamanho do nó
    y: fromNode.position.y + 20
  };
  
  let endPos: Position;
  
  if (edge.state === ConnectionState.FLOATING && edge.floatingPosition) {
    endPos = edge.floatingPosition;
  } else if (toNode) {
    endPos = {
      x: toNode.position.x,
      y: toNode.position.y + 20
    };
  } else {
    return null;
  }
  
  // Estilos baseados no estado
  const getStrokeProps = () => {
    switch (edge.state) {
      case ConnectionState.FLOATING:
        return {
          stroke: '#f59e0b',
          strokeDasharray: '5,5',
          opacity: 0.7
        };
      case ConnectionState.DETACHING:
        return {
          stroke: '#ef4444',
          strokeDasharray: '3,3',
          opacity: 0.8
        };
      case ConnectionState.REATTACHING:
        return {
          stroke: '#10b981',
          strokeDasharray: '2,2',
          opacity: 0.9
        };
      default:
        return {
          stroke: edge.color || '#64748b',
          strokeDasharray: edge.style === 'dashed' ? '5,5' : 'none',
          opacity: 1
        };
    }
  };
  
  const strokeProps = getStrokeProps();
  
  return (
    <g>
      <path
        d={`M ${startPos.x} ${startPos.y} L ${endPos.x} ${endPos.y}`}
        fill="none"
        strokeWidth="2"
        markerEnd="url(#arrowhead)"
        style={{
          pointerEvents: isReadOnly ? 'none' : 'stroke',
          cursor: isReadOnly ? 'default' : 'grab'
        }}
        onMouseDown={onMouseDown}
        {...strokeProps}
      />
      
      {/* Label da conexão */}
      {edge.label && (
        <text
          x={(startPos.x + endPos.x) / 2}
          y={(startPos.y + endPos.y) / 2 - 8}
          textAnchor="middle"
          fontSize="12"
          fill="#64748b"
          style={{ pointerEvents: 'none' }}
        >
          {edge.label}
        </text>
      )}
    </g>
  );
}

/**
 * Componente para feedback visual durante drag
 */
interface DragFeedbackProps {
  dragState: any;
  mousePosition: Position;
}

function DragFeedback({ dragState, mousePosition }: DragFeedbackProps) {
  if (!dragState.isDragging) return null;
  
  return (
    <div
      style={{
        position: 'absolute',
        left: mousePosition.x - 10,
        top: mousePosition.y - 10,
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        backgroundColor: '#f59e0b',
        border: '2px solid #ffffff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        pointerEvents: 'none',
        zIndex: 1000
      }}
    />
  );
}
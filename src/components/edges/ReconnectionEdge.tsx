// src/components/edges/ReconnectionEdge.tsx - Edge com gradiente de duas cores
import React, { useEffect } from 'react';
import { EdgeLabelRenderer } from 'reactflow';
import type { EdgeProps } from 'reactflow';

interface ReconnectionEdgeData {
  label?: string;
  labelColor?: string;
  labelSize?: number;
  labelBold?: boolean;
  labelItalic?: boolean;
  labelUnderline?: boolean;
  primaryColor?: string;   // Cor da primeira metade (source → meio)
  secondaryColor?: string; // Cor da segunda metade (meio → target)
  width?: number;
  opacity?: number;
  animated?: boolean;
}

interface ReconnectionEdgeProps extends EdgeProps {
  data?: ReconnectionEdgeData;
}

export const ReconnectionEdge: React.FC<ReconnectionEdgeProps> = ({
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
  // Adicionar estilo CSS para animação
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes dash {
        to {
          stroke-dashoffset: -10;
        }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  const primaryColor = data.primaryColor || '#10b981';   // Verde por padrão
  const secondaryColor = data.secondaryColor || '#ef4444'; // Vermelho por padrão
  const width = data.width || 2;
  const opacity = data.opacity || 1;

  // Calcular ponto médio
  const midX = sourceX + (targetX - sourceX) / 2;
  const midY = sourceY + (targetY - sourceY) / 2;

  // Calcular posição do label no meio da linha
  const labelX = midX;
  const labelY = midY;

  return (
    <g>
      {/* Área invisível maior para facilitar cliques */}
      <path
        id={id}
        d={`M ${sourceX},${sourceY} L ${targetX},${targetY}`}
        style={{
          stroke: 'transparent',
          strokeWidth: Math.max(width * 3, 12), // Área clicável maior
          cursor: 'pointer',
          pointerEvents: 'stroke'
        }}
        className="react-flow__edge-path"
        data-testid={`rf__edge-${id}`}
      />

      {/* Primeira metade - da origem até o meio (Verde) */}
      <path
        d={`M ${sourceX},${sourceY} L ${midX},${midY}`}
        style={{
          ...style,
          stroke: primaryColor,
          strokeWidth: width,
          opacity: opacity,
          pointerEvents: 'none'
        }}
        className="react-flow__edge-path"
      />

      {/* Segunda metade - do meio até o destino (Vermelho) */}
      <path
        d={`M ${midX},${midY} L ${targetX},${targetY}`}
        style={{
          ...style,
          stroke: secondaryColor,
          strokeWidth: width,
          opacity: opacity,
          pointerEvents: 'none'
        }}
        markerEnd={markerEnd}
        className="react-flow__edge-path"
      />

      {/* Ponto de transição no meio para melhor visual */}
      <circle
        cx={midX}
        cy={midY}
        r={width}
        fill={primaryColor}
        style={{ 
          opacity: opacity,
          pointerEvents: 'none'
        }}
      />

      {/* Indicador visual quando selecionado */}
      {selected && (
        <path
          d={`M ${sourceX},${sourceY} L ${targetX},${targetY}`}
          style={{
            stroke: '#3b82f6',
            strokeWidth: width + 2,
            opacity: 0.3,
            pointerEvents: 'none',
            strokeDasharray: '5,5',
            animation: 'dash 1s linear infinite'
          }}
        />
      )}

      {/* Renderizar label se existir */}
      {data.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              background: 'rgba(255, 255, 255, 0.9)',
              padding: '2px 6px',
              borderRadius: '3px',
              fontSize: `${data.labelSize || 12}px`,
              color: data.labelColor || '#374151',
              fontWeight: data.labelBold ? 'bold' : 'normal',
              fontStyle: data.labelItalic ? 'italic' : 'normal',
              textDecoration: data.labelUnderline ? 'underline' : 'none',
              pointerEvents: 'none',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(0, 0, 0, 0.1)',
              whiteSpace: 'nowrap'
            }}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </g>
  );
};

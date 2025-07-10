// Criar um novo componente CustomMiniMap.tsx
import React, { useState } from 'react';
import { MiniMap } from 'reactflow';

interface CustomMiniMapProps {
  nodeColor?: (node: any) => string;
  nodeStrokeWidth?: number;
  maskColor?: string;
  defaultOpen?: boolean;
}

export const CustomMiniMap: React.FC<CustomMiniMapProps> = ({
  nodeColor,
  nodeStrokeWidth = 3,
  maskColor = "rgb(240, 240, 240, 0.6)",
  defaultOpen = true
}) => {
  const [isMinimapVisible, setIsMinimapVisible] = useState(defaultOpen);

  if (!isMinimapVisible) {
    // Mostrar apenas um botão para reabrir o minimap
    return (
      <div style={{
        position: 'absolute',
        bottom: '20px',
        right: '20px',
        zIndex: 1000,
      }}>
        <button
          onClick={() => setIsMinimapVisible(true)}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 12px',
            cursor: 'pointer',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: '500'
          }}
          title="Mostrar minimap"
        >
          <span>🗺️</span>
          <span>Minimap</span>
        </button>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Minimap padrão */}
      <MiniMap 
        nodeColor={nodeColor}
        nodeStrokeWidth={nodeStrokeWidth}
        maskColor={maskColor}
      />
      
      {/* Botão X para fechar */}
      <button
        onClick={() => setIsMinimapVisible(false)}
        style={{
          position: 'absolute',
          top: '8px',
          right: '8px',
          backgroundColor: '#ef4444',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          fontSize: '12px',
          fontWeight: 'bold',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
          zIndex: 1001,
          transition: 'all 0.2s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#dc2626';
          e.currentTarget.style.transform = 'scale(1.1)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#ef4444';
          e.currentTarget.style.transform = 'scale(1)';
        }}
        title="Fechar minimap"
      >
        ✕
      </button>
    </div>
  );
};
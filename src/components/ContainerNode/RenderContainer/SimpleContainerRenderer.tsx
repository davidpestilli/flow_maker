// RenderContainer/SimpleContainerRenderer.tsx - Renderizador para containers simples
import React from 'react';
import type { ContainerData } from '../../../types/containers';

// Renderizar container simples
export const renderSimpleContainer = (
  baseStyle: React.CSSProperties,
  containerData: ContainerData,
  editLogic: any,
  readOnly = false
) => (
  <div style={baseStyle}>
    {/* Título */}
    <div 
      style={{
        backgroundColor: containerData.titleBackgroundColor || '#e2e8f0',
        padding: '8px 12px',
        borderBottom: `1px solid ${containerData.borderColor || '#64748b'}`,
        fontSize: '14px',
        fontWeight: '600',
        color: containerData.titleTextColor || '#1e293b',
        cursor: readOnly ? 'default' : (containerData.titleEditable ? 'text' : 'default'),
      }}
      onDoubleClick={readOnly ? undefined : editLogic.handleTitleDoubleClick}
    >
      {!readOnly && editLogic.isEditingTitle ? (
        <input
          ref={editLogic.titleInputRef}
          value={editLogic.editingText}
          onChange={(e) => editLogic.setEditingText(e.target.value)}
          onBlur={editLogic.handleTitleSubmit}
          onKeyDown={editLogic.handleTitleKeyDown}
          style={{
            background: 'transparent',
            border: 'none',
            outline: 'none',
            width: '100%',
            fontSize: 'inherit',
            fontWeight: 'inherit',
            color: 'inherit',
          }}
        />
      ) : (
        containerData.title
      )}
    </div>
    
    {/* Área de conteúdo */}
    <div style={{
      padding: '16px',
      height: 'calc(100% - 48px)',
      position: 'relative',
    }}>
      {/* Placeholder para formas */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        color: '#94a3b8',
        fontSize: '12px',
        textAlign: 'center',
        pointerEvents: 'none',
      }}>
      </div>
    </div>
  </div>
);
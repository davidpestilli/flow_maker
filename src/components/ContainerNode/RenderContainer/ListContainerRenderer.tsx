// RenderContainer/ListContainerRenderer.tsx - Renderizador para containers de lista
import React from 'react';
import type { ContainerData } from '../../../types/containers';

// Renderizar container de lista
export const renderListContainer = (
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
    
    {/* Lista de itens */}
    <div style={{ padding: '12px', height: 'calc(100% - 48px)', overflow: 'auto' }}>
      {containerData.listItems?.map((item, index) => (
        <div
          key={item.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '8px',
            fontSize: '14px',
            color: '#374151',
          }}
        >
          {/* Bullet */}
          <span style={{ 
            marginRight: '8px', 
            width: '16px',
            color: '#6b7280'
          }}>
            {item.bulletStyle === 'dot' && '•'}
            {item.bulletStyle === 'dash' && '–'}
            {item.bulletStyle === 'number' && `${index + 1}.`}
            {item.bulletStyle === 'arrow' && '→'}
          </span>
          
          {/* Texto do item */}
          <span
            style={{ 
              flex: 1, 
              cursor: readOnly ? 'default' : 'text',
              textDecoration: item.completed ? 'line-through' : 'none',
              opacity: item.completed ? 0.6 : 1,
            }}
            onDoubleClick={readOnly ? undefined : (e) => editLogic.handleListItemDoubleClick(e, item.id)}
          >
            {!readOnly && editLogic.isEditingListItem === item.id ? (
              <input
                ref={editLogic.listInputRef}
                value={editLogic.editingText}
                onChange={(e) => editLogic.setEditingText(e.target.value)}
                onBlur={editLogic.handleListItemSubmit}
                onKeyDown={editLogic.handleListItemKeyDown}
                style={{
                  background: 'transparent',
                  border: '1px solid #64748b',
                  outline: 'none',
                  width: '100%',
                  fontSize: 'inherit',
                  color: 'inherit',
                }}
              />
            ) : (
              item.text
            )}
          </span>
        </div>
      ))}
      
      {!readOnly && (
      <button
        style={{
          background: 'none',
          border: '1px dashed #94a3b8',
          color: '#6b7280',
          padding: '8px',
          borderRadius: '4px',
          width: '100%',
          fontSize: '12px',
          cursor: 'pointer',
        }}
        onClick={editLogic.handleAddListItem}
      >
        + Adicionar item
      </button>
      )}
    </div>
  </div>
);
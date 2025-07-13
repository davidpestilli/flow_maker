// PainelResumo/ContainerRenderer.tsx - Módulo de renderização para diferentes tipos de container
import React from 'react';
import type { ContainerData } from '../../types/containers';

// Renderizar container simples
const renderSimpleContainer = (baseStyle: React.CSSProperties, containerData: ContainerData, editLogic: any) => (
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
        cursor: containerData.titleEditable ? 'text' : 'default',
      }}
      onDoubleClick={editLogic.handleTitleDoubleClick}
    >
      {editLogic.isEditingTitle ? (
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

// Renderizar pool horizontal
const renderHorizontalPool = (baseStyle: React.CSSProperties, containerData: ContainerData, editLogic: any) => (
  <div style={baseStyle}>
    {/* Título do Pool */}
    <div 
      style={{
        position: 'absolute',
        left: '-60px',
        top: '50%',
        // CORREÇÃO PRINCIPAL: Usar uma abordagem diferente para evitar movimento
        transform: 'translateY(-50%) rotate( 180deg)',
        writingMode: 'vertical-rl', // Texto vertical sem rotação
        textOrientation: 'mixed',
        fontSize: '14px',
        fontWeight: '600',
        color: containerData.titleTextColor || '#1e293b',
        cursor: containerData.titleEditable ? 'text' : 'default',
        whiteSpace: 'nowrap',
        textAlign: 'center',
      }}
      onDoubleClick={editLogic.handleTitleDoubleClick}
    >
      {editLogic.isEditingTitle ? (
        <input
          ref={editLogic.titleInputRef}
          value={editLogic.editingText}
          onChange={(e) => editLogic.setEditingText(e.target.value)}
          onBlur={editLogic.handleTitleSubmit}
          onKeyDown={editLogic.handleTitleKeyDown}
          style={{
            background: 'white',
            border: '1px solid #64748b',
            outline: 'none',
            width: '100%',
            fontSize: 'inherit',
            fontWeight: 'inherit',
            color: 'inherit',
            textAlign: 'center',
            writingMode: 'vertical-rl', // Manter texto vertical mesmo no input
            textOrientation: 'mixed',
          }}
        />
      ) : (
        containerData.title
      )}
    </div>

    {/* Lanes Horizontais */}
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {containerData.lanes?.map((lane, index) => (
        <div
          key={lane.id}
          style={{
            flex: 1,
            backgroundColor: lane.backgroundColor || '#f1f5f9',
            borderBottom: index < (containerData.lanes?.length || 0) - 1 ? 
              `1px solid ${lane.borderColor || '#64748b'}` : 'none',
            display: 'flex',
            position: 'relative',
          }}
        >
          {/* Label da Lane */}
          <div
            style={{
              width: '80px',
              backgroundColor: '#f8fafc',
              borderRight: `1px solid ${lane.borderColor || '#64748b'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: '500',
              color: lane.textColor || '#1e293b',
              cursor: 'text',
              padding: '4px',
              textAlign: 'center',
            }}
            onDoubleClick={(e) => editLogic.handleLaneDoubleClick(e, lane.id)}
          >
            {editLogic.isEditingLane === lane.id ? (
              <input
                ref={editLogic.laneInputRef}
                value={editLogic.editingText}
                onChange={(e) => editLogic.setEditingText(e.target.value)}
                onBlur={editLogic.handleLaneSubmit}
                onKeyDown={editLogic.handleLaneKeyDown}
                style={{
                  background: 'white',
                  border: '1px solid #64748b',
                  outline: 'none',
                  width: '100%',
                  fontSize: 'inherit',
                  fontWeight: 'inherit',
                  color: 'inherit',
                  textAlign: 'center',
                }}
              />
            ) : (
              lane.label
            )}
          </div>
          
          {/* Área de conteúdo da lane */}
          <div style={{ 
            flex: 1, 
            position: 'relative',
            minHeight: '60px',
          }}>
            {/* Placeholder */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: '#94a3b8',
              fontSize: '10px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Renderizar pool vertical
const renderVerticalPool = (baseStyle: React.CSSProperties, containerData: ContainerData, editLogic: any) => (
  <div style={baseStyle}>
    {/* Título do Pool */}
    <div 
      style={{
        position: 'absolute',
        top: '-30px',
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '14px',
        fontWeight: '600',
        color: containerData.titleTextColor || '#1e293b',
        cursor: containerData.titleEditable ? 'text' : 'default',
        whiteSpace: 'nowrap',
      }}
      onDoubleClick={editLogic.handleTitleDoubleClick}
    >
      {editLogic.isEditingTitle ? (
        <input
          ref={editLogic.titleInputRef}
          value={editLogic.editingText}
          onChange={(e) => editLogic.setEditingText(e.target.value)}
          onBlur={editLogic.handleTitleSubmit}
          onKeyDown={editLogic.handleTitleKeyDown}
          style={{
            background: 'white',
            border: '1px solid #64748b',
            outline: 'none',
            padding: '2px 4px',
            fontSize: 'inherit',
            fontWeight: 'inherit',
          }}
        />
      ) : (
        containerData.title
      )}
    </div>

    {/* Lanes Verticais */}
    <div style={{ height: '100%', display: 'flex' }}>
      {containerData.lanes?.map((lane, index) => (
        <div
          key={lane.id}
          style={{
            flex: 1,
            backgroundColor: lane.backgroundColor || '#f1f5f9',
            borderRight: index < (containerData.lanes?.length || 0) - 1 ? 
              `1px solid ${lane.borderColor || '#64748b'}` : 'none',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
          }}
        >
          {/* Label da Lane */}
          <div
            style={{
              height: '40px',
              backgroundColor: '#f8fafc',
              borderBottom: `1px solid ${lane.borderColor || '#64748b'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: '500',
              color: lane.textColor || '#1e293b',
              cursor: 'text',
              padding: '4px',
              textAlign: 'center',
            }}
            onDoubleClick={(e) => editLogic.handleLaneDoubleClick(e, lane.id)}
          >
            {editLogic.isEditingLane === lane.id ? (
              <input
                ref={editLogic.laneInputRef}
                value={editLogic.editingText}
                onChange={(e) => editLogic.setEditingText(e.target.value)}
                onBlur={editLogic.handleLaneSubmit}
                onKeyDown={editLogic.handleLaneKeyDown}
                style={{
                  background: 'white',
                  border: '1px solid #64748b',
                  outline: 'none',
                  width: '100%',
                  fontSize: 'inherit',
                  fontWeight: 'inherit',
                  color: 'inherit',
                  textAlign: 'center',
                }}
              />
            ) : (
              lane.label
            )}
          </div>
          
          {/* Área de conteúdo da lane */}
          <div style={{ 
            flex: 1, 
            position: 'relative',
            minHeight: '60px',
          }}>
            {/* Placeholder */}
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: '#94a3b8',
              fontSize: '10px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Renderizar container de lista
const renderListContainer = (baseStyle: React.CSSProperties, containerData: ContainerData, editLogic: any) => (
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
        cursor: containerData.titleEditable ? 'text' : 'default',
      }}
      onDoubleClick={editLogic.handleTitleDoubleClick}
    >
      {editLogic.isEditingTitle ? (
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
              cursor: 'text',
              textDecoration: item.completed ? 'line-through' : 'none',
              opacity: item.completed ? 0.6 : 1,
            }}
            onDoubleClick={(e) => editLogic.handleListItemDoubleClick(e, item.id)}
          >
            {editLogic.isEditingListItem === item.id ? (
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
      
      {/* Botão para adicionar item */}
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
    </div>
  </div>
);

// Exportar objeto com todos os renderizadores
export const ContainerRenderer = {
  renderSimpleContainer,
  renderHorizontalPool,
  renderVerticalPool,
  renderListContainer,
};
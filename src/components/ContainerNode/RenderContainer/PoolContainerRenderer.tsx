// RenderContainer/PoolContainerRenderer.tsx - Renderizadores para containers tipo pool
import React from 'react';
import type { ContainerData } from '../../../types/containers';

// Renderizar pool horizontal
export const renderHorizontalPool = (
  baseStyle: React.CSSProperties,
  containerData: ContainerData,
  editLogic: any,
  readOnly = false
) => (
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
        cursor: readOnly ? 'default' : (containerData.titleEditable ? 'text' : 'default'),
        whiteSpace: 'nowrap',
        textAlign: 'center',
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
              cursor: readOnly ? 'default' : 'text',
              padding: '4px',
              textAlign: 'center',
            }}
            onDoubleClick={readOnly ? undefined : (e) => editLogic.handleLaneDoubleClick(e, lane.id)}
          >
            {!readOnly && editLogic.isEditingLane === lane.id ? (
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
export const renderVerticalPool = (
  baseStyle: React.CSSProperties,
  containerData: ContainerData,
  editLogic: any,
  readOnly = false
) => (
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
        cursor: readOnly ? 'default' : (containerData.titleEditable ? 'text' : 'default'),
        whiteSpace: 'nowrap',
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
              cursor: readOnly ? 'default' : 'text',
              padding: '4px',
              textAlign: 'center',
            }}
            onDoubleClick={readOnly ? undefined : (e) => editLogic.handleLaneDoubleClick(e, lane.id)}
          >
            {!readOnly && editLogic.isEditingLane === lane.id ? (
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
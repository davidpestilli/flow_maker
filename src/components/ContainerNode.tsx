// ContainerNode.tsx - Componente principal para renderizar containers
import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { NodeProps } from 'reactflow';
import type { ContainerData } from '../types/containers';
import { Z_INDEX_CONFIG } from '../types/containers';

interface ContainerNodeProps extends NodeProps {
  data: {
    label: string;
    containerData: ContainerData;
    backgroundColor?: string;
    borderColor?: string;
    textColor?: string;
    fontSize?: number;
    fontWeight?: string;
    zIndex?: number;
  };
  onTextUpdate?: (nodeId: string, newText: string) => void;
}

const ContainerNode: React.FC<ContainerNodeProps> = ({ 
  id, 
  data, 
  selected, 
  onTextUpdate,
}) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingLane, setIsEditingLane] = useState<string | null>(null);
  const [isEditingListItem, setIsEditingListItem] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  
  const titleInputRef = useRef<HTMLInputElement>(null);
  const laneInputRef = useRef<HTMLInputElement>(null);
  const listInputRef = useRef<HTMLInputElement>(null);

  const { containerData } = data;
  const { type } = containerData;

  // Auto-focus quando entra em modo de edição
  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (isEditingLane && laneInputRef.current) {
      laneInputRef.current.focus();
      laneInputRef.current.select();
    }
  }, [isEditingLane]);

  useEffect(() => {
    if (isEditingListItem && listInputRef.current) {
      listInputRef.current.focus();
      listInputRef.current.select();
    }
  }, [isEditingListItem]);

  // Handlers para edição
  const handleTitleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (containerData.titleEditable) {
      setEditingText(containerData.title);
      setIsEditingTitle(true);
    }
  }, [containerData.title, containerData.titleEditable]);

  const handleLaneDoubleClick = useCallback((e: React.MouseEvent, laneId: string) => {
    e.stopPropagation();
    const lane = containerData.lanes?.find(l => l.id === laneId);
    if (lane) {
      setEditingText(lane.label);
      setIsEditingLane(laneId);
    }
  }, [containerData.lanes]);

  const handleListItemDoubleClick = useCallback((e: React.MouseEvent, itemId: string) => {
    e.stopPropagation();
    const item = containerData.listItems?.find(i => i.id === itemId);
    if (item) {
      setEditingText(item.text);
      setIsEditingListItem(itemId);
    }
  }, [containerData.listItems]);

  const handleTitleSubmit = useCallback(() => {
    if (onTextUpdate && editingText.trim()) {
      // Atualizar através do sistema existente
      onTextUpdate(id, editingText.trim());
    }
    setIsEditingTitle(false);
    setEditingText('');
  }, [editingText, id, onTextUpdate]);

  const handleTitleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleSubmit();
    } else if (e.key === 'Escape') {
      setIsEditingTitle(false);
      setEditingText('');
    }
  }, [handleTitleSubmit]);

  // Renderização específica para cada tipo de container
  const renderContainerContent = () => {
    const baseStyle = {
      width: '100%',
      height: '100%',
      backgroundColor: containerData.backgroundColor || '#ffffff',
      border: `${containerData.borderWidth || 2}px ${containerData.borderStyle || 'solid'} ${containerData.borderColor || '#64748b'}`,
      borderRadius: '4px',
      position: 'relative' as const,
      zIndex: data.zIndex || Z_INDEX_CONFIG.CONTAINERS,
    };

    switch (type) {
      case 'containerSimple':
        return renderSimpleContainer(baseStyle);
      case 'poolHorizontal3':
      case 'poolHorizontalAlt':
        return renderHorizontalPool(baseStyle);
      case 'poolVertical3':
      case 'poolVerticalAlt':
        return renderVerticalPool(baseStyle);
      case 'listContainer':
        return renderListContainer(baseStyle);
      default:
        return renderSimpleContainer(baseStyle);
    }
  };

  const renderSimpleContainer = (baseStyle: React.CSSProperties) => (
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
        onDoubleClick={handleTitleDoubleClick}
      >
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={handleTitleKeyDown}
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
          Arraste formas para aqui
        </div>
      </div>
    </div>
  );

  const renderHorizontalPool = (baseStyle: React.CSSProperties) => (
    <div style={baseStyle}>
      {/* Título do Pool */}
      <div 
        style={{
          position: 'absolute',
          left: '-60px',
          top: '50%',
          transform: 'translateY(-50%) rotate(-90deg)',
          transformOrigin: 'center',
          fontSize: '14px',
          fontWeight: '600',
          color: containerData.titleTextColor || '#1e293b',
          cursor: containerData.titleEditable ? 'text' : 'default',
          whiteSpace: 'nowrap',
        }}
        onDoubleClick={handleTitleDoubleClick}
      >
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={handleTitleKeyDown}
            style={{
              background: 'white',
              border: '1px solid #64748b',
              outline: 'none',
              padding: '2px 4px',
              fontSize: 'inherit',
              fontWeight: 'inherit',
              transform: 'rotate(90deg)',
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
              onDoubleClick={(e) => handleLaneDoubleClick(e, lane.id)}
            >
              {isEditingLane === lane.id ? (
                <input
                  ref={laneInputRef}
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  onBlur={() => {
                    // TODO: Atualizar lane label
                    setIsEditingLane(null);
                    setEditingText('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      // TODO: Atualizar lane label
                      setIsEditingLane(null);
                      setEditingText('');
                    } else if (e.key === 'Escape') {
                      setIsEditingLane(null);
                      setEditingText('');
                    }
                  }}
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
                Drop zone
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderVerticalPool = (baseStyle: React.CSSProperties) => (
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
        onDoubleClick={handleTitleDoubleClick}
      >
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={handleTitleKeyDown}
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
              onDoubleClick={(e) => handleLaneDoubleClick(e, lane.id)}
            >
              {isEditingLane === lane.id ? (
                <input
                  ref={laneInputRef}
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  onBlur={() => {
                    // TODO: Atualizar lane label
                    setIsEditingLane(null);
                    setEditingText('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      // TODO: Atualizar lane label
                      setIsEditingLane(null);
                      setEditingText('');
                    } else if (e.key === 'Escape') {
                      setIsEditingLane(null);
                      setEditingText('');
                    }
                  }}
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
                Drop zone
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderListContainer = (baseStyle: React.CSSProperties) => (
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
        onDoubleClick={handleTitleDoubleClick}
      >
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={handleTitleKeyDown}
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
              onDoubleClick={(e) => handleListItemDoubleClick(e, item.id)}
            >
              {isEditingListItem === item.id ? (
                <input
                  ref={listInputRef}
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  onBlur={() => {
                    // TODO: Atualizar item text
                    setIsEditingListItem(null);
                    setEditingText('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      // TODO: Atualizar item text
                      setIsEditingListItem(null);
                      setEditingText('');
                    } else if (e.key === 'Escape') {
                      setIsEditingListItem(null);
                      setEditingText('');
                    }
                  }}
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
          onClick={() => {
            // TODO: Adicionar novo item à lista
          }}
        >
          + Adicionar item
        </button>
      </div>
    </div>
  );

  // Não renderizar handles para containers (eles ficam atrás)
  return (
    <div 
      style={{ 
        width: `${containerData.minWidth}px`,
        height: `${containerData.minHeight}px`,
        position: 'relative',
      }}
    >
      {renderContainerContent()}
      
      {/* Indicador de seleção */}
      {selected && (
        <div style={{
          position: 'absolute',
          top: '-2px',
          left: '-2px',
          right: '-2px',
          bottom: '-2px',
          border: '2px solid #3b82f6',
          borderRadius: '6px',
          pointerEvents: 'none',
          zIndex: Z_INDEX_CONFIG.SELECTED_NODES,
        }} />
      )}
    </div>
  );
};

export default ContainerNode;
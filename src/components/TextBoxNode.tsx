import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { isTextBoxDottedVariant } from '../utils/textBoxUtils';
import { STANDARD_NODE_SIZE } from '../utils/nodeDimensions';
import InteractiveNodeIndicator from './InteractiveNodeIndicator';
import { INTERACTIVE_ACCENT } from '../utils/interactionMeta';
import type { InteractionHint } from '../utils/interactionMeta';

interface TextBoxNodeData {
  label: string;
  text?: string;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  textColor?: string;
  fontSize?: number;
  fontFamily?: string;
  textAlign?: 'left' | 'center' | 'right';
  padding?: number;
  showDottedBorder?: boolean;
  _isInteractiveMode?: boolean;
  _isExportMode?: boolean;
  _isClickable?: boolean;
  _interactionHint?: InteractionHint;
  actionType?: string;
}

interface TextBoxNodeProps extends NodeProps {
  data: TextBoxNodeData;
  onTextUpdate?: (nodeId: string, newText: string) => void;
  onNodeResize?: (nodeId: string, width: number, height: number) => void;
}

const TextBoxNode = ({ data, selected, id, onTextUpdate, onNodeResize, ...props }: TextBoxNodeProps) => {
  // Estados para redimensionamento
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<
    'top' | 'right' | 'bottom' | 'left' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | null
  >(null);
  const [startMousePos, setStartMousePos] = useState({ x: 0, y: 0 });
  const [startDimensions, setStartDimensions] = useState({ width: 0, height: 0 });
  
  // Estados para edição de texto
  const [isEditing, setIsEditing] = useState(false);
  const [editingText, setEditingText] = useState(data.text || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Propriedades com fallbacks
  const width = data.width || STANDARD_NODE_SIZE;
  const height = data.height || STANDARD_NODE_SIZE;
  const minWidth = data.minWidth || 100;
  const minHeight = data.minHeight || 50;
  const backgroundColor = data.backgroundColor || 'transparent';
  const borderColor = data.borderColor || 'transparent';
  const borderWidth = data.borderWidth || 0;
  const textColor = data.textColor || '#000000';
  const fontSize = data.fontSize || 14;
  const fontFamily = data.fontFamily || 'Inter';
  const textAlign = data.textAlign || 'left';
  const padding = data.padding || 8;

  // Verificar modos de operação
  const isInteractiveMode = data._isInteractiveMode || false;
  const isExportMode = data._isExportMode || false;
  const isClickable = data._isClickable || false;
  const showDottedBorder = isTextBoxDottedVariant(undefined, data);

  const getContainerBorder = () => {
    if (isInteractiveMode && isClickable) {
      return `2px solid ${INTERACTIVE_ACCENT}`;
    }
    if (showDottedBorder) {
      const color = selected && !isInteractiveMode ? '#3b82f6' : (borderColor !== 'transparent' ? borderColor : '#9ca3af');
      return `1px dashed ${color}`;
    }
    if (selected && !isInteractiveMode) {
      return '1px dashed #3b82f6';
    }
    if (borderWidth > 0) {
      return `${borderWidth}px solid ${borderColor}`;
    }
    return 'none';
  };

  const getTextContentStyle = (): React.CSSProperties => ({
    width: '100%',
    height: '100%',
    padding: `${padding}px`,
    backgroundColor: 'transparent',
    color: textColor,
    fontSize: `${fontSize}px`,
    fontFamily,
    textAlign: textAlign as React.CSSProperties['textAlign'],
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
    lineHeight: 1.35,
    overflow: 'auto',
    boxSizing: 'border-box',
    userSelect: isExportMode ? 'none' : 'auto',
    pointerEvents: isExportMode ? 'none' : 'auto',
    cursor: isEditing ? 'text' : ((!isInteractiveMode && !isExportMode) ? 'text' : 'inherit'),
  });

  // Hook para gerenciar eventos globais de mouse durante redimensionamento
  useEffect(() => {
    if (!isResizing || !resizeDirection) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startMousePos.x;
      const deltaY = e.clientY - startMousePos.y;
      
      let newWidth = startDimensions.width;
      let newHeight = startDimensions.height;

      if (resizeDirection.includes('right')) {
        newWidth = Math.max(minWidth, startDimensions.width + deltaX);
      } else if (resizeDirection.includes('left')) {
        newWidth = Math.max(minWidth, startDimensions.width - deltaX);
      }

      if (resizeDirection.includes('bottom')) {
        newHeight = Math.max(minHeight, startDimensions.height + deltaY);
      } else if (resizeDirection.includes('top')) {
        newHeight = Math.max(minHeight, startDimensions.height - deltaY);
      }

      if (onNodeResize) {
        onNodeResize(id, newWidth, newHeight);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizeDirection(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, resizeDirection, startMousePos, startDimensions, minWidth, minHeight, onNodeResize, id]);

  // Handler para iniciar redimensionamento
  const startResize = useCallback((
    e: React.MouseEvent,
    direction: 'top' | 'right' | 'bottom' | 'left' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  ) => {
    if (isInteractiveMode || isExportMode) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    setIsResizing(true);
    setResizeDirection(direction);
    setStartMousePos({ x: e.clientX, y: e.clientY });
    setStartDimensions({ width, height });
  }, [isInteractiveMode, isExportMode, width, height]);

  // Handlers para edição de texto
  const handleTextAreaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditingText(e.target.value);
  };

  const handleTextAreaBlur = () => {
    if (onTextUpdate) {
      onTextUpdate(id, editingText);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setEditingText(data.text || '');
      setIsEditing(false);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    // Não fazer nada - deixar o ReactFlow gerenciar a seleção
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    if (!isInteractiveMode && !isExportMode) {
      e.preventDefault();
      setIsEditing(true);
      setEditingText(data.text || '');
    }
  };

  // Sincronizar editingText quando data.text mudar
  useEffect(() => {
    if (!isEditing) {
      setEditingText(data.text || '');
    }
  }, [data.text, isEditing]);

  // Focar no textarea quando entra em modo de edição
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  // Handles de conexão (top/right/bottom/left) — sempre montados no DOM para o React Flow
  // calcular posições das edges; no modo publicado ficam invisíveis (como CustomNode).
  const renderConnectionHandles = () => {
    const isConnectable = !isInteractiveMode && !isExportMode;

    const getConnectionHandleStyle = (visible: boolean) => ({
      background: '#3b82f6',
      border: '2px solid white',
      width: '12px',
      height: '12px',
      zIndex: 1001,
      opacity: isExportMode ? 0 : (isInteractiveMode ? 0 : (visible && selected ? 1 : 0.35)),
      pointerEvents: (isInteractiveMode || isExportMode) ? 'none' as const : 'auto' as const,
      transition: 'all 0.2s ease',
    });

    const handleClassName = isInteractiveMode ? '' : (selected ? 'hover:!bg-blue-600' : '');

    return (
      <>
        <Handle type="source" position={Position.Top} id="top" className={handleClassName} style={getConnectionHandleStyle(true)} isConnectable={isConnectable} />
        <Handle type="target" position={Position.Top} id="top" style={{ ...getConnectionHandleStyle(false), opacity: 0, pointerEvents: 'none' }} isConnectable={isConnectable} />

        <Handle type="source" position={Position.Right} id="right" className={handleClassName} style={getConnectionHandleStyle(true)} isConnectable={isConnectable} />
        <Handle type="target" position={Position.Right} id="right" style={{ ...getConnectionHandleStyle(false), opacity: 0, pointerEvents: 'none' }} isConnectable={isConnectable} />

        <Handle type="source" position={Position.Bottom} id="bottom" className={handleClassName} style={getConnectionHandleStyle(true)} isConnectable={isConnectable} />
        <Handle type="target" position={Position.Bottom} id="bottom" style={{ ...getConnectionHandleStyle(false), opacity: 0, pointerEvents: 'none' }} isConnectable={isConnectable} />

        <Handle type="source" position={Position.Left} id="left" className={handleClassName} style={getConnectionHandleStyle(true)} isConnectable={isConnectable} />
        <Handle type="target" position={Position.Left} id="left" style={{ ...getConnectionHandleStyle(false), opacity: 0, pointerEvents: 'none' }} isConnectable={isConnectable} />
      </>
    );
  };

  // Grips de redimensionamento nos cantos (evita duplicar os handles de conexão nas bordas)
  const renderResizeHandles = () => {
    if (isInteractiveMode || isExportMode || !selected) return null;

    const gripStyle = (cursor: string): React.CSSProperties => ({
      position: 'absolute',
      width: '8px',
      height: '8px',
      background: '#64748b',
      border: '1px solid white',
      borderRadius: '2px',
      zIndex: 1002,
      cursor,
      pointerEvents: 'auto',
    });

    return (
      <>
        <div style={{ ...gripStyle('nwse-resize'), top: '-4px', left: '-4px' }} onMouseDown={(e) => startResize(e, 'top-left')} />
        <div style={{ ...gripStyle('nesw-resize'), top: '-4px', right: '-4px' }} onMouseDown={(e) => startResize(e, 'top-right')} />
        <div style={{ ...gripStyle('nesw-resize'), bottom: '-4px', left: '-4px' }} onMouseDown={(e) => startResize(e, 'bottom-left')} />
        <div style={{ ...gripStyle('nwse-resize'), bottom: '-4px', right: '-4px' }} onMouseDown={(e) => startResize(e, 'bottom-right')} />
      </>
    );
  };

  // Estilo do container principal
  const containerStyle = {
    width: `${width}px`,
    height: `${height}px`,
    minWidth: `${minWidth}px`,
    minHeight: `${minHeight}px`,
    backgroundColor: backgroundColor,
    border: getContainerBorder(),
    ...(isInteractiveMode && isClickable ? {
      boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.22), 0 2px 10px rgba(59, 130, 246, 0.16)',
    } : {}),
    cursor: (!isInteractiveMode && !isExportMode) ? 'text' : 
           (isInteractiveMode && isClickable) ? 'pointer' : 'default',
    transition: 'border 0.2s ease',
    position: 'relative' as const,
    overflow: 'hidden',
    userSelect: isExportMode ? 'none' : 'auto',
    // CORREÇÃO: Permitir que eventos passem através do container quando necessário
    pointerEvents: isExportMode ? 'none' : 'auto',
  };

  // Estilo do textarea (modo edição)
  const textareaStyle: React.CSSProperties = {
    ...getTextContentStyle(),
    border: 'none',
    outline: isEditing ? '2px solid #3b82f6' : 'none',
    resize: 'none',
  };

  return (
    <div
      className={`relative${isInteractiveMode && isClickable ? ' group/interactive' : ''}`}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <div 
        className="relative"
        style={containerStyle}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      >
        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={editingText}
            onChange={handleTextAreaChange}
            onBlur={handleTextAreaBlur}
            onKeyDown={handleKeyDown}
            style={textareaStyle}
            placeholder="Digite seu texto..."
          />
        ) : (
          <div style={getTextContentStyle()}>
            {data.text || ''}
          </div>
        )}
      </div>

      {isInteractiveMode && isClickable && (
        <InteractiveNodeIndicator hint={data._interactionHint} />
      )}
      
      {renderConnectionHandles()}
      {renderResizeHandles()}
    </div>
  );
};

export default TextBoxNode;
import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import React, { useState, useRef, useEffect, useCallback } from "react";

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
  _isInteractiveMode?: boolean;
  _isExportMode?: boolean;
  _isClickable?: boolean;
}

interface TextBoxNodeProps extends NodeProps {
  data: TextBoxNodeData;
  onTextUpdate?: (nodeId: string, newText: string) => void;
  onNodeResize?: (nodeId: string, width: number, height: number) => void;
}

const TextBoxNode = ({ data, selected, id, onTextUpdate, onNodeResize, ...props }: TextBoxNodeProps) => {
  // Estados para redimensionamento
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<'top' | 'right' | 'bottom' | 'left' | null>(null);
  const [startMousePos, setStartMousePos] = useState({ x: 0, y: 0 });
  const [startDimensions, setStartDimensions] = useState({ width: 0, height: 0 });
  
  // Estados para edição de texto
  const [isEditing, setIsEditing] = useState(false);
  const [editingText, setEditingText] = useState(data.text || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Propriedades com fallbacks
  const width = data.width || 200;
  const height = data.height || 100;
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

  // Hook para gerenciar eventos globais de mouse durante redimensionamento
  useEffect(() => {
    if (!isResizing || !resizeDirection) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startMousePos.x;
      const deltaY = e.clientY - startMousePos.y;
      
      let newWidth = startDimensions.width;
      let newHeight = startDimensions.height;

      switch (resizeDirection) {
        case 'right':
          newWidth = Math.max(minWidth, startDimensions.width + deltaX);
          break;
        case 'bottom':
          newHeight = Math.max(minHeight, startDimensions.height + deltaY);
          break;
        case 'left':
          newWidth = Math.max(minWidth, startDimensions.width - deltaX);
          break;
        case 'top':
          newHeight = Math.max(minHeight, startDimensions.height - deltaY);
          break;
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
  const startResize = useCallback((e: React.MouseEvent, direction: 'top' | 'right' | 'bottom' | 'left') => {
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

  // Função para renderizar handles de redimensionamento
  const renderResizeHandles = () => {
    if (isInteractiveMode || isExportMode) return null;

    const getHandleStyle = (direction: string) => {
      const baseStyle = {
        background: selected ? '#3b82f6' : '#9ca3af',
        border: '2px solid white',
        width: '12px',
        height: '12px',
        zIndex: 1000,
        // CORREÇÃO: Sempre mostrar handles quando selected
        opacity: selected ? 1 : 0.3,
        pointerEvents: 'auto',
        transition: 'all 0.2s ease',
        borderRadius: '50%',
      } as const;

      const cursors = {
        top: 'ns-resize',
        right: 'ew-resize',
        bottom: 'ns-resize',
        left: 'ew-resize',
      };

      return {
        ...baseStyle,
        cursor: cursors[direction as keyof typeof cursors],
      };
    };

    const handleClassName = selected ? "hover:!bg-blue-600" : "";

    return (
      <>
        {/* Handle superior */}
        <Handle
          type="source"
          position={Position.Top}
          id="resize-top"
          className={handleClassName}
          style={getHandleStyle('top')}
          isConnectable={false}
          onMouseDown={(e) => startResize(e, 'top')}
        />
        
        {/* Handle direito */}
        <Handle
          type="source"
          position={Position.Right}
          id="resize-right"
          className={handleClassName}
          style={getHandleStyle('right')}
          isConnectable={false}
          onMouseDown={(e) => startResize(e, 'right')}
        />

        {/* Handle inferior */}
        <Handle
          type="source"
          position={Position.Bottom}
          id="resize-bottom"
          className={handleClassName}
          style={getHandleStyle('bottom')}
          isConnectable={false}
          onMouseDown={(e) => startResize(e, 'bottom')}
        />

        {/* Handle esquerdo */}
        <Handle
          type="source"
          position={Position.Left}
          id="resize-left"
          className={handleClassName}
          style={getHandleStyle('left')}
          isConnectable={false}
          onMouseDown={(e) => startResize(e, 'left')}
        />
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
    border: selected && !isInteractiveMode ? '1px dashed #3b82f6' : 
           borderWidth > 0 ? `${borderWidth}px solid ${borderColor}` : 'none',
    cursor: (!isInteractiveMode && !isExportMode) ? 'text' : 
           (isInteractiveMode && isClickable) ? 'pointer' : 'default',
    transition: 'border 0.2s ease',
    position: 'relative' as const,
    overflow: 'hidden',
    userSelect: isExportMode ? 'none' : 'auto',
    // CORREÇÃO: Permitir que eventos passem através do container quando necessário
    pointerEvents: isExportMode ? 'none' : 'auto',
  };

  // Estilo do textarea
  const textareaStyle = {
    width: '100%',
    height: '100%',
    padding: `${padding}px`,
    backgroundColor: 'transparent',
    border: 'none',
    outline: isEditing ? '2px solid #3b82f6' : 'none',
    resize: 'none' as const,
    color: textColor,
    fontSize: `${fontSize}px`,
    fontFamily: fontFamily,
    textAlign: textAlign as any,
    overflow: 'hidden',
    cursor: isEditing ? 'text' : ((!isInteractiveMode && !isExportMode) ? 'text' : 'inherit'),
    userSelect: isExportMode ? 'none' : 'auto',
    pointerEvents: isExportMode ? 'none' : 'auto',
  };

  return (
    <div className="relative">
      {/* Container principal que permite seleção do ReactFlow */}
      <div 
        className="relative"
        style={containerStyle}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      >
        {/* Textarea sempre visível */}
        <textarea
          ref={textareaRef}
          value={isEditing ? editingText : (data.text || '')}
          onChange={handleTextAreaChange}
          onBlur={handleTextAreaBlur}
          onKeyDown={handleKeyDown}
          style={textareaStyle}
          placeholder={isEditing ? "Digite seu texto..." : ""}
          readOnly={!isEditing}
        />

        {/* Indicador visual para modo interativo */}
        {isInteractiveMode && isClickable && (
          <div style={{
            position: 'absolute',
            bottom: '-20px',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '12px',
            color: '#3b82f6',
            fontWeight: 'bold',
            textShadow: '1px 1px 2px rgba(255, 255, 255, 0.8)',
            zIndex: 5,
            pointerEvents: 'none'
          }}>
            ...
          </div>
        )}
      </div>
      
      {/* Handles de redimensionamento */}
      {renderResizeHandles()}
    </div>
  );
};

export default TextBoxNode;
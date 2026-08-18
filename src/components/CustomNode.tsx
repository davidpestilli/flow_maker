import { Handle, Position, useStore, useReactFlow } from "reactflow";
import type { NodeProps } from "reactflow";
import React, { useState, useRef, useEffect, useMemo } from "react";
import * as LucideIcons from 'lucide-react';
// NOVO: Import para suporte a containers
import ContainerNode from './ContainerNode';
import { ContainerUtils, type ContainerData } from '../types/containers';
// NOVO: Import para validação de handles
import { calculateBlockedHandles, type HandleId } from '../utils/edge/handleCalculation';
import InteractiveNodeIndicator from './InteractiveNodeIndicator';
import {
  getInteractiveBorderStyle,
  getInteractiveSvgStroke,
} from '../utils/interactionMeta';
import type { InteractionHint } from '../utils/interactionMeta';

interface CustomNodeProps extends NodeProps {
  onTextUpdate?: (nodeId: string, newText: string) => void;
  onContainerDataUpdate?: (nodeId: string, newContainerData: ContainerData) => void; // ✨ NOVA PROP
}

const CustomNode = ({ data, selected, id, onTextUpdate, onContainerDataUpdate, ...props }: CustomNodeProps) => {
  // NOVO: Verificação se é um container - delegar para ContainerNode
  if (ContainerUtils.isContainerType(data.label)) {
    return (
      <ContainerNode 
        {...props}
        id={id}
        data={{
          ...data,
          containerData: data.containerData || ContainerUtils.createDefaultContainerData(data.label),
          zIndex: 1 // Z-index baixo para containers
        }}
        selected={selected}
        onTextUpdate={onTextUpdate}
        onContainerDataUpdate={onContainerDataUpdate} // ✨ NOVA PROP PASSADA
      />
    );
  }

  // === RESTO DO CÓDIGO PERMANECE 100% INALTERADO ===
  
  // Propriedades básicas (originais - sempre presentes)
  const label = data.label;
  const text = data.text || data.label;
  
  // Propriedades de estilo com fallbacks seguros
  const backgroundColor = data.backgroundColor || '#ffffff';
  const borderColor = data.borderColor || '#9ca3af';
  const borderWidth = data.borderWidth || 2;
  const borderRadius = data.borderRadius || 8;
  
  // Propriedades de texto com fallbacks seguros
  const textColor = data.textColor || '#000000';
  const fontSize = data.fontSize || 14;
  const fontFamily = data.fontFamily || 'Inter';
  const textAlign = data.textAlign || 'center';
  const isBold = data.isBold || false;
  const isItalic = data.isItalic || false;
  const isStrikethrough = data.isStrikethrough || false;
  
  // Propriedades de layout com fallbacks seguros
  const nodeWidth = data.nodeWidth ?? data.width;
  const nodeHeight = data.nodeHeight ?? data.height;
  const padding = data.padding || 16;
  
  // Propriedades de efeitos com fallbacks seguros
  const hasShadow = data.hasShadow !== false; // padrão true, mas pode ser false
  const shadowOpacity = data.shadowOpacity ?? 0.1;
  const nodeOpacity = data.nodeOpacity || 1;
  
  // Ícone com fallback seguro
  const selectedIcon = data.selectedIcon || "";

  // Estados para edição inline
const [isEditing, setIsEditing] = useState(false);
const [editingText, setEditingText] = useState(text || '');
const inputRef = useRef<HTMLTextAreaElement>(null);

// Handlers para edição inline
const handleDoubleClick = (e: React.MouseEvent) => {
  if (!isInteractiveMode && !isExportMode) {
    e.preventDefault();
    setIsEditing(true);
    setEditingText(text || '');
  }
};

const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
  setEditingText(e.target.value);
};

const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    handleSave();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    setIsEditing(false);
    setEditingText(text || '');
  }
};

const handleSave = () => {
  if (onTextUpdate) {
    onTextUpdate(id, editingText);
  }
  setIsEditing(false);
};

const handleBlur = () => {
  handleSave();
};

// Focar no input quando entra em modo de edição
useEffect(() => {
  if (isEditing && inputRef.current) {
    inputRef.current.focus();
    inputRef.current.select();
  }
}, [isEditing]);

// Sincronizar editingText quando o text das props mudar
useEffect(() => {
  if (!isEditing) {
    setEditingText(text || '');
  }
}, [text, isEditing]);

  // CORREÇÃO: Verificar modos de operação
  const isInteractiveMode = data._isInteractiveMode || false;
  const isClickable = data._isClickable || false;
  const isExportMode = data._isExportMode || false; // NOVO: flag para modo de exportação

  // Função para gerar o estilo do texto
  const getTextStyle = () => {
    return {
      color: textColor,
      fontSize: `${fontSize}px`,
      fontFamily,
      fontWeight: isBold ? 'bold' : 'normal',
      fontStyle: isItalic ? 'italic' : 'normal',
      textDecoration: isStrikethrough ? 'underline' : 'none',
      margin: 0,
      padding: 0,
    };
  };

  // Função para gerar estilo de texto com quebra de linha dentro do nó
  const getWrappedTextStyle = (overrides: React.CSSProperties = {}): React.CSSProperties => ({
    ...getTextStyle(),
    display: 'block',
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    overflowWrap: 'anywhere',
    lineHeight: 1.35,
    ...overrides,
  });

  // Bloco de texto reutilizável (formas SVG e retângulos)
  const renderWrappedTextBlock = (overrides: React.CSSProperties = {}) => (
    <div
      style={{
        width: '100%',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {selectedIcon && (
        <span style={{
          marginBottom: '4px',
          flexShrink: 0,
          fontSize: `${fontSize * 0.9}px`,
        }}>
          {selectedIcon}
        </span>
      )}
      <span style={getWrappedTextStyle({ textAlign: 'center', ...overrides })}>
        {text}
      </span>
    </div>
  );

  // Função para calcular dimensões com fallbacks
  const getDimensions = (defaultWidth: number, defaultHeight: number) => {
    const width = nodeWidth && nodeWidth !== "auto" ? parseInt(nodeWidth.toString()) : defaultWidth;
    const height = nodeHeight && nodeHeight !== "auto" ? parseInt(nodeHeight.toString()) : defaultHeight;
    return { width, height };
  };


  // 🆕 NOVA FUNÇÃO: Renderizar ícones Lucide
  const renderLucideIcon = (iconName: string) => {
    const IconComponent = LucideIcons[iconName as keyof typeof LucideIcons] as React.ComponentType<any>;
    
    if (!IconComponent) {
      console.warn(`Ícone Lucide não encontrado: ${iconName}`);
      // Fallback para ícone padrão
      const FallbackIcon = LucideIcons.HelpCircle;
      return renderLucideIconComponent(FallbackIcon, iconName, '❓');
    }

    return renderLucideIconComponent(IconComponent, iconName);
  };

  // 🆕 NOVA FUNÇÃO: Renderizar componente de ícone Lucide
  const renderLucideIconComponent = (IconComponent: React.ComponentType<any>, iconName: string, fallbackText?: string) => {
    const { width, height } = getDimensions(120, 120);
    const iconSize = Math.min(width, height) * 0.5; // Ícone ocupa 50% do container
    const selectedClass = (selected && !isInteractiveMode) ? 'ring-2 ring-blue-400 ring-offset-1' : '';
    
    const interactiveStyle = isInteractiveMode && isClickable ? {
      cursor: 'pointer'
    } : {};

    const exportModeStyle = isExportMode ? {
      pointerEvents: 'none' as const,
      userSelect: 'none' as const,
    } : {};

    const iconBorder = getInteractiveBorderStyle(
      isInteractiveMode,
      isClickable,
      Boolean(selected),
      borderColor,
      borderWidth
    );

    const baseStyle = {
      backgroundColor,
      border: iconBorder.border,
      ...(iconBorder.boxShadow ? { boxShadow: iconBorder.boxShadow } : {}),
      padding: `${padding}px`,
      filter: hasShadow ? `drop-shadow(0 4px 6px rgba(0, 0, 0, ${shadowOpacity}))` : 'none',
      opacity: nodeOpacity,
      cursor: isInteractiveMode && isClickable ? 'pointer' : 'default',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      ...interactiveStyle,
      ...exportModeStyle
    };

    return (
      <div 
        className={`border shadow-md transition-all duration-200 ${selectedClass} flex items-center justify-center`}
        style={{
          ...baseStyle,
          borderRadius: `${borderRadius}px`,
          width: `${width}px`,
          height: `${height}px`,
          minWidth: `${width}px`,
          minHeight: `${height}px`,
          flexDirection: 'column',
          gap: text && text !== iconName ? '8px' : '0'
        }}
        onDoubleClick={handleDoubleClick}
      >
        {/* Ícone Lucide */}
        <div style={{ 
          color: textColor || '#374151',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {fallbackText ? (
            <span style={{ fontSize: `${iconSize}px` }}>{fallbackText}</span>
          ) : (
            <IconComponent 
              size={iconSize} 
              strokeWidth={1.5}
            />
          )}
        </div>
        
        {/* Texto opcional abaixo do ícone */}
        {text && text !== iconName && (
          <div
            style={{
              fontSize: `${fontSize * 0.75}px`, // Texto menor para ícones
              fontFamily: fontFamily || 'Inter, sans-serif',
              color: textColor || '#374151',
              textAlign: 'center',
              fontWeight: isBold ? 'bold' : 'normal',
              fontStyle: isItalic ? 'italic' : 'normal',
              textDecoration: isStrikethrough ? 'line-through' : 'none',
              lineHeight: '1.2',
              maxWidth: '100%',
              overflow: 'hidden',
              wordBreak: 'break-word'
            }}
          >
            {text}
          </div>
        )}
      </div>
    );
  };


  // Editor inline multilinha (Enter = nova linha, Ctrl+Enter = salvar)
  const renderInlineTextEditor = (styleOverrides: React.CSSProperties = {}) => (
    <textarea
      ref={inputRef}
      value={editingText}
      onChange={handleInputChange}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      rows={3}
      style={{
        ...getTextStyle(),
        background: 'rgba(255, 255, 255, 0.95)',
        border: '2px solid #3b82f6',
        borderRadius: '4px',
        padding: '4px 8px',
        width: '100%',
        resize: 'none',
        textAlign: textAlign as React.CSSProperties['textAlign'],
        outline: 'none',
        lineHeight: 1.35,
        whiteSpace: 'pre-wrap',
        overflow: 'auto',
        pointerEvents: 'auto',
        boxSizing: 'border-box',
        ...styleOverrides,
      }}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      title="Enter: nova linha · Ctrl+Enter: salvar · Esc: cancelar"
    />
  );

  // Função para gerar container de texto com alinhamento e edição
const renderTextContent = () => {
  if (isEditing) {
    return renderInlineTextEditor({
      background: 'transparent',
      padding: '2px 4px',
    });
  }

  const contentStyle = {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
    justifyContent: textAlign === 'left' ? 'flex-start' : 
                   textAlign === 'right' ? 'flex-end' : 'center',
    textAlign: textAlign as any,
    cursor: (!isInteractiveMode && !isExportMode) ? 'text' : 'default',
  };

  return (
    <div style={contentStyle}>
      {selectedIcon && (
        <span style={{ marginRight: '8px', flexShrink: 0 }}>{selectedIcon}</span>
      )}
      <span style={getWrappedTextStyle({
        textAlign: textAlign as React.CSSProperties['textAlign'],
        flex: selectedIcon ? 1 : undefined,
      })}>
        {text}
      </span>
    </div>
  );
};

  const renderShape = () => {
    const selectedClass = (selected && !isInteractiveMode) ? 'ring-2 ring-blue-400 ring-offset-1' : '';
    const resolvedBorder = getInteractiveBorderStyle(
      isInteractiveMode,
      isClickable,
      Boolean(selected),
      borderColor,
      borderWidth
    );
    const resolvedSvgStroke = getInteractiveSvgStroke(
      isInteractiveMode,
      isClickable,
      Boolean(selected),
      borderColor,
      borderWidth
    );
    
    // CORREÇÃO: Adicionar estilo para nós clicáveis no modo interativo
    const interactiveStyle = isInteractiveMode && isClickable ? {
      cursor: 'pointer'
    } : {};

  // CORREÇÃO: Estilo específico para modo de exportação
  const exportModeStyle = isExportMode ? {
  // Garantir que não há interações no modo de exportação
    pointerEvents: 'none' as const,
    userSelect: 'none' as const,
    } : {};
    
    // Estilo base comum a todos os elementos
    const baseStyle = {
      backgroundColor,
      border: resolvedBorder.border,
      ...(resolvedBorder.boxShadow ? { boxShadow: resolvedBorder.boxShadow } : {}),
      padding: `${padding}px`,
      opacity: nodeOpacity,
      cursor: isInteractiveMode && isClickable ? 'pointer' : 'default',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box' as const,
      filter: hasShadow ? `drop-shadow(0 4px 6px rgba(0, 0, 0, ${shadowOpacity}))` : 'none',
      ...interactiveStyle,
      ...exportModeStyle
    };

// Case para ícones Lucide
if (label.startsWith('lucide-')) {
  const iconName = label.replace('lucide-', '');
  return renderLucideIcon(iconName);
}

    switch (label) {
      case "circle": {
        const { width: circleSize } = getDimensions(156, 156);
        
        return (
          <div 
            className={`border shadow-md transition-all duration-200 ${selectedClass}`}
            style={{
              ...baseStyle,
              borderRadius: '50%',
              width: `${circleSize}px`,
              height: `${circleSize}px`,
              minWidth: `${circleSize}px`,
              minHeight: `${circleSize}px`,
            }}
          >
            {renderTextContent()}
          </div>
        );
      }

      case "ellipse": {
        const { width, height } = getDimensions(156, 156); // Mantém área quadrada para conexões
        
        return (
          <div 
            className={`transition-all duration-200 ${selectedClass}`}
            style={{
              width: `${width}px`,
              height: `${height}px`,
              minWidth: `${width}px`,
              minHeight: `${height}px`,
              backgroundColor: 'transparent', // Container invisível
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {/* Elipse visual com todas as propriedades */}
            <div
              className="shadow-md"
              style={{
                ...baseStyle, // Todos os estilos originais
                borderRadius: '50%',
                width: `${width * 0.9}px`,    // 90% = ~140px (elíptica)
                height: `${height * 0.65}px`, // 65% = ~101px (elíptica)
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                // Manter todas as propriedades visuais
                backgroundColor: baseStyle.backgroundColor,
              }}
            >
              {renderTextContent()}
            </div>
          </div>
        );
      }

      case "square": {
        const { width, height } = getDimensions(156, 156);
        
        return (
          <div 
            className={`border shadow-md transition-all duration-200 ${selectedClass}`}
            style={{
              ...baseStyle,
              borderRadius: `${borderRadius}px`,
              width: `${width}px`,
              minWidth: `${width}px`,
              maxWidth: `${width}px`,
              minHeight: `${height}px`,
              height: 'auto',
            }}
          >
            {renderTextContent()}
          </div>
        );
      }

case "triangle": {
  const { width: triangleSize, height: triangleHeight } = getDimensions(156, 156);
  
  return (
    <div 
      className="relative"
      style={{ 
        width: `${triangleSize}px`, 
        height: `${triangleHeight}px`,
        opacity: nodeOpacity,
        filter: hasShadow ? `drop-shadow(0 4px 6px rgba(0, 0, 0, ${shadowOpacity}))` : 'none',
        cursor: isInteractiveMode && isClickable ? 'pointer' : 'default',
        ...interactiveStyle,
        ...exportModeStyle
      }}
      onDoubleClick={handleDoubleClick} // ← ADICIONADO: Evento de double-click
    >
      <svg 
        viewBox={`0 0 ${triangleSize} ${triangleHeight}`} 
        className="w-full h-full"
      >
        <rect
          x="0"
          y="0"
          width={triangleSize}
          height={triangleHeight}
          fill="transparent"
        />
        <polygon
          points={`${triangleSize/2},0 ${triangleSize},${triangleHeight} 0,${triangleHeight}`}
          fill={backgroundColor}
          stroke={resolvedSvgStroke.stroke}
          strokeWidth={resolvedSvgStroke.strokeWidth}
          className="transition-all duration-200"
        />
      </svg>
      <div 
        className={`absolute inset-0 flex items-center justify-center ${isInteractiveMode && isClickable ? 'pointer-events-auto' : 'pointer-events-none'}`}
        style={{
          padding: `${padding}px`,
          paddingTop: `${padding + 20}px`, // Ajuste para posicionamento no triângulo
        }}
      >
        {/* ADICIONADO: Renderização condicional do input de edição */}
        {isEditing ? (
          <div style={{ width: '90%', maxWidth: `${triangleSize - 20}px` }}>
            {renderInlineTextEditor({ textAlign: 'center' })}
          </div>
        ) : (
          <div
            style={{
              width: '85%',
              maxWidth: `${triangleSize - padding * 2}px`,
              minWidth: 0,
            }}
          >
            {renderWrappedTextBlock()}
          </div>
        )}
      </div>
    </div>
  );
}

case "diamond": {
  const { width: diamondSize, height: diamondHeight } = getDimensions(156, 156);
  
  return (
    <div 
      className="relative"
      style={{ 
        width: `${diamondSize}px`, 
        height: `${diamondHeight}px`,
        opacity: nodeOpacity,
        filter: hasShadow ? `drop-shadow(0 4px 6px rgba(0, 0, 0, ${shadowOpacity}))` : 'none',
        cursor: isInteractiveMode && isClickable ? 'pointer' : 'default',
        ...interactiveStyle,
        ...exportModeStyle
      }}
      onDoubleClick={handleDoubleClick}
    >
      <svg 
        viewBox={`0 0 ${diamondSize} ${diamondHeight}`} 
        className="w-full h-full"
      >
        <polygon
          points={`${diamondSize/2},0 ${diamondSize},${diamondHeight/2} ${diamondSize/2},${diamondHeight} 0,${diamondHeight/2}`}
          fill={backgroundColor}
          stroke={resolvedSvgStroke.stroke}
          strokeWidth={resolvedSvgStroke.strokeWidth}
          className="transition-all duration-200"
        />
      </svg>
      <div 
        className={`absolute inset-0 flex items-center justify-center ${isInteractiveMode && isClickable ? 'pointer-events-auto' : 'pointer-events-none'}`}
        style={{
          padding: `${padding}px`,
        }}
      >
        {/* Renderização condicional do input de edição */}
        {isEditing ? (
          <div style={{ width: '70%', maxWidth: `${diamondSize - 40}px` }}>
            {renderInlineTextEditor({ textAlign: 'center' })}
          </div>
        ) : (
          <div
            style={{
              width: '70%',
              maxWidth: `${diamondSize - padding * 2}px`,
              minWidth: 0,
            }}
          >
            {renderWrappedTextBlock()}
          </div>
        )}
      </div>
    </div>
  );
}

case 'parallelogram': {
  const { width, height } = getDimensions(156, 156); // Mantém área quadrada para conexões
  const skewOffset = 12; // Deslocamento ainda menor
  
  return (
    <div 
      className={`transition-all duration-200 ${selectedClass}`}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        minWidth: `${width}px`,
        minHeight: `${height}px`,
        backgroundColor: 'transparent', // Container invisível
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
      onDoubleClick={handleDoubleClick}
    >
      <svg 
        viewBox={`0 0 ${width} ${height}`} 
        className="w-full h-full"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          filter: hasShadow ? `drop-shadow(0 4px 6px rgba(0, 0, 0, ${shadowOpacity}))` : 'none',
        }}
      >
        <polygon
          points={`${20},${height * 0.175} ${width * 0.9},${height * 0.175} ${width * 0.9 - 20},${height * 0.825} ${0},${height * 0.825}`}
          fill={backgroundColor}
          stroke={resolvedSvgStroke.stroke}
          strokeWidth={resolvedSvgStroke.strokeWidth}
          className="transition-all duration-200"
        />
      </svg>
      
      <div 
        className={`absolute inset-0 flex items-center justify-center ${isInteractiveMode && isClickable ? 'pointer-events-auto' : 'pointer-events-none'}`}
        style={{
          padding: `${padding}px`,
        }}
      >
        {/* Renderização condicional do input de edição */}
        {isEditing ? (
          <div style={{ width: '70%', maxWidth: `${width - 60}px` }}>
            {renderInlineTextEditor({ textAlign: 'center' })}
          </div>
        ) : (
          <div
            style={{
              width: '70%',
              maxWidth: `${width - padding * 2 - 20}px`,
              minWidth: 0,
            }}
          >
            {renderWrappedTextBlock()}
          </div>
        )}
      </div>
    </div>
  );
}
      default: {
        const { width, height } = getDimensions(156, 156);
        
        return (
          <div
            className={`border shadow-md transition-all duration-200 ${selectedClass}`}
            style={{
              ...baseStyle,
              borderRadius: `${borderRadius}px`,
              width: `${width}px`,
              minWidth: `${width}px`,
              maxWidth: `${width}px`,
              minHeight: `${height}px`,
              height: 'auto',
            }}
          >
            {renderTextContent()}
          </div>
        );
      }
    }
  };

  // NOVO: Acessar estado de conexão do ReactFlow para validação visual
  const connectionNodeId = useStore((state) => state.connectionNodeId);
  const connectionHandleId = useStore((state) => state.connectionHandleId);
  const { getNode } = useReactFlow();
  
  // Calcular se este nó é target de uma conexão em andamento
  const isConnecting = !!connectionNodeId;
  const isTarget = connectionNodeId && connectionNodeId !== id;
  
  // Calcular handles bloqueados quando em modo de conexão
  const blockedHandles = useMemo(() => {
    if (!isConnecting || !isTarget) {
      return [];
    }
    
    const sourceNode = getNode(connectionNodeId!);
    const targetNode = getNode(id);
    
    if (!sourceNode || !targetNode) return [];
    
    return calculateBlockedHandles(targetNode, sourceNode, false);
  }, [isConnecting, isTarget, connectionNodeId, id, getNode]);

  // Renderiza os handles de conexão
  // CORREÇÃO: Sempre renderizar handles, mesmo no modo de visualização
  const renderHandles = () => {
    const isConnectable = !isInteractiveMode && !isExportMode;
    
    // Função para obter estilo do handle baseado no estado de conexão
    const getHandleStyle = (handleId: HandleId) => {
      const baseStyle = {
        background: '#3b82f6',
        border: '2px solid white',
        width: '12px',
        height: '12px',
        zIndex: 10,
        opacity: isExportMode ? 0 : (isInteractiveMode ? 0 : 1),
        pointerEvents: (isInteractiveMode || isExportMode) ? 'none' : 'auto',
        transition: 'background-color 0.2s ease, transform 0.2s ease',
      } as const;
      
      // Se estamos conectando para este nó, aplicar cores de validação
      if (isConnecting && isTarget) {
        const isBlocked = blockedHandles.includes(handleId);
        return {
          ...baseStyle,
          background: isBlocked ? '#ef4444' : '#10b981', // Vermelho se bloqueado, verde se válido
          width: '14px',
          height: '14px',
          border: '2px solid white',
          boxShadow: isBlocked ? '0 0 8px rgba(239, 68, 68, 0.5)' : '0 0 8px rgba(16, 185, 129, 0.5)',
        };
      }
      
      return baseStyle;
    };

    const handleClassName = isInteractiveMode ? "" : "hover:!bg-blue-600";

    return (
      <>
        {/* Handle superior - funciona como source E target */}
        <Handle
          type="source"
          position={Position.Top}
          id="top"
          className={handleClassName}
          style={getHandleStyle('top')}
          isConnectable={isConnectable}
        />
        {/* Target invisível para permitir conexões de entrada */}
        <Handle
          type="target"
          position={Position.Top}
          id="top"
          style={{ ...getHandleStyle('top'), opacity: 0, pointerEvents: 'none' }}
          isConnectable={isConnectable}
        />
        
        {/* Handle direito - funciona como source E target */}
        <Handle
          type="source"
          position={Position.Right}
          id="right"
          className={handleClassName}
          style={getHandleStyle('right')}
          isConnectable={isConnectable}
        />
        <Handle
          type="target"
          position={Position.Right}
          id="right"
          style={{ ...getHandleStyle('right'), opacity: 0, pointerEvents: 'none' }}
          isConnectable={isConnectable}
        />

        {/* Handle inferior - funciona como source E target */}
        <Handle
          type="source"
          position={Position.Bottom}
          id="bottom"
          className={handleClassName}
          style={getHandleStyle('bottom')}
          isConnectable={isConnectable}
        />
        <Handle
          type="target"
          position={Position.Bottom}
          id="bottom"
          style={{ ...getHandleStyle('bottom'), opacity: 0, pointerEvents: 'none' }}
          isConnectable={isConnectable}
        />

        {/* Handle esquerdo - funciona como source E target */}
        <Handle
          type="source"
          position={Position.Left}
          id="left"
          className={handleClassName}
          style={getHandleStyle('left')}
          isConnectable={isConnectable}
        />
        <Handle
          type="target"
          position={Position.Left}
          id="left"
          style={{ ...getHandleStyle('left'), opacity: 0, pointerEvents: 'none' }}
          isConnectable={isConnectable}
        />
      </>
    );
  };

return (
  <div 
    className={`relative flex items-center justify-center${isInteractiveMode && isClickable ? ' group/interactive' : ''}`}
    onDoubleClick={handleDoubleClick}
  >
    {renderShape()}
    {renderHandles()}

    {isInteractiveMode && isClickable && (
      <InteractiveNodeIndicator
        hint={data._interactionHint as InteractionHint | undefined}
      />
    )}
  </div>
);
};

export default CustomNode;
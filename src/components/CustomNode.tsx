import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import React, { useState, useRef, useEffect } from "react";
import * as LucideIcons from 'lucide-react';
// NOVO: Import para suporte a containers
import ContainerNode from './ContainerNode';
import { ContainerUtils, type ContainerData } from '../types/containers';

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
  const nodeWidth = data.nodeWidth;
  const nodeHeight = data.nodeHeight;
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
const inputRef = useRef<HTMLInputElement>(null);

// Handlers para edição inline
const handleDoubleClick = (e: React.MouseEvent) => {
  if (!isInteractiveMode && !isExportMode) {
    e.preventDefault(); // ← Mudança: usar preventDefault em vez de stopPropagation
    setIsEditing(true);
    setEditingText(text || '');
  }
};

const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setEditingText(e.target.value);
};

const handleKeyDown = (e: React.KeyboardEvent) => {
  if (e.key === 'Enter') {
    handleSave();
  } else if (e.key === 'Escape') {
    setIsEditing(false);
    setEditingText(text || ''); // Restaurar texto original
  }
};

const handleSave = () => {
  if (onTextUpdate) {
    // Permitir texto vazio e usar editingText ou manter texto original se vazio
    const finalText = editingText.trim() || text || '';
    onTextUpdate(id, finalText);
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
    const selectedClass = selected ? 'ring-2 ring-blue-400 ring-offset-1' : '';
    
    const interactiveStyle = isInteractiveMode && isClickable ? {
      cursor: 'pointer',
      boxShadow: hasShadow ? 
        `0 4px 6px rgba(0, 0, 0, ${shadowOpacity}), 0 0 0 2px rgba(59, 130, 246, 0.3)` : 
        '0 0 0 2px rgba(59, 130, 246, 0.3)'
    } : {};

    const exportModeStyle = isExportMode ? {
      pointerEvents: 'none' as const,
      userSelect: 'none' as const,
    } : {};

    const baseStyle = {
      backgroundColor,
      borderColor: selected ? '#3b82f6' : borderColor,
      borderWidth: `${selected ? Math.max(borderWidth, 2) : borderWidth}px`,
      borderStyle: 'solid' as const,
      padding: `${padding}px`,
      boxShadow: hasShadow ? `0 4px 6px rgba(0, 0, 0, ${shadowOpacity})` : 'none',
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


  // Função para gerar container de texto com alinhamento
// Função para gerar container de texto com alinhamento e edição
const renderTextContent = () => {
  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={editingText}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        style={{
          ...getTextStyle(),
          background: 'transparent',
          border: '2px solid #3b82f6',
          borderRadius: '4px',
          padding: '2px 4px',
          width: '100%',
          textAlign: textAlign as any,
          outline: 'none',
        }}
        onClick={(e) => e.stopPropagation()}
      />
    );
  }

  const contentStyle = {
    ...getTextStyle(),
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    justifyContent: textAlign === 'left' ? 'flex-start' : 
                   textAlign === 'right' ? 'flex-end' : 'center',
    textAlign: textAlign as any,
    cursor: (!isInteractiveMode && !isExportMode) ? 'text' : 'default',
  };

  return (
    <div style={contentStyle}>
      {selectedIcon && <span style={{ marginRight: selectedIcon ? '8px' : '0' }}>{selectedIcon}</span>}
      <span>{text}</span>
    </div>
  );
};

  const renderShape = () => {
    const selectedClass = selected ? 'ring-2 ring-blue-400 ring-offset-1' : '';
    
    // CORREÇÃO: Adicionar estilo para nós clicáveis no modo interativo
    const interactiveStyle = isInteractiveMode && isClickable ? {
      cursor: 'pointer',
      boxShadow: hasShadow ? 
        `0 4px 6px rgba(0, 0, 0, ${shadowOpacity}), 0 0 0 2px rgba(59, 130, 246, 0.3)` : 
        '0 0 0 2px rgba(59, 130, 246, 0.3)'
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
      borderColor: selected ? '#3b82f6' : borderColor,
      borderWidth: `${selected ? Math.max(borderWidth, 2) : borderWidth}px`,
      borderStyle: 'solid' as const,
      padding: `${padding}px`,
      boxShadow: hasShadow ? `0 4px 6px rgba(0, 0, 0, ${shadowOpacity})` : 'none',
      opacity: nodeOpacity,
      cursor: isInteractiveMode && isClickable ? 'pointer' : 'default',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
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
                border: `${baseStyle.borderWidth || 2}px solid ${baseStyle.borderColor}`,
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
              height: `${height}px`,
              minWidth: `${width}px`,
              minHeight: `${height}px`,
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
        <polygon
          points={`${triangleSize/2},0 ${triangleSize},${triangleHeight} 0,${triangleHeight}`}
          fill={backgroundColor}
          stroke={selected ? "#3b82f6" : borderColor}
          strokeWidth={selected ? Math.max(borderWidth, 3) : borderWidth}
          className="transition-all duration-200"
        />
      </svg>
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{
          padding: `${padding}px`,
          paddingTop: `${padding + 20}px`, // Ajuste para posicionamento no triângulo
        }}
      >
        {/* ADICIONADO: Renderização condicional do input de edição */}
        {isEditing ? (
          <input
            ref={inputRef}
            value={editingText}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              border: '2px solid #3b82f6',
              borderRadius: '4px',
              outline: 'none',
              padding: '4px 8px',
              fontSize: `${fontSize}px`,
              fontFamily,
              fontWeight: isBold ? 'bold' : 'normal',
              fontStyle: isItalic ? 'italic' : 'normal',
              color: textColor,
              textAlign: 'center',
              width: '90%',
              maxWidth: `${triangleSize - 20}px`,
              pointerEvents: 'auto', // Permite interação com o input
            }}
          />
        ) : (
          <div
            style={{
              ...getTextStyle(),
              textAlign: textAlign as any,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              wordBreak: 'break-word' as any,
              lineHeight: '1.2',
            }}
          >
            {selectedIcon && (
              <span style={{ 
                marginBottom: '4px',
                flexShrink: 0,
                fontSize: `${fontSize * 0.9}px`
              }}>
                {selectedIcon}
              </span>
            )}
            <span style={{
              whiteSpace: 'pre-line',
              textAlign: 'center'
            }}>
              {text.includes(' ') ? text.replace(' ', '\n') : text}
            </span>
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
          stroke={selected ? "#3b82f6" : borderColor}
          strokeWidth={selected ? Math.max(borderWidth, 3) : borderWidth}
          className="transition-all duration-200"
        />
      </svg>
      <div 
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{
          padding: `${padding}px`,
        }}
      >
        {/* Renderização condicional do input de edição */}
        {isEditing ? (
          <input
            ref={inputRef}
            value={editingText}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              border: '2px solid #3b82f6',
              borderRadius: '4px',
              outline: 'none',
              padding: '4px 8px',
              fontSize: `${fontSize}px`,
              fontFamily,
              fontWeight: isBold ? 'bold' : 'normal',
              fontStyle: isItalic ? 'italic' : 'normal',
              color: textColor,
              textAlign: 'center',
              width: '70%',
              maxWidth: `${diamondSize - 40}px`,
              pointerEvents: 'auto',
            }}
          />
        ) : (
          <div
            style={{
              ...getTextStyle(),
              textAlign: textAlign as any,
              width: '70%', // Ajustado para o formato losango
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              wordBreak: 'break-word' as any,
              lineHeight: '1.2',
            }}
          >
            {selectedIcon && (
              <span style={{ 
                marginBottom: '4px',
                flexShrink: 0,
                fontSize: `${fontSize * 0.9}px`
              }}>
                {selectedIcon}
              </span>
            )}
            <span style={{
              whiteSpace: 'pre-line',
              textAlign: 'center'
            }}>
              {text.includes(' ') ? text.replace(' ', '\n') : text}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

case 'postit': {
  const { width, height } = getDimensions(156, 156);
  
  return (
    <div
      className={selectedClass}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        position: 'relative',
        cursor: isInteractiveMode && isClickable ? 'pointer' : 'default',
        ...interactiveStyle,
        ...exportModeStyle
      }}
      onDoubleClick={handleDoubleClick} // ← ADICIONADO: Evento de double-click
    >
      <svg 
        viewBox={`0 0 ${width} ${height}`} 
        className="w-full h-full"
        style={{
          filter: hasShadow ? 
            `drop-shadow(2px 2px 4px rgba(0, 0, 0, ${shadowOpacity}))` : 'none',
        }}
      >
        {/* Definições para gradientes */}
        <defs>
          <linearGradient id={`postit-gradient-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={backgroundColor} stopOpacity="1"/>
            <stop offset="70%" stopColor={backgroundColor} stopOpacity="0.95"/>
            <stop offset="100%" stopColor={backgroundColor} stopOpacity="0.85"/>
          </linearGradient>
          
          <linearGradient id={`postit-fold-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.05"/>
            <stop offset="100%" stopColor="#000000" stopOpacity="0.2"/>
          </linearGradient>
        </defs>

        {/* Sombra de fundo para profundidade */}
        <rect
          x={3}
          y={3}
          width={width - 20}
          height={height - 6}
          fill="rgba(0,0,0,0.1)"
          rx={4}
        />

        {/* Corpo principal do post-it */}
        <rect
          x={0}
          y={0}
          width={width - 17}
          height={height - 3}
          fill={`url(#postit-gradient-${id})`}
          stroke={selected ? "#3b82f6" : borderColor}
          strokeWidth={selected ? Math.max(borderWidth, 2) : borderWidth}
          rx={4}
          className="transition-all duration-200"
        />

        {/* Dobra característica no canto superior direito */}
        <path
          d={`M${width-22},0 L${width-5},0 L${width-5},17 L${width-22},0`}
          fill={`url(#postit-fold-${id})`}
        />
        
        {/* Linha de "cola" no topo (sutil) */}
        <rect
          x={0}
          y={0}
          width={width - 17}
          height={3}
          fill={backgroundColor}
          opacity={0.7}
          rx={4}
        />
      </svg>

      {/* Container do texto */}
      <div 
        className="absolute inset-0 flex items-start justify-center pointer-events-none"
        style={{
          padding: `${padding + 12}px ${padding + 6}px ${padding + 4}px ${padding + 6}px`,
        }}
      >
        {/* ADICIONADO: Renderização condicional do input de edição */}
        {isEditing ? (
          <input
            ref={inputRef}
            value={editingText}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            style={{
              background: 'rgba(255, 255, 255, 0.95)',
              border: '2px solid #3b82f6',
              borderRadius: '4px',
              outline: 'none',
              padding: '6px 8px',
              fontSize: `${fontSize}px`,
              fontFamily,
              fontWeight: isBold ? 'bold' : 'normal',
              fontStyle: isItalic ? 'italic' : 'normal',
              color: textColor,
              textAlign: textAlign as any,
              width: '100%',
              maxWidth: `${width - 40}px`,
              pointerEvents: 'auto', // Permite interação com o input
            }}
          />
        ) : (
          <div
            style={{
              ...getTextStyle(),
              textAlign: textAlign as any,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: textAlign === 'left' ? 'flex-start' : 
                        textAlign === 'right' ? 'flex-end' : 'center',
              justifyContent: 'flex-start',
              wordBreak: 'break-word' as any,
              lineHeight: '1.3',
              minHeight: '20px',
            }}
          >
            {selectedIcon && (
              <span style={{ 
                marginBottom: '6px',
                alignSelf: textAlign === 'left' ? 'flex-start' : 
                          textAlign === 'right' ? 'flex-end' : 'center',
                flexShrink: 0,
                fontSize: `${fontSize * 1.1}px`
              }}>
                {selectedIcon}
              </span>
            )}
            <span style={{
              whiteSpace: 'pre-line',
              width: '100%',
            }}>
              {text || 'Post-it'}
            </span>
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
              height: `${height}px`,
              minWidth: `${width}px`,
              minHeight: `${height}px`,
            }}
          >
            {renderTextContent()}
          </div>
        );
      }
    }
  };

  // Renderiza os handles de conexão
  // CORREÇÃO: Sempre renderizar handles, mesmo no modo de visualização
  const renderHandles = () => {
    const isConnectable = !isInteractiveMode && !isExportMode;
    const handleStyle = {
      background: '#3b82f6',
      border: '2px solid white',
      width: '12px',
      height: '12px',
      zIndex: 10,
      // NOVO: No modo de visualização, tornar handles invisíveis mas funcionais
      opacity: isExportMode ? 0 : (isInteractiveMode ? 0 : 1),
      pointerEvents: (isInteractiveMode || isExportMode) ? 'none' : 'auto',
      transition: 'background-color 0.2s ease',
    } as const;

    const handleClassName = isInteractiveMode ? "" : "hover:!bg-blue-600";

    return (
      <>
        {/* Handle superior - funciona como source E target */}
        <Handle
          type="source"
          position={Position.Top}
          id="top"
          className={handleClassName}
          style={handleStyle}
          isConnectable={isConnectable}
        />
        
        {/* Handle direito - funciona como source E target */}
        <Handle
          type="source"
          position={Position.Right}
          id="right"
          className={handleClassName}
          style={handleStyle}
          isConnectable={isConnectable}
        />

        {/* Handle inferior - funciona como source E target */}
        <Handle
          type="source"
          position={Position.Bottom}
          id="bottom"
          className={handleClassName}
          style={handleStyle}
          isConnectable={isConnectable}
        />

        {/* Handle esquerdo - funciona como source E target */}
        <Handle
          type="source"
          position={Position.Left}
          id="left"
          className={handleClassName}
          style={handleStyle}
          isConnectable={isConnectable}
        />
      </>
    );
  };

return (
  <div 
    className="relative flex items-center justify-center"
    onDoubleClick={handleDoubleClick}
  >
    {renderShape()}
    {renderHandles()}
    
    {/* Indicador visual abaixo do nó para conteúdo interativo */}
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
);
};

export default CustomNode;
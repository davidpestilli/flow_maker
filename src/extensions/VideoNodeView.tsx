// VideoNodeView.tsx - Componente React com posicionamento e legendas
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { 
  AlignLeft,
  AlignCenter, 
  AlignRight,
  Edit3
} from 'lucide-react';

interface VideoNodeViewProps {
  node: {
    attrs: {
      src: string;
      type?: string;
      caption?: string;
      width?: number;
      height?: number;
      align?: 'left' | 'center' | 'right' | 'float-left' | 'float-right';
      borderRadius?: number;
      shadow?: boolean;
      controls?: boolean;
      autoplay?: boolean;
      loop?: boolean;
      muted?: boolean;
      x?: number;
      y?: number;
    };
  };
  updateAttributes: (attributes: Record<string, any>) => void;
  selected: boolean;
  deleteNode: () => void;
}

export const VideoNodeView: React.FC<VideoNodeViewProps> = ({
  node,
  updateAttributes,
  selected,
  deleteNode,
}) => {
  const { 
    src, 
    type, 
    caption, 
    width, 
    height, 
    align = 'center',
    controls = true,
    autoplay = false,
    loop = false,
    muted = false
  } = node.attrs;
  
  const [isEditing, setIsEditing] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [captionText, setCaptionText] = useState(caption || '');
  
  const figureRef = useRef<HTMLElement>(null);

  // Update caption text when node caption changes
  useEffect(() => {
    setCaptionText(caption || '');
  }, [caption]);

  // Alignment handlers
  const handleAlignLeft = useCallback(() => {
    updateAttributes({ align: 'left' });
  }, [updateAttributes]);

  const handleAlignCenter = useCallback(() => {
    updateAttributes({ align: 'center' });
  }, [updateAttributes]);

  const handleAlignRight = useCallback(() => {
    updateAttributes({ align: 'right' });
  }, [updateAttributes]);

  const handleFloatLeft = useCallback(() => {
    const newAlign = align === 'float-left' ? 'center' : 'float-left';
    updateAttributes({ align: newAlign });
  }, [align, updateAttributes]);


  const handleFloatRight = useCallback(() => {
    const newAlign = align === 'float-right' ? 'center' : 'float-right';
    updateAttributes({ align: newAlign });
  }, [align, updateAttributes]);

  // Caption editing
  const handleCaptionSave = useCallback(() => {
    setTimeout(() => {
      updateAttributes({ caption: captionText });
      setIsEditing(false);
    }, 0);
  }, [captionText, updateAttributes]);

  const handleCaptionCancel = useCallback(() => {
    setCaptionText(caption || '');
    setIsEditing(false);
  }, [caption]);

  const handleEditCaption = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEditing(true);
  }, []);

  // Styles based on alignment
  const figureStyles: React.CSSProperties = {
    position: 'relative',
    marginTop: '1rem',
    marginBottom: '1rem',
    marginLeft: align === 'center' ? 'auto' : 
                align === 'right' ? 'auto' :
                align === 'float-right' ? '1rem' : '0',
    marginRight: align === 'center' ? 'auto' : 
                 align === 'right' ? '0' :
                 align === 'float-left' ? '1rem' : '0',
    textAlign: align === 'center' ? 'center' : 
               align === 'right' ? 'right' : 'left',
    float: align === 'float-left' ? 'left' : 
           align === 'float-right' ? 'right' : 'none',
    maxWidth: align?.startsWith('float-') ? '50%' : '100%',
    border: selected ? '2px solid #3b82f6' : '1px solid transparent',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
    clear: align?.startsWith('float-') ? 'none' : 'both',
  };

  const videoStyles: React.CSSProperties = {
    width: width ? `${width}px` : 'auto',
    height: height ? `${height}px` : 'auto',
    maxWidth: '100%',
    borderRadius: '6px',
    display: 'block !important' as any,
    margin: align === 'center' ? '0 auto' : 
            align === 'right' ? '0 0 0 auto' : '0',
    zIndex: 1,
    position: 'relative',
    background: 'transparent',
    objectFit: 'contain',
    opacity: 1,
    visibility: 'visible',
  };

  return (
    <NodeViewWrapper
      as="figure"
      ref={figureRef}
      style={figureStyles}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => !isEditing && setShowControls(false)}
      data-type="enhanced-video"
    >
      {/* Controles de posicionamento */}
      {(showControls || selected || isEditing) && (
        <div className="absolute -top-12 left-0 right-0 flex justify-center z-10">
          <div className="flex items-center gap-1 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg px-2 py-1 shadow-lg">
            
            {/* Alinhamento básico */}
            <button
              onClick={handleAlignLeft}
              className={`p-1 rounded ${align === 'left' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}
              title="Alinhar à esquerda"
            >
              <AlignLeft size={16} />
            </button>
            
            <button
              onClick={handleAlignCenter}
              className={`p-1 rounded ${align === 'center' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}
              title="Centralizar"
            >
              <AlignCenter size={16} />
            </button>
            
            <button
              onClick={handleAlignRight}
              className={`p-1 rounded ${align === 'right' ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'}`}
              title="Alinhar à direita"
            >
              <AlignRight size={16} />
            </button>
            
            <div className="w-px h-4 bg-gray-300 mx-1" />
            
            {/* Flutuação com texto ao redor */}
            <button
              onClick={handleFloatLeft}
              className={`p-1 rounded text-xs font-medium ${align === 'float-left' ? 'bg-green-100 text-green-600' : 'text-gray-600 hover:bg-gray-100'}`}
              title="Flutuar à esquerda (texto ao redor)"
            >
              ←T
            </button>
            
            <button
              onClick={handleFloatRight}
              className={`p-1 rounded text-xs font-medium ${align === 'float-right' ? 'bg-green-100 text-green-600' : 'text-gray-600 hover:bg-gray-100'}`}
              title="Flutuar à direita (texto ao redor)"
            >
              T→
            </button>
            
            <div className="w-px h-4 bg-gray-300 mx-1" />
            
            {/* Editar legenda */}
            <button
              onClick={handleEditCaption}
              className={`p-1 rounded ${isEditing ? 'bg-orange-100 text-orange-600' : 'text-gray-600 hover:bg-gray-100'}`}
              title="Editar legenda"
            >
              <Edit3 size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Vídeo */}
      <video
        style={videoStyles}
        controls={controls}
        autoPlay={autoplay}
        loop={loop}
        muted={muted}
        poster=""
        preload="metadata"
        className="tiptap-video-player"
      >
        <source src={src} type={type || 'video/mp4'} />
        Seu navegador não suporta a reprodução de vídeo.
      </video>

      {/* Legenda */}
      {(caption || isEditing) && (
        <figcaption 
          className="mt-2 text-sm text-gray-600 text-center italic"
        >
          {isEditing ? (
            <div className="flex flex-col gap-2 bg-white p-2 rounded border">
              <input
                type="text"
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                placeholder="Digite a legenda do vídeo..."
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button
                  onClick={handleCaptionCancel}
                  className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCaptionSave}
                  className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Salvar
                </button>
              </div>
            </div>
          ) : (
            caption
          )}
        </figcaption>
      )}
    </NodeViewWrapper>
  );
};
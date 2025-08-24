// components/ModernContentModal.tsx
import { useState, useEffect } from 'react';
import { X, Maximize2, Minimize2, ExternalLink, Download, Copy, Palette, FileText } from 'lucide-react';
import type { ModalContent } from '../types/InteractiveFlowViewerTypes';
import { isHtmlEmpty } from '../utils/htmlUtils';

interface ModernContentModalProps {
  content: ModalContent;
  onClose: () => void;
}

export const ModernContentModal = ({ content, onClose }: ModernContentModalProps) => {
  const hasText = !isHtmlEmpty(content.text);
  const hasContent = hasText || content.imageUrl || content.videoUrl;
  const [showImageFullscreen, setShowImageFullscreen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeSection, setActiveSection] = useState<'content' | 'media'>('content');

  if (!hasContent) return null;

  // Prevenir scroll do body
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  // Fechar com ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !showImageFullscreen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, showImageFullscreen]);

  const handleImageClick = () => {
    if (content.imageUrl) {
      setShowImageFullscreen(true);
    }
  };

  const handleCopyContent = () => {
    if (hasText) {
      // Extrair texto sem HTML
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = content.text;
      const textContent = tempDiv.textContent || tempDiv.innerText || '';
      
      navigator.clipboard.writeText(textContent).then(() => {
        // Feedback visual (pode adicionar toast notification aqui)
      });
    }
  };

  const contentSections = [
    { id: 'content' as const, label: 'Texto', icon: <FileText size={16} />, count: hasText ? 1 : 0 },
    { id: 'media' as const, label: 'Mídia', icon: <Palette size={16} />, count: (content.imageUrl ? 1 : 0) + (content.videoUrl ? 1 : 0) }
  ].filter(section => section.count > 0);

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-[100]">
        <button
          onClick={() => setIsMinimized(false)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 transition-all duration-200"
        >
          <Maximize2 size={16} />
          Informações do Nó
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Main Modal - Fullscreen */}
      <div className="modern-modal fixed inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 z-[100]">
        {/* Header */}
        <div className="bg-white shadow-lg border-b border-gray-200">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl text-white shadow-lg">
                <FileText size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Informações do Nó</h1>
                <p className="text-gray-600 text-sm">
                  Visualização detalhada do conteúdo personalizado
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Ações */}
              {hasText && (
                <button
                  onClick={handleCopyContent}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Copiar texto"
                >
                  <Copy size={18} />
                </button>
              )}
              
              <button
                onClick={() => setIsMinimized(true)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Minimizar"
              >
                <Minimize2 size={18} />
              </button>
              
              <button
                onClick={onClose}
                className="p-2 hover:bg-red-50 text-red-500 hover:text-red-700 rounded-lg transition-colors"
                title="Fechar (ESC)"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          {contentSections.length > 1 && (
            <div className="px-6 pb-4">
              <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                {contentSections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                      activeSection === section.id
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    {section.icon}
                    {section.label}
                    <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">
                      {section.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="h-[calc(100vh-120px)] overflow-y-auto bg-gray-50">
          <div className="max-w-6xl mx-auto p-6">
            {/* Conteúdo de Texto */}
            {(activeSection === 'content' || contentSections.length === 1) && hasText && (
              <div className="space-y-6">
                {/* Exibição do Conteúdo */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                  <div className="prose prose-lg max-w-none">
                    <div 
                      className="rich-content text-gray-800 leading-relaxed"
                      dangerouslySetInnerHTML={{ __html: content.text }}
                      style={{
                        fontFamily: 'inherit',
                        lineHeight: '1.7',
                        fontSize: '16px'
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Conteúdo de Mídia */}
            {(activeSection === 'media' || (contentSections.length === 1 && (content.imageUrl || content.videoUrl))) && (
              <div className="space-y-6">
                {/* Imagem */}
                {content.imageUrl && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        🖼️ Imagem
                      </h2>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleImageClick}
                          className="px-3 py-1.5 bg-blue-100 text-blue-700 text-xs rounded-md hover:bg-blue-200 transition-colors flex items-center gap-1"
                        >
                          <ExternalLink size={14} />
                          Ver em Tela Cheia
                        </button>
                        
                        <a
                          href={content.imageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs rounded-md hover:bg-gray-200 transition-colors flex items-center gap-1"
                        >
                          <Download size={14} />
                          Abrir Original
                        </a>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg p-4">
                      <img
                        src={content.imageUrl}
                        alt="Conteúdo do nó"
                        className="max-w-full h-auto mx-auto rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow duration-200"
                        style={{ maxHeight: '60vh' }}
                        onClick={handleImageClick}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Vídeo */}
                {content.videoUrl && (
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        🎥 Vídeo
                      </h2>
                      
                      <a
                        href={content.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 text-xs rounded-md hover:bg-gray-200 transition-colors flex items-center gap-1"
                      >
                        <ExternalLink size={14} />
                        Abrir Original
                      </a>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4">
                      {content.videoUrl.includes('youtube.com') || content.videoUrl.includes('youtu.be') ? (
                        <div className="aspect-video">
                          <iframe
                            src={content.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                            className="w-full h-full rounded-lg"
                            frameBorder="0"
                            allowFullScreen
                          />
                        </div>
                      ) : content.videoUrl.includes('vimeo.com') ? (
                        <div className="aspect-video">
                          <iframe
                            src={content.videoUrl.replace('vimeo.com/', 'player.vimeo.com/video/')}
                            className="w-full h-full rounded-lg"
                            frameBorder="0"
                            allowFullScreen
                          />
                        </div>
                      ) : (
                        <video
                          src={content.videoUrl}
                          controls
                          className="w-full rounded-lg shadow-sm"
                          style={{ maxHeight: '60vh' }}
                        >
                          Seu navegador não suporta o elemento de vídeo.
                        </video>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Modal de imagem em tela cheia */}
      {showImageFullscreen && content.imageUrl && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-[200]" 
          onClick={() => setShowImageFullscreen(false)}
        >
          {/* Botão de fechar */}
          <button
            onClick={() => setShowImageFullscreen(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 text-2xl font-bold w-10 h-10 flex items-center justify-center rounded-full hover:bg-white hover:bg-opacity-20 transition-all duration-200 z-10"
            title="Fechar (ESC)"
          >
            ✕
          </button>

          {/* Instruções */}
          <div className="absolute top-4 left-4 text-white text-sm bg-black bg-opacity-50 px-3 py-2 rounded-lg">
            <p>Clique fora da imagem ou pressione ESC para fechar</p>
          </div>

          {/* Container da imagem */}
          <div 
            className="relative max-w-[95vw] max-h-[95vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={content.imageUrl}
              alt="Imagem em tela cheia"
              className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
              style={{
                maxWidth: '95vw',
                maxHeight: '95vh',
              }}
            />

            {/* Indicador */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
              🔍 Visualização em tela cheia
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Estilos CSS para o rich content no modal moderno
const modernRichContentStyles = `
  .modern-modal .rich-content {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    line-height: 1.7;
    color: #374151;
  }

  .modern-modal .rich-content h1 {
    font-size: 2rem;
    font-weight: 700;
    margin: 2rem 0 1rem 0;
    line-height: 1.2;
    color: #1f2937;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 0.5rem;
  }
  
  .modern-modal .rich-content h2 {
    font-size: 1.5rem;
    font-weight: 600;
    margin: 1.5rem 0 0.75rem 0;
    line-height: 1.3;
    color: #1f2937;
  }
  
  .modern-modal .rich-content h3 {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 1.25rem 0 0.75rem 0;
    line-height: 1.4;
    color: #374151;
  }
  
  .modern-modal .rich-content p {
    margin: 1rem 0;
    line-height: 1.7;
  }
  
  .modern-modal .rich-content ul, 
  .modern-modal .rich-content ol {
    margin: 1rem 0;
    padding-left: 2rem;
    list-style-position: outside;
  }
  
  .modern-modal .rich-content ul {
    list-style-type: disc;
  }
  
  .modern-modal .rich-content ol {
    list-style-type: decimal;
  }
  
  .modern-modal .rich-content li {
    margin: 0.5rem 0;
    line-height: 1.6;
    display: list-item;
  }
  
  .modern-modal .rich-content ul ul {
    list-style-type: circle;
    margin: 0.5rem 0;
    padding-left: 1.5rem;
  }
  
  .modern-modal .rich-content ul ul ul {
    list-style-type: square;
  }
  
  .modern-modal .rich-content ol ol {
    list-style-type: lower-alpha;
    margin: 0.5rem 0;
    padding-left: 1.5rem;
  }
  
  .modern-modal .rich-content ol ol ol {
    list-style-type: lower-roman;
  }
  
  .modern-modal .rich-content strong, 
  .modern-modal .rich-content b {
    font-weight: 700;
  }
  
  .modern-modal .rich-content em, 
  .modern-modal .rich-content i {
    font-style: italic;
  }
  
  .modern-modal .rich-content u {
    text-decoration: underline;
  }
  
  .modern-modal .rich-content strike {
    text-decoration: line-through;
  }
  
  .modern-modal .rich-content a {
    color: #3b82f6;
    text-decoration: underline;
    transition: color 0.2s;
  }
  
  .modern-modal .rich-content a:hover {
    color: #1d4ed8;
  }
  
  .modern-modal .rich-content blockquote {
    border-left: 4px solid #3b82f6;
    margin: 1.5rem 0;
    padding-left: 1.5rem;
    font-style: italic;
    color: #6b7280;
    background: #f8fafc;
    padding: 1rem 1.5rem;
    border-radius: 0 0.5rem 0.5rem 0;
  }
  
  .modern-modal .rich-content code {
    background-color: #f1f5f9;
    padding: 0.25rem 0.5rem;
    border-radius: 0.375rem;
    font-family: 'Fira Code', 'Consolas', monospace;
    font-size: 0.875em;
    border: 1px solid #e2e8f0;
  }

  .modern-modal .rich-content pre {
    background-color: #1e293b;
    color: #e2e8f0;
    padding: 1.5rem;
    border-radius: 0.75rem;
    overflow-x: auto;
    margin: 1.5rem 0;
    font-family: 'Fira Code', 'Consolas', monospace;
    font-size: 0.875rem;
    line-height: 1.5;
  }
`;

// Adicionar estilos ao head se não existirem
if (typeof document !== 'undefined') {
  const styleId = 'modern-modal-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = modernRichContentStyles;
    document.head.appendChild(style);
  }
}
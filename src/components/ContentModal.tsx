// components/ContentModal.tsx
import { useState, useEffect } from 'react';
import type { ModalContent } from '../types/InteractiveFlowViewerTypes';

interface ContentModalProps {
  content: ModalContent;
  onClose: () => void;
}

// Componente para modal de imagem em tela cheia
interface ImageFullscreenModalProps {
  imageUrl: string;
  onClose: () => void;
}

const ImageFullscreenModal = ({ imageUrl, onClose }: ImageFullscreenModalProps) => {
  // Fechar com ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Prevenir scroll do body quando modal está aberto
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-[60]" 
      onClick={onClose}
    >
      {/* Botão de fechar */}
      <button
        onClick={onClose}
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
          src={imageUrl}
          alt="Imagem em tela cheia"
          className="max-w-full max-h-full object-contain shadow-2xl rounded-lg"
          style={{
            maxWidth: '95vw',
            maxHeight: '95vh',
          }}
        />

        {/* Indicador de zoom */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
          🔍 Visualização em tela cheia
        </div>
      </div>
    </div>
  );
};

export const ContentModal = ({ content, onClose }: ContentModalProps) => {
  const hasContent = content.text || content.imageUrl || content.videoUrl;
  const [showImageFullscreen, setShowImageFullscreen] = useState(false);
  
  if (!hasContent) return null;

  // Fechar modal principal com ESC (apenas se não estiver com imagem em tela cheia)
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

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
        <div 
          className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-800">
              📋 Informações do Nó
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Conteúdo */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            <div className="space-y-6">
              {/* Texto */}
              {content.text && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <span className="mr-2">📝</span>
                    Descrição
                  </h4>
                  <div className="bg-gray-50 rounded-lg p-4 border">
                    <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                      {content.text}
                    </p>
                  </div>
                </div>
              )}

              {/* Imagem */}
              {content.imageUrl && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <span className="mr-2">🖼️</span>
                    Imagem
                    <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                      Clique para ampliar
                    </span>
                  </h4>
                  <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                    <img
                      src={content.imageUrl}
                      alt="Conteúdo do nó"
                      className="max-w-full h-auto rounded shadow-sm mx-auto cursor-pointer hover:opacity-80 transition-opacity duration-200"
                      style={{ maxHeight: '400px' }}
                      onClick={handleImageClick}
                      title="Clique para ver em tela cheia"
                    />
                    
                    {/* Indicador visual de clicável */}
                    <div className="flex items-center justify-center mt-2 text-sm text-gray-500">
                      <span className="flex items-center space-x-1">
                        <span>🔍</span>
                        <span>Clique na imagem para visualizar em tela cheia</span>
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Vídeo */}
              {content.videoUrl && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <span className="mr-2">🎥</span>
                    Vídeo
                  </h4>
                  <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                    {content.videoUrl.includes('youtube.com') || content.videoUrl.includes('youtu.be') ? (
                      <div className="aspect-video">
                        <iframe
                          src={content.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                          className="w-full h-full rounded"
                          frameBorder="0"
                          allowFullScreen
                        />
                      </div>
                    ) : content.videoUrl.includes('vimeo.com') ? (
                      <div className="aspect-video">
                        <iframe
                          src={content.videoUrl.replace('vimeo.com/', 'player.vimeo.com/video/')}
                          className="w-full h-full rounded"
                          frameBorder="0"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <video
                        src={content.videoUrl}
                        controls
                        className="w-full rounded shadow-sm"
                        style={{ maxHeight: '400px' }}
                      >
                        Seu navegador não suporta o elemento de vídeo.
                      </video>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t bg-gray-50 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>

      {/* Modal de imagem em tela cheia */}
      {showImageFullscreen && content.imageUrl && (
        <ImageFullscreenModal
          imageUrl={content.imageUrl}
          onClose={() => setShowImageFullscreen(false)}
        />
      )}
    </>
  );
};
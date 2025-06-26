// components/ContentModal.tsx
import type { ModalContent } from '../types/InteractiveFlowViewerTypes';

interface ContentModalProps {
  content: ModalContent;
  onClose: () => void;
}

export const ContentModal = ({ content, onClose }: ContentModalProps) => {
  const hasContent = content.text || content.imageUrl || content.videoUrl;
  
  if (!hasContent) return null;

  return (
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
                </h4>
                <div className="border border-gray-200 rounded-lg p-2 bg-gray-50">
                  <img
                    src={content.imageUrl}
                    alt="Conteúdo do nó"
                    className="max-w-full h-auto rounded shadow-sm mx-auto"
                    style={{ maxHeight: '400px' }}
                  />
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
  );
};
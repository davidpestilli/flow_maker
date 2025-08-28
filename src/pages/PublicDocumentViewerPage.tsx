// PublicDocumentViewerPage.tsx - Página pública para visualização de documentos HTML
import { useState, useEffect } from 'react';
import { HtmlDocumentService, type HtmlDocumentDetailed } from '../services/htmlDocumentService';
import { ArrowLeft, Clock, FileText, Tag, Calendar, Eye } from 'lucide-react';

interface PublicDocumentViewerPageProps {
  documentId: string;
  onClose?: () => void;
}

const PublicDocumentViewerPage = ({ documentId, onClose }: PublicDocumentViewerPageProps) => {
  const [document, setDocument] = useState<HtmlDocumentDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPublicDocument = async () => {
      if (!documentId) {
        setError('ID do documento não fornecido');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await HtmlDocumentService.loadPublicDocument(documentId);
        
        if (result.success && result.document) {
          setDocument(result.document);
        } else {
          setError(result.error || 'Documento não encontrado ou não é público');
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
        setError(`Erro ao carregar documento: ${errorMessage}`);
        console.error('❌ Erro ao carregar documento público:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPublicDocument();
  }, [documentId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Carregando documento...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-red-500 mb-4">
              <FileText className="w-16 h-16 mx-auto" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Documento não encontrado</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            {onClose && (
              <button
                onClick={onClose}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Voltar
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-gray-600">Documento não encontrado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Voltar"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div className="bg-blue-100 p-2 rounded-full">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{document.title}</h1>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{document.reading_time_minutes || 1} min de leitura</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <FileText className="w-4 h-4" />
                    <span>{document.word_count || 0} palavras</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{document.published_at ? new Date(document.published_at).toLocaleDateString() : 'N/A'}</span>
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full flex items-center space-x-1">
                <Eye className="w-3 h-3" />
                <span>Público</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Tags (se existirem) */}
        {document.tags && document.tags.length > 0 && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              <Tag className="w-4 h-4 text-gray-500 mr-2" />
              {document.tags.map((tag, index) => (
                <span key={index} className="bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Descrição (se existir) */}
        {document.description && (
          <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
            <p className="text-gray-700 italic">{document.description}</p>
          </div>
        )}

        {/* Conteúdo do documento */}
        <article className="bg-white rounded-lg shadow-sm p-8">
          <style>{`
            .public-document-content {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.7;
              color: #374151;
            }
            
            .public-document-content h1 { 
              font-size: 2.25rem !important; 
              font-weight: bold !important; 
              line-height: 2.5rem !important; 
              margin: 2rem 0 1rem 0 !important; 
              color: #1f2937 !important; 
              display: block !important;
              border-bottom: 3px solid #3b82f6 !important;
              padding-bottom: 0.5rem !important;
            }
            
            .public-document-content h2 { 
              font-size: 1.875rem !important; 
              font-weight: 600 !important; 
              line-height: 2.25rem !important; 
              margin: 1.5rem 0 0.75rem 0 !important; 
              color: #374151 !important; 
              display: block !important;
              border-bottom: 2px solid #10b981 !important;
              padding-bottom: 0.3rem !important;
            }
            
            .public-document-content h3 { 
              font-size: 1.5rem !important; 
              font-weight: 600 !important; 
              line-height: 2rem !important; 
              margin: 1.25rem 0 0.5rem 0 !important; 
              color: #4b5563 !important; 
              display: block !important;
              border-bottom: 1px solid #f59e0b !important;
              padding-bottom: 0.2rem !important;
            }
            
            .public-document-content p { 
              margin-bottom: 1rem !important; 
              line-height: 1.75 !important; 
              font-size: 1rem !important;
              color: #374151 !important;
            }
            
            .public-document-content > :first-child { 
              margin-top: 0 !important; 
            }
            
            /* Estilos base para imagens simples (sem enhanced-image) */
            .public-document-content img:not([style*="margin"]) { 
              margin: 1rem auto;
              display: block;
            }
            
            .public-document-content img { 
              max-width: 100% !important; 
              height: auto !important; 
            }
            
            /* Preservar estilos personalizados das enhanced images */
            .public-document-content figure[data-type="enhanced-image"] {
              /* Preservar estilos inline do figure */
            }
            
            .public-document-content figure[data-type="enhanced-image"] img {
              /* Preservar estilos inline da imagem, apenas garantir responsividade */
              max-width: 100% !important;
            }
            
            /* Fallback para imagens sem alinhamento definido */
            .public-document-content figure[data-type="enhanced-image"]:not([data-align]),
            .public-document-content figure[data-type="enhanced-image"][data-align="center"] {
              text-align: center;
              margin-left: auto;
              margin-right: auto;
            }
            
            .public-document-content figure[data-type="enhanced-image"]:not([data-align]) img,
            .public-document-content figure[data-type="enhanced-image"][data-align="center"] img {
              margin-left: auto;
              margin-right: auto;
              display: block;
            }
            
            /* Estilos base para vídeos simples (sem enhanced-video) */
            .public-document-content video:not([style*="margin"]) { 
              margin: 1rem auto;
              display: block;
            }
            
            .public-document-content video { 
              max-width: 100% !important; 
              height: auto !important; 
            }
            
            /* Preservar estilos personalizados dos enhanced videos */
            .public-document-content figure[data-type="enhanced-video"] {
              /* Preservar estilos inline do figure */
            }
            
            .public-document-content figure[data-type="enhanced-video"] video {
              /* Preservar estilos inline do vídeo, apenas garantir responsividade */
              max-width: 100% !important;
            }
            
            /* Fallback para vídeos sem alinhamento definido */
            .public-document-content figure[data-type="enhanced-video"]:not([data-align]),
            .public-document-content figure[data-type="enhanced-video"][data-align="center"] {
              text-align: center;
              margin-left: auto;
              margin-right: auto;
            }
            
            .public-document-content figure[data-type="enhanced-video"]:not([data-align]) video,
            .public-document-content figure[data-type="enhanced-video"][data-align="center"] video {
              margin-left: auto;
              margin-right: auto;
              display: block;
            }
            
            .public-document-content blockquote {
              border-left: 4px solid #3182ce !important;
              margin: 1rem 0 !important;
              padding: 0.5rem 1rem !important;
              background: #f7fafc !important;
              border-radius: 0 8px 8px 0 !important;
            }
            
            .public-document-content code {
              background: #f7fafc !important;
              padding: 0.2rem 0.4rem !important;
              border-radius: 4px !important;
              font-family: 'Courier New', monospace !important;
            }
            
            .public-document-content pre {
              background: #2d3748 !important;
              color: #fff !important;
              padding: 1rem !important;
              border-radius: 8px !important;
              overflow-x: auto !important;
            }
            
            .public-document-content a { 
              color: #3182ce !important; 
              text-decoration: none !important; 
            }
            
            .public-document-content a:hover { 
              text-decoration: underline !important; 
            }
          `}</style>
          
          <div 
            className="public-document-content"
            dangerouslySetInnerHTML={{ 
              __html: document.content 
            }} 
          />
        </article>

        {/* Footer */}
        <footer className="mt-8 text-center text-gray-500 text-sm">
          <p>Documento público • Visualizado em {new Date().toLocaleDateString()}</p>
          <p className="mt-2">
            <a href="#" className="text-blue-600 hover:underline">
              Criado com FlowMaker
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
};

export default PublicDocumentViewerPage;
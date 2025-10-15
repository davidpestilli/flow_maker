// PublicDocumentViewerPage.tsx - Página pública para visualização de documentos HTML
import { useState, useEffect, useCallback, useRef } from 'react';
import { HtmlDocumentService, type HtmlDocumentDetailed } from '../services/htmlDocumentService';
import { ArrowLeft, Clock, FileText, Tag, Calendar, Eye, X, ZoomIn } from 'lucide-react';
import FooterShadowFlow from '../components/FooterShadowFlow';
import { createLowlight, all } from 'lowlight';

interface PublicDocumentViewerPageProps {
  documentId: string;
  onClose?: () => void;
}

const PublicDocumentViewerPage = ({ documentId, onClose }: PublicDocumentViewerPageProps) => {
  const [document, setDocument] = useState<HtmlDocumentDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estados para lightbox
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  const [expandedImageAlt, setExpandedImageAlt] = useState<string>('');
  
  // Ref para a função de click da imagem
  const handleImageClickRef = useRef<(src: string, alt: string) => void>();
  
  // Ref para evitar configuração múltipla do lightbox
  const lightboxConfiguredRef = useRef<boolean>(false);
  
  // Ref para evitar duplo carregamento
  const loadedRef = useRef<string | null>(null);

  // Funções do lightbox
  const handleImageClick = useCallback((src: string, alt: string = '') => {
    console.log('🖼️ Abrindo lightbox:', src);
    setExpandedImage(src);
    setExpandedImageAlt(alt);
    window.document.body.style.overflow = 'hidden'; // Prevenir scroll
  }, []);

  // Atualizar ref quando a função mudar
  useEffect(() => {
    handleImageClickRef.current = handleImageClick;
  }, [handleImageClick]);

  const handleCloseLightbox = useCallback(() => {
    console.log('🖼️ Fechando lightbox');
    setExpandedImage(null);
    setExpandedImageAlt('');
    window.document.body.style.overflow = 'unset'; // Restaurar scroll
  }, []);

  // Função para tornar links clicáveis no conteúdo público
  const handleContentClick = useCallback((event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    
    // Verificar se clicou em um link
    if (target.tagName === 'A' || target.closest('a')) {
      const linkElement = target.tagName === 'A' ? target as HTMLAnchorElement : target.closest('a') as HTMLAnchorElement;
      
      if (linkElement && linkElement.href) {
        event.preventDefault();
        
        // Abrir link em nova aba
        window.open(linkElement.href, '_blank', 'noopener,noreferrer');
      }
    }
  }, []);

  // Navegação por teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (expandedImage && e.key === 'Escape') {
        handleCloseLightbox();
      }
    };

    if (expandedImage) {
      window.document.addEventListener('keydown', handleKeyDown);
      return () => window.document.removeEventListener('keydown', handleKeyDown);
    }
  }, [expandedImage, handleCloseLightbox]);

  // Configurar lightbox usando event delegation - executa apenas uma vez
  useEffect(() => {
    // Evitar configuração múltipla
    if (lightboxConfiguredRef.current) {
      console.log('🖼️ Lightbox já configurado, ignorando...');
      return;
    }
    
    console.log('🖼️ Configurando event delegation para lightbox...');
    lightboxConfiguredRef.current = true;
    
    const handleContainerClick = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG') {
        // Verificar se a imagem está dentro do conteúdo do documento público
        const publicContent = target.closest('.public-document-content');
        if (publicContent) {
          e.preventDefault();
          const img = target as HTMLImageElement;
          console.log('🖼️ Imagem clicada via delegation:', img.src);
          if (handleImageClickRef.current) {
            handleImageClickRef.current(img.src, img.alt || '');
          }
        }
      }
    };

    const handleContainerMouseOver = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG') {
        const publicContent = target.closest('.public-document-content');
        if (publicContent) {
          const img = target as HTMLImageElement;
          img.style.cursor = 'pointer';
          img.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
          img.style.opacity = '0.9';
          img.style.transform = 'scale(1.02)';
        }
      }
    };

    const handleContainerMouseOut = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'IMG') {
        const publicContent = target.closest('.public-document-content');
        if (publicContent) {
          const img = target as HTMLImageElement;
          img.style.opacity = '1';
          img.style.transform = 'scale(1)';
        }
      }
    };

    // Adicionar event listeners no documento para capturar eventos de imagens
    window.document.addEventListener('click', handleContainerClick);
    window.document.addEventListener('mouseover', handleContainerMouseOver);
    window.document.addEventListener('mouseout', handleContainerMouseOut);
    
    return () => {
      console.log('🖼️ Removendo event listeners do lightbox...');
      lightboxConfiguredRef.current = false;
      window.document.removeEventListener('click', handleContainerClick);
      window.document.removeEventListener('mouseover', handleContainerMouseOver);
      window.document.removeEventListener('mouseout', handleContainerMouseOut);
    };
  }, []); // Executa apenas uma vez

  // Aplicar estilos às imagens após carregamento do documento
  useEffect(() => {
    if (document?.content) {
      console.log('🖼️ Aplicando estilos às imagens...');
      const timer = setTimeout(() => {
        const contentContainer = window.document.querySelector('.public-document-content');
        if (contentContainer) {
          const images = contentContainer.querySelectorAll('img');
          console.log(`🖼️ Encontradas ${images.length} imagens para estilizar`);
          images.forEach((img) => {
            img.style.cursor = 'pointer';
            img.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
          });
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [document?.content]);

  // Aplicar syntax highlighting aos code blocks
  useEffect(() => {
    if (document?.content) {
      console.log('🎨 useEffect de syntax highlighting executado');
      const timer = setTimeout(() => {
        const contentContainer = window.document.querySelector('.public-document-content');
        console.log('🎨 Container encontrado:', !!contentContainer);
        if (contentContainer) {
          const codeBlocks = contentContainer.querySelectorAll('pre code');
          console.log('🎨 Code blocks encontrados:', codeBlocks.length);
          const lowlight = createLowlight(all);

          codeBlocks.forEach((codeBlock, index) => {
            const code = codeBlock.textContent || '';
            console.log(`🎨 Code block ${index}:`, code.substring(0, 50) + '...');
            if (code.trim()) {
              try {
                // Detectar se é XML baseado em padrões comuns
                const isXML = /^<\?xml|xmlns[:=]|<[a-z]+:[a-z]+|<soap:|<xsd:|<xs:/i.test(code);

                let result;
                if (isXML) {
                  // Forçar highlighting de XML
                  console.log(`🎨 Code block ${index}: XML detectado por padrão, forçando highlight XML`);
                  result = lowlight.highlight('xml', code);
                  result.data = { language: 'xml' }; // Adicionar metadata
                } else {
                  // Detectar a linguagem automaticamente
                  result = lowlight.highlightAuto(code);
                }

                console.log(`🎨 Linguagem detectada para block ${index}:`, result.data?.language || 'desconhecida');

                // Na versão 3 do lowlight, a propriedade é 'children', não 'value'
                const nodes = result.children || [];
                console.log(`🎨 Nodes gerados:`, nodes.length);

                // Aplicar o HTML com as classes de highlighting
                const highlightedHtml = nodes
                  .map((node: any) => {
                    if (node.type === 'element') {
                      const classes = node.properties?.className?.join(' ') || '';
                      return `<span class="${classes}">${escapeHtml(nodeToText(node))}</span>`;
                    }
                    return escapeHtml(node.value || '');
                  })
                  .join('');

                console.log(`🎨 HTML gerado (primeiros 200 chars):`, highlightedHtml.substring(0, 200));
                codeBlock.innerHTML = highlightedHtml;
                console.log(`🎨 innerHTML aplicado ao block ${index}`);
              } catch (error) {
                console.error('❌ Erro ao aplicar syntax highlighting:', error);
              }
            }
          });
        }
      }, 150);

      return () => clearTimeout(timer);
    }
  }, [document?.content]);

  // Helper functions para processar os nodes do lowlight
  function nodeToText(node: any): string {
    if (node.type === 'text') {
      return node.value;
    }
    if (node.children) {
      return node.children.map(nodeToText).join('');
    }
    return '';
  }

  function escapeHtml(text: string): string {
    const div = window.document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  useEffect(() => {
    // Evitar duplo carregamento do mesmo documento
    if (loadedRef.current === documentId) {
      console.log('🔄 Documento já carregado, ignorando:', documentId);
      return;
    }

    console.log('🔄 useEffect de carregamento executado, documentId:', documentId);
    const loadPublicDocument = async () => {
      if (!documentId) {
        setError('ID do documento não fornecido');
        setLoading(false);
        return;
      }

      console.log('📄 Iniciando carregamento do documento:', documentId);
      loadedRef.current = documentId;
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
            
            /* Code inline (fora de pre) */
            .public-document-content :not(pre) > code {
              background: #f7fafc !important;
              padding: 0.2rem 0.4rem !important;
              border-radius: 4px !important;
              font-family: 'Courier New', monospace !important;
              color: #e53e3e !important;
            }

            /* Code blocks - NÃO sobrescrever estilos do syntax highlighting */
            .public-document-content pre {
              margin: 1.5rem 0 !important;
              border-radius: 8px !important;
              background-color: #1e1e1e !important;
              padding: 1.5rem !important;
              color: #d4d4d4 !important;
              font-family: 'Courier New', monospace !important;
              font-size: 14px !important;
              line-height: 1.6 !important;
              white-space: pre-wrap !important;
              word-wrap: break-word !important;
              overflow-wrap: break-word !important;
            }

            /* Code dentro de pre - permitir que o syntax highlighting funcione */
            .public-document-content pre code {
              background: transparent !important;
              padding: 0 !important;
              border-radius: 0 !important;
              color: inherit !important;
            }

            /* Syntax highlighting colors - VS Code Dark+ theme */
            .public-document-content .hljs-comment,
            .public-document-content .hljs-quote {
              color: #6a9955 !important;
              font-style: italic !important;
            }

            .public-document-content .hljs-keyword,
            .public-document-content .hljs-selector-tag,
            .public-document-content .hljs-literal,
            .public-document-content .hljs-type {
              color: #569cd6 !important;
            }

            .public-document-content .hljs-string,
            .public-document-content .hljs-doctag {
              color: #ce9178 !important;
            }

            .public-document-content .hljs-title,
            .public-document-content .hljs-section,
            .public-document-content .hljs-selector-id {
              color: #dcdcaa !important;
              font-weight: bold !important;
            }

            .public-document-content .hljs-subst {
              color: #d4d4d4 !important;
            }

            .public-document-content .hljs-tag,
            .public-document-content .hljs-name,
            .public-document-content .hljs-attr {
              color: #9cdcfe !important;
            }

            .public-document-content .hljs-attribute,
            .public-document-content .hljs-variable,
            .public-document-content .hljs-template-variable,
            .public-document-content .hljs-class .hljs-title {
              color: #4ec9b0 !important;
            }

            .public-document-content .hljs-regexp,
            .public-document-content .hljs-link {
              color: #d16969 !important;
            }

            .public-document-content .hljs-symbol,
            .public-document-content .hljs-bullet,
            .public-document-content .hljs-built_in,
            .public-document-content .hljs-builtin-name {
              color: #4fc1ff !important;
            }

            .public-document-content .hljs-number {
              color: #b5cea8 !important;
            }

            .public-document-content .hljs-meta {
              color: #808080 !important;
            }

            .public-document-content .hljs-deletion {
              color: #f44747 !important;
            }

            .public-document-content .hljs-addition {
              color: #89d185 !important;
            }

            .public-document-content .hljs-emphasis {
              font-style: italic !important;
            }

            .public-document-content .hljs-strong {
              font-weight: bold !important;
            }

            .public-document-content .hljs-function,
            .public-document-content .hljs-params {
              color: #dcdcaa !important;
            }

            .public-document-content .hljs-class {
              color: #4ec9b0 !important;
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
            onClick={handleContentClick}
          />
        </article>

        {/* Info do documento */}
        <div className="mt-8 text-center text-gray-500 text-sm border-t border-gray-200 pt-4">
          <p>Documento público • Visualizado em {new Date().toLocaleDateString()}</p>
        </div>
      </main>

      {/* Footer ShadowFlow */}
      <FooterShadowFlow 
        projectName="FlowMaker" 
        techStack={["React", "TypeScript", "Supabase", "TipTap", "ReactFlow"]}
        showTechStack={true}
      />

      {/* Lightbox para expansão de imagens */}
      {expandedImage && (
        <div 
          className="fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center p-4"
          onClick={handleCloseLightbox}
        >
          <div className="relative max-w-full max-h-full flex items-center justify-center">
            {/* Botão fechar */}
            <button
              onClick={handleCloseLightbox}
              className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75 transition-all duration-200"
              title="Fechar (ESC)"
            >
              <X size={24} />
            </button>
            
            {/* Imagem expandida */}
            <img
              src={expandedImage}
              alt={expandedImageAlt}
              className="max-w-full max-h-full object-contain cursor-zoom-out"
              onClick={(e) => {
                e.stopPropagation();
                handleCloseLightbox();
              }}
              style={{
                maxWidth: '95vw',
                maxHeight: '95vh',
                objectFit: 'contain'
              }}
            />
            
            {/* Indicador de zoom */}
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-2 rounded-lg text-sm">
              <ZoomIn size={16} className="inline-block mr-2" />
              Clique para fechar
            </div>
            
            {/* Alt text (se existir) */}
            {expandedImageAlt && (
              <div className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white px-3 py-2 rounded-lg text-sm max-w-md">
                {expandedImageAlt}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicDocumentViewerPage;
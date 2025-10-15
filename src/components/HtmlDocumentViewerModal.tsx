// HtmlDocumentViewerModal.tsx - Modal para visualização interativa de documentos HTML
import { useEffect, useState, useCallback, useRef } from 'react';
import { X, Download, Eye, Clock, FileText, Tag, ZoomIn, FileOutput, FileType } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Document, Packer, Paragraph, TextRun, ImageRun, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import type { PublishedDocument } from '../types/publishedDocument';
import { createLowlight, all } from 'lowlight';

interface HtmlDocumentViewerModalProps {
  viewingDocument: PublishedDocument | null;
  onClose: () => void;
}

const HtmlDocumentViewerModal = ({ viewingDocument, onClose }: HtmlDocumentViewerModalProps) => {

  const [isDownloading, setIsDownloading] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isGeneratingWord, setIsGeneratingWord] = useState(false);
  
  // Estados para lightbox
  const [expandedImage, setExpandedImage] = useState<string | null>(null);
  const [expandedImageAlt, setExpandedImageAlt] = useState<string>('');
  
  // Ref para a função de click da imagem
  const handleImageClickRef = useRef<(src: string, alt: string) => void>();

  // Funções do lightbox
  const handleImageClick = useCallback((src: string, alt: string = '') => {
    setExpandedImage(src);
    setExpandedImageAlt(alt);
    window.document.body.style.overflow = 'hidden'; // Prevenir scroll
  }, []);

  // Atualizar ref quando a função mudar
  useEffect(() => {
    handleImageClickRef.current = handleImageClick;
  }, [handleImageClick]);

  const handleCloseLightbox = useCallback(() => {
    setExpandedImage(null);
    setExpandedImageAlt('');
    window.document.body.style.overflow = 'unset'; // Restaurar scroll
  }, []);

  // Função para tornar links clicáveis no modal
  const handleModalLinkClick = useCallback((event: Event) => {
    const target = event.target as HTMLElement;
    
    // Verificar se clicou em um link
    if (target.tagName === 'A' || target.closest('a')) {
      const linkElement = target.tagName === 'A' ? target as HTMLAnchorElement : target.closest('a') as HTMLAnchorElement;
      
      if (linkElement && linkElement.href) {
        // Verificar se o link está dentro do modal
        const modalContent = linkElement.closest('.html-document-viewer');
        if (modalContent) {
          event.preventDefault();
          event.stopPropagation();
          
          // Abrir link em nova aba
          window.open(linkElement.href, '_blank', 'noopener,noreferrer');
        }
      }
    }
  }, []);

  // Navegação por teclado para lightbox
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

  // Configurar lightbox para o conteúdo do modal usando event delegation
  useEffect(() => {
    if (viewingDocument?.content) {
      
      const timer = setTimeout(() => {
        const modalContent = window.document.querySelector('.html-document-viewer');
        if (modalContent) {
          const images = modalContent.querySelectorAll('img');
          
          // Aplicar estilos às imagens
          images.forEach((img) => {
            img.style.cursor = 'pointer';
            img.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
          });

          // Event delegation no modal content (scoped to modal only)
          const handleModalClick = (e: Event) => {
            const target = e.target as HTMLElement;
            
            // Handle image clicks
            if (target.tagName === 'IMG') {
              // Verificar se a imagem está dentro do conteúdo do modal
              const modalContent = target.closest('.html-document-viewer');
              if (modalContent) {
                e.preventDefault();
                e.stopPropagation(); // Evitar conflito com outros listeners
                const img = target as HTMLImageElement;
                if (handleImageClickRef.current) {
                  handleImageClickRef.current(img.src, img.alt || '');
                }
              }
            }
            
            // Handle link clicks - usar a função já criada
            handleModalLinkClick(e);
          };

          const handleModalMouseOver = (e: Event) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'IMG') {
              const modalContent = target.closest('.html-document-viewer');
              if (modalContent) {
                const img = target as HTMLImageElement;
                img.style.cursor = 'pointer';
                img.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
                img.style.opacity = '0.9';
                img.style.transform = 'scale(1.02)';
              }
            }
          };

          const handleModalMouseOut = (e: Event) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'IMG') {
              const modalContent = target.closest('.html-document-viewer');
              if (modalContent) {
                const img = target as HTMLImageElement;
                img.style.opacity = '1';
                img.style.transform = 'scale(1)';
              }
            }
          };

          // Adicionar event listeners no conteúdo do modal
          modalContent.addEventListener('click', handleModalClick);
          modalContent.addEventListener('mouseover', handleModalMouseOver);
          modalContent.addEventListener('mouseout', handleModalMouseOut);

          // Cleanup function
          return () => {
            modalContent.removeEventListener('click', handleModalClick);
            modalContent.removeEventListener('mouseover', handleModalMouseOver);
            modalContent.removeEventListener('mouseout', handleModalMouseOut);
          };
        }
      }, 200); // Delay menor pois não precisa aguardar iframe
      
      return () => {
        clearTimeout(timer);
      };
    }
  }, [viewingDocument?.content]);

  // Aplicar syntax highlighting aos code blocks
  useEffect(() => {
    if (viewingDocument?.content) {
      console.log('🎨 [MODAL] useEffect de syntax highlighting executado');
      const timer = setTimeout(() => {
        const modalContent = window.document.querySelector('.html-document-viewer');
        console.log('🎨 [MODAL] Container encontrado:', !!modalContent);
        if (modalContent) {
          const codeBlocks = modalContent.querySelectorAll('pre code');
          console.log('🎨 [MODAL] Code blocks encontrados:', codeBlocks.length);
          const lowlight = createLowlight(all);

          codeBlocks.forEach((codeBlock, index) => {
            const code = codeBlock.textContent || '';
            console.log(`🎨 [MODAL] Code block ${index}:`, code.substring(0, 50) + '...');
            if (code.trim()) {
              try {
                // Detectar se é XML baseado em padrões comuns
                const isXML = /^<\?xml|xmlns[:=]|<[a-z]+:[a-z]+|<soap:|<xsd:|<xs:/i.test(code);

                let result;
                if (isXML) {
                  // Forçar highlighting de XML
                  console.log(`🎨 [MODAL] Code block ${index}: XML detectado por padrão, forçando highlight XML`);
                  result = lowlight.highlight('xml', code);
                  result.data = { language: 'xml' }; // Adicionar metadata
                } else {
                  // Detectar a linguagem automaticamente
                  result = lowlight.highlightAuto(code);
                }

                console.log(`🎨 [MODAL] Linguagem detectada para block ${index}:`, result.data?.language || 'desconhecida');

                // Na versão 3 do lowlight, a propriedade é 'children', não 'value'
                const nodes = result.children || [];
                console.log(`🎨 [MODAL] Nodes gerados:`, nodes.length);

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

                console.log(`🎨 [MODAL] HTML gerado (primeiros 200 chars):`, highlightedHtml.substring(0, 200));
                codeBlock.innerHTML = highlightedHtml;
                console.log(`🎨 [MODAL] innerHTML aplicado ao block ${index}`);
              } catch (error) {
                console.error('❌ [MODAL] Erro ao aplicar syntax highlighting:', error);
              }
            }
          });
        }
      }, 250);

      return () => clearTimeout(timer);
    }
  }, [viewingDocument?.content]);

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

  // Helper function to convert image URL to base64
  const getImageAsBase64 = async (imageUrl: string): Promise<string | null> => {
    try {
      // If it's already a data URL, return as is
      if (imageUrl.startsWith('data:')) {
        return imageUrl;
      }

      const response = await fetch(imageUrl);
      const blob = await response.blob();

      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error('Error converting image to base64:', error);
      return null;
    }
  };

  // Handler para download Word
  const handleDownloadWord = async () => {
    if (!viewingDocument) return;

    setIsGeneratingWord(true);

    try {
      // Parse HTML content
      const parser = new DOMParser();
      const doc = parser.parseFromString(viewingDocument.content, 'text/html');

      const children: any[] = [];

      // Add title
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: viewingDocument.title,
              bold: true,
              size: 32,
            }),
          ],
          heading: HeadingLevel.TITLE,
        })
      );

      // Add empty line after title
      children.push(new Paragraph({ text: "" }));

      // Process HTML content
      const processNode = async (node: Node): Promise<any[]> => {
        const paragraphs: any[] = [];

        if (node.nodeType === Node.TEXT_NODE) {
          let text = node.textContent || '';
          // Normalize whitespace but preserve structure
          text = text.replace(/\s+/g, ' ').trim();
          if (text) {
            return [
              new Paragraph({
                children: [new TextRun({ text })],
              })
            ];
          }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as Element;

          switch (element.tagName.toLowerCase()) {
            case 'h1':
              const h1Text = element.textContent?.trim();
              if (h1Text) {
                paragraphs.push(
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: h1Text,
                        bold: true,
                        size: 28,
                      }),
                    ],
                    heading: HeadingLevel.HEADING_1,
                  })
                );
              }
              break;

            case 'h2':
              const h2Text = element.textContent?.trim();
              if (h2Text) {
                paragraphs.push(
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: h2Text,
                        bold: true,
                        size: 24,
                      }),
                    ],
                    heading: HeadingLevel.HEADING_2,
                  })
                );
              }
              break;

            case 'h3':
              const h3Text = element.textContent?.trim();
              if (h3Text) {
                paragraphs.push(
                  new Paragraph({
                    children: [
                      new TextRun({
                        text: h3Text,
                        bold: true,
                        size: 20,
                      }),
                    ],
                    heading: HeadingLevel.HEADING_3,
                  })
                );
              }
              break;

            case 'p':
              const children: TextRun[] = [];

              // Get the inner HTML and process it more carefully
              const innerHTML = element.innerHTML;

              // Simple approach: get all text content and preserve spaces between words
              const textContent = element.textContent || '';
              const normalizedText = textContent.replace(/\s+/g, ' ').trim();

              if (normalizedText) {
                // Check for formatting elements within the paragraph
                const hasFormatting = element.querySelector('strong, b, em, i, span');

                if (!hasFormatting) {
                  // Simple text paragraph
                  children.push(new TextRun({ text: normalizedText }));
                } else {
                  // Complex paragraph with formatting - process node by node
                  for (const child of element.childNodes) {
                    if (child.nodeType === Node.TEXT_NODE) {
                      let text = child.textContent || '';
                      if (text.trim()) {
                        // Normalize spaces but keep one space
                        text = text.replace(/\s+/g, ' ');
                        children.push(new TextRun({ text }));
                      }
                    } else if (child.nodeType === Node.ELEMENT_NODE) {
                      const childElement = child as Element;
                      let text = childElement.textContent || '';

                      if (text.trim()) {
                        text = text.replace(/\s+/g, ' ');

                        const runOptions: any = { text };

                        if (childElement.tagName.toLowerCase() === 'strong' || childElement.tagName.toLowerCase() === 'b') {
                          runOptions.bold = true;
                        }
                        if (childElement.tagName.toLowerCase() === 'em' || childElement.tagName.toLowerCase() === 'i') {
                          runOptions.italics = true;
                        }

                        children.push(new TextRun(runOptions));
                      }
                    }
                  }
                }

                if (children.length > 0) {
                  paragraphs.push(new Paragraph({ children }));
                }
              }
              break;

            case 'img':
              const imgSrc = element.getAttribute('src');
              if (imgSrc) {
                try {
                  const base64Image = await getImageAsBase64(imgSrc);
                  if (base64Image) {
                    // Extract the actual base64 data and format
                    const base64Data = base64Image.split(',')[1];
                    const format = base64Image.split(';')[0].split('/')[1];

                    paragraphs.push(
                      new Paragraph({
                        children: [
                          new ImageRun({
                            data: base64Data,
                            transformation: {
                              width: 400,
                              height: 300,
                            },
                            type: format === 'jpeg' ? 'jpg' : format,
                          }),
                        ],
                        alignment: 'center',
                      })
                    );
                  }
                } catch (error) {
                  console.error('Error processing image:', error);
                  // Add a placeholder text for failed images
                  paragraphs.push(
                    new Paragraph({
                      children: [
                        new TextRun({
                          text: `[Imagem: ${element.getAttribute('alt') || 'Imagem não disponível'}]`,
                          italics: true,
                        }),
                      ],
                    })
                  );
                }
              }
              break;

            case 'figure':
              // Process figure elements (which might contain images)
              const figureImg = element.querySelector('img');
              if (figureImg) {
                const imgSrc = figureImg.getAttribute('src');
                if (imgSrc) {
                  try {
                    const base64Image = await getImageAsBase64(imgSrc);
                    if (base64Image) {
                      const base64Data = base64Image.split(',')[1];
                      const format = base64Image.split(';')[0].split('/')[1];

                      paragraphs.push(
                        new Paragraph({
                          children: [
                            new ImageRun({
                              data: base64Data,
                              transformation: {
                                width: 400,
                                height: 300,
                              },
                              type: format === 'jpeg' ? 'jpg' : format,
                            }),
                          ],
                          alignment: 'center',
                        })
                      );
                    }
                  } catch (error) {
                    console.error('Error processing figure image:', error);
                  }
                }
              }
              break;

            case 'br':
              paragraphs.push(new Paragraph({ text: "" }));
              break;

            default:
              // For other elements, process children recursively
              for (const child of element.childNodes) {
                const childParagraphs = await processNode(child);
                paragraphs.push(...childParagraphs);
              }
              break;
          }
        }

        return paragraphs;
      };

      // Process all body content
      for (const node of doc.body.childNodes) {
        const nodeParagraphs = await processNode(node);
        children.push(...nodeParagraphs);
      }

      // Create Word document
      const wordDoc = new Document({
        sections: [
          {
            properties: {},
            children: children,
          },
        ],
      });

      // Generate and download (using blob instead of buffer for browser compatibility)
      const blob = await Packer.toBlob(wordDoc);

      const fileName = `${viewingDocument.title.replace(/[^a-zA-Z0-9]/g, '_')}.docx`;
      saveAs(blob, fileName);

    } catch (error) {
      console.error('Erro ao gerar documento Word:', error);
      alert('Erro ao gerar documento Word. Tente novamente.');
    } finally {
      setIsGeneratingWord(false);
    }
  };

  // Handler para download HTML
  const handleDownloadHtml = async () => {
    if (!viewingDocument) return;
    
    setIsDownloading(true);
    
    try {
      // Criar HTML completo com estilos
      const fullHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${viewingDocument.title}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 2rem;
            background: #fff;
            color: #333;
        }
        h1, h2, h3, h4, h5, h6 {
            color: #2d3748;
            margin-top: 1.5em;
            margin-bottom: 0.5em;
        }
        h1 { border-bottom: 3px solid #3182ce; padding-bottom: 0.5rem; }
        h2 { border-bottom: 2px solid #63b3ed; padding-bottom: 0.3rem; }
        h3 { border-bottom: 1px solid #bee3f8; padding-bottom: 0.2rem; }
        p { margin-bottom: 1rem; }
        img:not([style*="margin"]) { margin: 1rem auto; display: block; }
        img { max-width: 100%; height: auto; }
        figure[data-type="enhanced-image"] { }
        figure[data-type="enhanced-image"] img { max-width: 100%; }
        figure[data-type="enhanced-image"]:not([data-align]), figure[data-type="enhanced-image"][data-align="center"] { text-align: center; margin: 1rem auto; }
        figure[data-type="enhanced-image"]:not([data-align]) img, figure[data-type="enhanced-image"][data-align="center"] img { margin: 0 auto; display: block; }
        video:not([style*="margin"]) { margin: 1rem auto; display: block; }
        video { max-width: 100%; height: auto; }
        figure[data-type="enhanced-video"] { }
        figure[data-type="enhanced-video"] video { max-width: 100%; }
        figure[data-type="enhanced-video"]:not([data-align]), figure[data-type="enhanced-video"][data-align="center"] { text-align: center; margin: 1rem auto; }
        figure[data-type="enhanced-video"]:not([data-align]) video, figure[data-type="enhanced-video"][data-align="center"] video { margin: 0 auto; display: block; }
        blockquote {
            border-left: 4px solid #3182ce;
            margin: 1rem 0;
            padding: 0.5rem 1rem;
            background: #f7fafc;
            border-radius: 0 8px 8px 0;
        }
        /* Code inline (fora de pre) */
        :not(pre) > code {
            background: #f7fafc;
            padding: 0.2rem 0.4rem;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            color: #e53e3e;
        }
        /* Code blocks - NÃO sobrescrever estilos do syntax highlighting */
        pre {
            margin: 1.5rem 0;
            border-radius: 8px;
            background-color: #1e1e1e;
            padding: 1.5rem;
            color: #d4d4d4;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            line-height: 1.6;
            white-space: pre-wrap;
            word-wrap: break-word;
            overflow-wrap: break-word;
        }
        /* Code dentro de pre - permitir que o syntax highlighting funcione */
        pre code {
            background: transparent;
            padding: 0;
            border-radius: 0;
            color: inherit;
        }
        /* Syntax highlighting colors - VS Code Dark+ theme */
        .hljs-comment, .hljs-quote { color: #6a9955; font-style: italic; }
        .hljs-keyword, .hljs-selector-tag, .hljs-literal, .hljs-type { color: #569cd6; }
        .hljs-string, .hljs-doctag { color: #ce9178; }
        .hljs-title, .hljs-section, .hljs-selector-id { color: #dcdcaa; font-weight: bold; }
        .hljs-subst { color: #d4d4d4; }
        .hljs-tag, .hljs-name, .hljs-attr { color: #9cdcfe; }
        .hljs-attribute, .hljs-variable, .hljs-template-variable, .hljs-class .hljs-title { color: #4ec9b0; }
        .hljs-regexp, .hljs-link { color: #d16969; }
        .hljs-symbol, .hljs-bullet, .hljs-built_in, .hljs-builtin-name { color: #4fc1ff; }
        .hljs-number { color: #b5cea8; }
        .hljs-meta { color: #808080; }
        .hljs-deletion { color: #f44747; }
        .hljs-addition { color: #89d185; }
        .hljs-emphasis { font-style: italic; }
        .hljs-strong { font-weight: bold; }
        .hljs-function, .hljs-params { color: #dcdcaa; }
        .hljs-class { color: #4ec9b0; }
        a { color: #3182ce; text-decoration: none; }
        a:hover { text-decoration: underline; }
        .document-meta {
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 1rem;
            margin-bottom: 2rem;
            color: #718096;
            font-size: 0.9rem;
        }
        .tags {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
            margin-top: 0.5rem;
        }
        .tag {
            background: #3182ce;
            color: white;
            padding: 0.2rem 0.6rem;
            border-radius: 12px;
            font-size: 0.8rem;
        }
    </style>
</head>
<body>
    <div class="document-meta">
        <h1>${viewingDocument.title}</h1>
        ${viewingDocument.description ? `<p><strong>Descrição:</strong> ${viewingDocument.description}</p>` : ''}
        <p><strong>Publicado em:</strong> ${viewingDocument.published_at ? new Date(viewingDocument.published_at).toLocaleDateString() : 'N/A'}</p>
        <p><strong>Tempo de leitura:</strong> ${viewingDocument.reading_time_minutes || 1} minuto${(viewingDocument.reading_time_minutes || 1) > 1 ? 's' : ''}</p>
        <p><strong>Palavras:</strong> ${viewingDocument.word_count || 0}</p>
        ${viewingDocument.tags && viewingDocument.tags.length > 0 ? `
        <div class="tags">
            ${viewingDocument.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>
        ` : ''}
    </div>
    
    <div class="document-content">
        ${viewingDocument.content}
    </div>
    
    <script>
        // Adicionar controles aos vídeos se existirem
        document.addEventListener('DOMContentLoaded', function() {
            const videos = document.querySelectorAll('video');
            videos.forEach(video => {
                video.controls = true;
                video.style.borderRadius = '8px';
            });
        });
    </script>
</body>
</html>
      `.trim();
      
      // Criar blob e download
      const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${viewingDocument.title.replace(/[^a-zA-Z0-9]/g, '_')}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      alert(`Erro ao baixar documento HTML:\n\n${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setIsDownloading(false);
    }
  };

  // Handler para gerar PDF
  const handleGeneratePdf = async () => {
    if (!viewingDocument) return;

    setIsGeneratingPdf(true);

    try {
      // Selecionar o elemento que contém o conteúdo do documento
      const contentElement = document.querySelector('.html-document-viewer');
      if (!contentElement) {
        throw new Error('Elemento de conteúdo não encontrado');
      }

      // Criar canvas do conteúdo com configurações otimizadas
      const canvas = await html2canvas(contentElement as HTMLElement, {
        scale: 1, // Reduzir escala para diminuir tamanho
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        width: contentElement.scrollWidth,
        height: contentElement.scrollHeight,
        removeContainer: true,
        imageTimeout: 15000,
        logging: false
      });

      // Configurar o PDF com compressão
      const imgData = canvas.toDataURL('image/jpeg', 0.8); // JPEG com 80% de qualidade para menor tamanho
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true // Ativar compressão do PDF
      });

      // Dimensões da página A4 em mm
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 15;
      const contentWidth = pageWidth - (margin * 2);
      const contentHeight = pageHeight - (margin * 2);

      // Calcular dimensões da imagem mantendo proporções legíveis
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // Definir largura fixa para manter legibilidade (usar toda a largura disponível)
      const pdfWidth = contentWidth;
      // Calcular altura proporcional
      const pdfHeight = (imgHeight / imgWidth) * pdfWidth;

      // Converter para pixels: 1mm = 3.779528 pixels aproximadamente
      const mmToPx = 3.779528;

      // Se o conteúdo cabe em uma página
      if (pdfHeight <= contentHeight) {
        pdf.addImage(imgData, 'JPEG', margin, margin, pdfWidth, pdfHeight, undefined, 'MEDIUM');
      } else {
        // Dividir o conteúdo em múltiplas páginas
        const pagesNeeded = Math.ceil(pdfHeight / contentHeight);

        for (let pageIndex = 0; pageIndex < pagesNeeded; pageIndex++) {
          if (pageIndex > 0) {
            pdf.addPage();
          }

          // Calcular a porção da imagem para esta página
          const startY = pageIndex * contentHeight;
          const endY = Math.min(startY + contentHeight, pdfHeight);
          const pageContentHeight = endY - startY;

          // Calcular as coordenadas da imagem original
          const srcStartY = (startY / pdfHeight) * imgHeight;
          const srcHeight = (pageContentHeight / pdfHeight) * imgHeight;

          // Criar um canvas temporário com apenas a porção necessária
          const tempCanvas = document.createElement('canvas');
          const tempCtx = tempCanvas.getContext('2d');

          if (tempCtx) {
            tempCanvas.width = imgWidth;
            tempCanvas.height = srcHeight;

            // Desenhar apenas a porção necessária da imagem original
            tempCtx.drawImage(
              canvas,
              0, srcStartY, imgWidth, srcHeight,  // Fonte (porção da imagem original)
              0, 0, imgWidth, srcHeight           // Destino (canvas temporário)
            );

            // Converter para dados de imagem
            const tempImgData = tempCanvas.toDataURL('image/jpeg', 0.8);

            // Adicionar ao PDF
            pdf.addImage(tempImgData, 'JPEG', margin, margin, pdfWidth, pageContentHeight, undefined, 'MEDIUM');
          }
        }
      }

      // Salvar o PDF
      const fileName = `${viewingDocument.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      pdf.save(fileName);

    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert(`Erro ao gerar PDF:\n\n${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Fechar com ESC
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && viewingDocument) {
        onClose();
      }
    };

    if (viewingDocument) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [viewingDocument, onClose]);

  if (!viewingDocument) {
    return null;
  }


  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-6xl max-h-[90vh] w-full flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-full">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {viewingDocument.title}
              </h2>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <span className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{viewingDocument.reading_time_minutes || 1} min de leitura</span>
                </span>
                <span className="flex items-center space-x-1">
                  <FileText className="w-4 h-4" />
                  <span>{viewingDocument.word_count || 0} palavras</span>
                </span>
                {viewingDocument.tags && viewingDocument.tags.length > 0 && (
                  <span className="flex items-center space-x-1">
                    <Tag className="w-4 h-4" />
                    <span>{viewingDocument.tags.length} tag{viewingDocument.tags.length > 1 ? 's' : ''}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={handleGeneratePdf}
              disabled={isGeneratingPdf}
              className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FileOutput className="w-4 h-4" />
              <span>{isGeneratingPdf ? 'Gerando PDF...' : 'Baixar PDF'}</span>
            </button>

            <button
              onClick={handleDownloadWord}
              disabled={isGeneratingWord}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <FileType className="w-4 h-4" />
              <span>{isGeneratingWord ? 'Gerando Word...' : 'Baixar Word'}</span>
            </button>

            <button
              onClick={handleDownloadHtml}
              disabled={isDownloading}
              className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{isDownloading ? 'Baixando...' : 'Baixar HTML'}</span>
            </button>

            <button
              onClick={onClose}
              className="flex items-center justify-center w-10 h-10 bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tags (se existirem) */}
        {viewingDocument.tags && viewingDocument.tags.length > 0 && (
          <div className="px-4 py-2 border-b border-gray-100">
            <div className="flex flex-wrap gap-2">
              {viewingDocument.tags.map((tag, index) => (
                <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Descrição (se existir) */}
        {viewingDocument.description && (
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <p className="text-gray-700 text-sm italic">
              {viewingDocument.description}
            </p>
          </div>
        )}
        
        {/* Conteúdo do documento */}
        <div className="flex-1 overflow-y-auto p-6">
          <style>{`
            .html-document-viewer {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.7;
              color: #374151;
            }
            
            .html-document-viewer h1 { 
              font-size: 2.25rem !important; 
              font-weight: bold !important; 
              line-height: 2.5rem !important; 
              margin: 2rem 0 1rem 0 !important; 
              color: #1f2937 !important; 
              display: block !important;
              border-bottom: 3px solid #3b82f6 !important;
              padding-bottom: 0.5rem !important;
            }
            
            .html-document-viewer h2 { 
              font-size: 1.875rem !important; 
              font-weight: 600 !important; 
              line-height: 2.25rem !important; 
              margin: 1.5rem 0 0.75rem 0 !important; 
              color: #374151 !important; 
              display: block !important;
              border-bottom: 2px solid #10b981 !important;
              padding-bottom: 0.3rem !important;
            }
            
            .html-document-viewer h3 { 
              font-size: 1.5rem !important; 
              font-weight: 600 !important; 
              line-height: 2rem !important; 
              margin: 1.25rem 0 0.5rem 0 !important; 
              color: #4b5563 !important; 
              display: block !important;
              border-bottom: 1px solid #f59e0b !important;
              padding-bottom: 0.2rem !important;
            }
            
            .html-document-viewer p { 
              margin-bottom: 1rem !important; 
              line-height: 1.75 !important; 
              font-size: 1rem !important;
              color: #374151 !important;
            }
            
            .html-document-viewer > :first-child { 
              margin-top: 0 !important; 
            }
            
            .html-document-viewer img:not([style*="margin"]) { 
              margin: 1rem auto;
              display: block;
            }
            
            .html-document-viewer img { 
              max-width: 100% !important; 
              height: auto !important; 
            }
            
            .html-document-viewer figure[data-type="enhanced-image"] {
              /* Preservar estilos inline do figure */
            }
            
            .html-document-viewer figure[data-type="enhanced-image"] img {
              /* Preservar estilos inline da imagem, apenas garantir responsividade */
              max-width: 100% !important;
            }
            
            .html-document-viewer figure[data-type="enhanced-image"]:not([data-align]),
            .html-document-viewer figure[data-type="enhanced-image"][data-align="center"] {
              text-align: center;
              margin-left: auto;
              margin-right: auto;
            }
            
            .html-document-viewer figure[data-type="enhanced-image"]:not([data-align]) img,
            .html-document-viewer figure[data-type="enhanced-image"][data-align="center"] img {
              margin-left: auto;
              margin-right: auto;
              display: block;
            }
            
            .html-document-viewer video:not([style*="margin"]) { 
              margin: 1rem auto;
              display: block;
            }
            
            .html-document-viewer video { 
              max-width: 100% !important; 
              height: auto !important; 
            }
            
            .html-document-viewer figure[data-type="enhanced-video"] {
              /* Preservar estilos inline do figure */
            }
            
            .html-document-viewer figure[data-type="enhanced-video"] video {
              /* Preservar estilos inline do vídeo, apenas garantir responsividade */
              max-width: 100% !important;
            }
            
            .html-document-viewer figure[data-type="enhanced-video"]:not([data-align]),
            .html-document-viewer figure[data-type="enhanced-video"][data-align="center"] {
              text-align: center;
              margin-left: auto;
              margin-right: auto;
            }
            
            .html-document-viewer figure[data-type="enhanced-video"]:not([data-align]) video,
            .html-document-viewer figure[data-type="enhanced-video"][data-align="center"] video {
              margin-left: auto;
              margin-right: auto;
              display: block;
            }
            
            .html-document-viewer blockquote {
              border-left: 4px solid #3182ce !important;
              margin: 1rem 0 !important;
              padding: 0.5rem 1rem !important;
              background: #f7fafc !important;
              border-radius: 0 8px 8px 0 !important;
            }
            
            /* Code inline (fora de pre) */
            .html-document-viewer :not(pre) > code {
              background: #f7fafc !important;
              padding: 0.2rem 0.4rem !important;
              border-radius: 4px !important;
              font-family: 'Courier New', monospace !important;
              color: #e53e3e !important;
            }

            /* Code blocks - NÃO sobrescrever estilos do syntax highlighting */
            .html-document-viewer pre {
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
            .html-document-viewer pre code {
              background: transparent !important;
              padding: 0 !important;
              border-radius: 0 !important;
              color: inherit !important;
            }

            /* Syntax highlighting colors - VS Code Dark+ theme */
            .html-document-viewer .hljs-comment,
            .html-document-viewer .hljs-quote {
              color: #6a9955 !important;
              font-style: italic !important;
            }

            .html-document-viewer .hljs-keyword,
            .html-document-viewer .hljs-selector-tag,
            .html-document-viewer .hljs-literal,
            .html-document-viewer .hljs-type {
              color: #569cd6 !important;
            }

            .html-document-viewer .hljs-string,
            .html-document-viewer .hljs-doctag {
              color: #ce9178 !important;
            }

            .html-document-viewer .hljs-title,
            .html-document-viewer .hljs-section,
            .html-document-viewer .hljs-selector-id {
              color: #dcdcaa !important;
              font-weight: bold !important;
            }

            .html-document-viewer .hljs-subst {
              color: #d4d4d4 !important;
            }

            .html-document-viewer .hljs-tag,
            .html-document-viewer .hljs-name,
            .html-document-viewer .hljs-attr {
              color: #9cdcfe !important;
            }

            .html-document-viewer .hljs-attribute,
            .html-document-viewer .hljs-variable,
            .html-document-viewer .hljs-template-variable,
            .html-document-viewer .hljs-class .hljs-title {
              color: #4ec9b0 !important;
            }

            .html-document-viewer .hljs-regexp,
            .html-document-viewer .hljs-link {
              color: #d16969 !important;
            }

            .html-document-viewer .hljs-symbol,
            .html-document-viewer .hljs-bullet,
            .html-document-viewer .hljs-built_in,
            .html-document-viewer .hljs-builtin-name {
              color: #4fc1ff !important;
            }

            .html-document-viewer .hljs-number {
              color: #b5cea8 !important;
            }

            .html-document-viewer .hljs-meta {
              color: #808080 !important;
            }

            .html-document-viewer .hljs-deletion {
              color: #f44747 !important;
            }

            .html-document-viewer .hljs-addition {
              color: #89d185 !important;
            }

            .html-document-viewer .hljs-emphasis {
              font-style: italic !important;
            }

            .html-document-viewer .hljs-strong {
              font-weight: bold !important;
            }

            .html-document-viewer .hljs-function,
            .html-document-viewer .hljs-params {
              color: #dcdcaa !important;
            }

            .html-document-viewer .hljs-class {
              color: #4ec9b0 !important;
            }

            .html-document-viewer a { 
              color: #3182ce !important; 
              text-decoration: none !important; 
            }
            
            .html-document-viewer a:hover { 
              text-decoration: underline !important; 
            }
          `}</style>
          <div 
            className="prose prose-lg max-w-none html-document-viewer"
            style={{
              fontSize: '16px',
              lineHeight: '1.7',
              color: '#374151'
            }}
            dangerouslySetInnerHTML={{ 
              __html: viewingDocument.content 
            }} 
          />
        </div>

        {/* Footer com informações do documento */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <div>
              Publicado em {viewingDocument.published_at ? new Date(viewingDocument.published_at).toLocaleDateString() : 'N/A'}
              {viewingDocument.folder_name && (
                <span> • Pasta: {viewingDocument.folder_name}</span>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <Eye className="w-4 h-4" />
              <span>Visualização interativa</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox para expansão de imagens */}
      {expandedImage && (
        <div 
          className="fixed inset-0 z-[60] bg-black bg-opacity-95 flex items-center justify-center p-4"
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

export default HtmlDocumentViewerModal;
// EnhancedImageExtension.ts - Extensão de imagem com controles avançados
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { ImageNodeView } from './ImageNodeView';
import { Plugin, PluginKey } from '@tiptap/pm/state';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    enhancedImage: {
      setEnhancedImage: (options: {
        src: string;
        alt?: string;
        caption?: string;
        width?: number;
        height?: number;
        align?: 'left' | 'center' | 'right' | 'float-left' | 'float-right';
        borderRadius?: number;
        shadow?: boolean;
        opacity?: number;
      }) => ReturnType;
      updateImageAttributes: (attributes: Record<string, any>) => ReturnType;
    };
  }
}

export interface EnhancedImageOptions {
  HTMLAttributes: Record<string, any>;
  allowResize: boolean;
  allowCaption: boolean;
  allowFloat: boolean;
  onImagePaste?: (file: File) => Promise<string | null>;
}

export const EnhancedImage = Node.create<EnhancedImageOptions>({
  name: 'enhancedImage',

  addOptions() {
    return {
      HTMLAttributes: {},
      allowResize: true,
      allowCaption: true,
      allowFloat: true,
      onImagePaste: undefined,
    };
  },

  group: 'block',
  
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: element => element.getAttribute('src'),
        renderHTML: attributes => {
          if (!attributes.src) return {};
          return { src: attributes.src };
        },
      },
      alt: {
        default: null,
        parseHTML: element => element.getAttribute('alt'),
        renderHTML: attributes => {
          if (!attributes.alt) return {};
          return { alt: attributes.alt };
        },
      },
      caption: {
        default: '',
        parseHTML: element => {
          const figcaption = element.querySelector('figcaption');
          return figcaption ? figcaption.textContent : '';
        },
      },
      width: {
        default: null,
        parseHTML: element => {
          const width = element.getAttribute('width') || element.style.width;
          return width ? parseInt(width) : null;
        },
      },
      height: {
        default: null,
        parseHTML: element => {
          const height = element.getAttribute('height') || element.style.height;
          return height ? parseInt(height) : null;
        },
      },
      align: {
        default: 'center',
        parseHTML: element => {
          const align = element.getAttribute('data-align');
          return align || 'center';
        },
      },
      borderRadius: {
        default: 8,
        parseHTML: element => {
          const radius = element.getAttribute('data-border-radius');
          return radius ? parseInt(radius) : 8;
        },
      },
      shadow: {
        default: false,
        parseHTML: element => {
          return element.getAttribute('data-shadow') === 'true';
        },
      },
      opacity: {
        default: 100,
        parseHTML: element => {
          const opacity = element.getAttribute('data-opacity');
          return opacity ? parseInt(opacity) : 100;
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'figure[data-type="enhanced-image"]',
        priority: 100,
        getAttrs: element => {
          const figureEl = element as HTMLElement;
          const imgEl = figureEl.querySelector('img');
          const captionEl = figureEl.querySelector('figcaption');
          
          if (!imgEl) return false;
          
          return {
            src: imgEl.getAttribute('src'),
            alt: imgEl.getAttribute('alt'),
            caption: captionEl ? captionEl.textContent : '',
            width: figureEl.getAttribute('data-width') ? parseInt(figureEl.getAttribute('data-width')!) : null,
            height: figureEl.getAttribute('data-height') ? parseInt(figureEl.getAttribute('data-height')!) : null,
            align: figureEl.getAttribute('data-align') || 'center',
            borderRadius: figureEl.getAttribute('data-border-radius') ? parseInt(figureEl.getAttribute('data-border-radius')!) : 8,
            shadow: figureEl.getAttribute('data-shadow') === 'true',
            opacity: figureEl.getAttribute('data-opacity') ? parseInt(figureEl.getAttribute('data-opacity')!) : 100,
          };
        },
      },
      {
        tag: 'img',
        priority: 50,
        getAttrs: element => {
          // Só converter imagens simples que não estão dentro de um figure enhanced
          const parentFigure = (element as HTMLElement).closest('figure[data-type="enhanced-image"]');
          if (parentFigure) return false;
          
          // Converter imagens simples para enhanced images
          return {
            src: (element as HTMLElement).getAttribute('src'),
            alt: (element as HTMLElement).getAttribute('alt'),
            width: (element as HTMLElement).getAttribute('width'),
            height: (element as HTMLElement).getAttribute('height'),
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { src, alt, caption, width, height, align, borderRadius, shadow, opacity, ...rest } = HTMLAttributes;
    
    const imageStyles = {
      width: width ? `${width}px` : 'auto',
      height: height ? `${height}px` : 'auto',
      borderRadius: `${borderRadius || 8}px`,
      opacity: (opacity || 100) / 100,
      boxShadow: shadow ? '0 4px 12px rgba(0, 0, 0, 0.15)' : 'none',
      maxWidth: '100%',
      display: 'block',
      margin: align === 'center' ? '0 auto' : 
              align === 'right' ? '0 0 0 auto' : '0',
    };

    const figureStyles = {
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
      clear: align?.startsWith('float-') ? 'none' : 'both',
    };

    return [
      'figure',
      mergeAttributes(
        {
          'data-type': 'enhanced-image',
          'data-align': align,
          'data-border-radius': borderRadius,
          'data-shadow': shadow,
          'data-opacity': opacity,
          'data-width': width,
          'data-height': height,
          style: Object.entries(figureStyles)
            .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
            .join('; '),
        },
        rest
      ),
      [
        'img',
        {
          src,
          alt,
          style: Object.entries(imageStyles)
            .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
            .join('; '),
        },
      ],
      ...(caption ? [
        [
          'figcaption',
          {
            style: 'margin-top: 0.5rem; font-size: 0.875rem; color: #6b7280; text-align: center; font-style: italic;',
          },
          caption,
        ],
      ] : []),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageNodeView);
  },

  addCommands() {
    return {
      setEnhancedImage:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },

      updateImageAttributes:
        (attributes) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, attributes);
        },
    };
  },

  addProseMirrorPlugins() {
    const onImagePaste = this.options.onImagePaste;

    return [
      new Plugin({
        key: new PluginKey('enhancedImagePaste'),
        props: {
          handlePaste: (view, event, slice) => {
            const items = Array.from(event.clipboardData?.items || []);
            const imageItem = items.find(item => item.type.startsWith('image/'));

            if (imageItem && onImagePaste) {
              const file = imageItem.getAsFile();
              if (file) {
                event.preventDefault();

                // Processar upload de imagem
                onImagePaste(file).then((imageUrl) => {
                  if (imageUrl) {
                    const { schema } = view.state;
                    const node = schema.nodes.enhancedImage.create({
                      src: imageUrl,
                      alt: file.name,
                      caption: '',
                      align: 'center',
                      borderRadius: 8,
                      shadow: false,
                      opacity: 100,
                    });

                    const transaction = view.state.tr.replaceSelectionWith(node);
                    view.dispatch(transaction);
                  }
                }).catch((error) => {
                  console.error('Erro ao processar imagem colada:', error);
                });

                return true;
              }
            }

            return false;
          },
        },
      }),
    ];
  },
});

export default EnhancedImage;
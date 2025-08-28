// EnhancedVideoExtension.ts - Extensão de vídeo com controles avançados
import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { VideoNodeView } from './VideoNodeView';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    enhancedVideo: {
      setEnhancedVideo: (options: { 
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
      }) => ReturnType;
      updateVideoAttributes: (attributes: Record<string, any>) => ReturnType;
    };
  }
}

export interface EnhancedVideoOptions {
  HTMLAttributes: Record<string, any>;
  allowResize: boolean;
  allowCaption: boolean;
  allowFloat: boolean;
}

export const EnhancedVideo = Node.create<EnhancedVideoOptions>({
  name: 'enhancedVideo',

  addOptions() {
    return {
      HTMLAttributes: {
        controls: true,
      },
      allowResize: true,
      allowCaption: true,
      allowFloat: true,
    };
  },

  group: 'block',
  
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
        parseHTML: element => element.getAttribute('src') || element.querySelector('source')?.getAttribute('src'),
        renderHTML: attributes => {
          if (!attributes.src) return {};
          return { src: attributes.src };
        },
      },
      type: {
        default: 'video/mp4',
        parseHTML: element => element.getAttribute('type') || element.querySelector('source')?.getAttribute('type'),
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
      controls: {
        default: true,
        parseHTML: element => {
          return true; // SEMPRE true para garantir que vídeos tenham controles
        },
      },
      autoplay: {
        default: false,
        parseHTML: element => {
          return element.hasAttribute('autoplay');
        },
      },
      loop: {
        default: false,
        parseHTML: element => {
          return element.hasAttribute('loop');
        },
      },
      muted: {
        default: false,
        parseHTML: element => {
          return element.hasAttribute('muted');
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'figure[data-type="enhanced-video"]',
        priority: 100,
        getAttrs: element => {
          const figureEl = element as HTMLElement;
          const videoEl = figureEl.querySelector('video');
          const sourceEl = videoEl?.querySelector('source');
          const captionEl = figureEl.querySelector('figcaption');
          
          if (!videoEl && !sourceEl) return false;
          
          
          const result = {
            src: videoEl?.getAttribute('src') || sourceEl?.getAttribute('src'),
            type: videoEl?.getAttribute('type') || sourceEl?.getAttribute('type') || 'video/mp4',
            caption: captionEl ? captionEl.textContent : '',
            width: figureEl.getAttribute('data-width') ? parseInt(figureEl.getAttribute('data-width')!) : null,
            height: figureEl.getAttribute('data-height') ? parseInt(figureEl.getAttribute('data-height')!) : null,
            align: figureEl.getAttribute('data-align') || 'center',
            borderRadius: figureEl.getAttribute('data-border-radius') ? parseInt(figureEl.getAttribute('data-border-radius')!) : 8,
            shadow: figureEl.getAttribute('data-shadow') === 'true',
            controls: true, // FORÇAR sempre true
            autoplay: videoEl?.hasAttribute('autoplay') ? true : false,
            loop: videoEl?.hasAttribute('loop') ? true : false,
            muted: videoEl?.hasAttribute('muted') ? true : false,
          };
          
          return result;
        },
      },
      {
        tag: 'video',
        priority: 50,
        getAttrs: element => {
          // Só converter vídeos simples que não estão dentro de um figure enhanced
          const parentFigure = (element as HTMLElement).closest('figure[data-type="enhanced-video"]');
          if (parentFigure) return false;
          
          const videoEl = element as HTMLVideoElement;
          const sourceEl = videoEl.querySelector('source');
          return {
            src: videoEl.getAttribute('src') || sourceEl?.getAttribute('src'),
            type: videoEl.getAttribute('type') || sourceEl?.getAttribute('type') || 'video/mp4',
            width: videoEl.getAttribute('width'),
            height: videoEl.getAttribute('height'),
            controls: true, // sempre true por padrão
            autoplay: videoEl.hasAttribute('autoplay'),
            loop: videoEl.hasAttribute('loop'),
            muted: videoEl.hasAttribute('muted'),
          };
        },
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    const { 
      src, 
      type, 
      caption, 
      width, 
      height, 
      align, 
      borderRadius, 
      shadow, 
      controls,
      autoplay,
      loop,
      muted,
      ...rest 
    } = HTMLAttributes;
    
    const videoStyles = {
      width: width ? `${width}px` : 'auto',
      height: height ? `${height}px` : 'auto',
      borderRadius: `${borderRadius || 8}px`,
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

    const videoAttributes: any = {
      style: Object.entries(videoStyles)
        .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
        .join('; '),
    };

    if (controls) videoAttributes.controls = true;
    if (autoplay) videoAttributes.autoplay = true;
    if (loop) videoAttributes.loop = true;
    if (muted) videoAttributes.muted = true;

    return [
      'figure',
      mergeAttributes(
        {
          'data-type': 'enhanced-video',
          'data-align': align,
          'data-border-radius': borderRadius,
          'data-shadow': shadow,
          'data-width': width,
          'data-height': height,
          style: Object.entries(figureStyles)
            .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
            .join('; '),
        },
        rest
      ),
      [
        'video',
        videoAttributes,
        [
          'source',
          {
            src,
            type: type || 'video/mp4',
          },
        ],
        'Seu navegador não suporta a reprodução de vídeo.',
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
    return ReactNodeViewRenderer(VideoNodeView);
  },

  addCommands() {
    return {
      setEnhancedVideo:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },
      
      updateVideoAttributes:
        (attributes) =>
        ({ commands }) => {
          return commands.updateAttributes(this.name, attributes);
        },
    };
  },
});

export default EnhancedVideo;
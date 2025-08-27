// VideoExtension.ts - Extensão customizada para vídeos no Tiptap
import { Node, mergeAttributes } from '@tiptap/core';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    video: {
      setVideo: (options: { src: string; type?: string }) => ReturnType;
    };
  }
}

export interface VideoOptions {
  HTMLAttributes: Record<string, any>;
}

export const Video = Node.create<VideoOptions>({
  name: 'video',

  addOptions() {
    return {
      HTMLAttributes: {
        controls: true,
        style: 'max-width: 100%; height: auto; margin: 1rem 0; border-radius: 8px;'
      },
    };
  },

  group: 'block',
  
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
      type: {
        default: 'video/mp4',
      },
      controls: {
        default: true,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'video',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'video', 
      mergeAttributes(this.options.HTMLAttributes, HTMLAttributes),
      [
        'source',
        {
          src: HTMLAttributes.src,
          type: HTMLAttributes.type || 'video/mp4',
        },
      ],
      'Seu navegador não suporta a reprodução de vídeo.',
    ];
  },

  addCommands() {
    return {
      setVideo:
        (options) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },
    };
  },
});

export default Video;
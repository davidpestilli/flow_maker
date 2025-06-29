// ai-assistant/hooks/useTextareaResize.ts
import { useEffect, type RefObject } from 'react';

export const useTextareaResize = (textareaRef: RefObject<HTMLTextAreaElement>, prompt: string) => {
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [prompt, textareaRef]);
};
// types/publishedDocument.ts - Tipo para documentos HTML publicados
import type { HtmlDocumentDetailed } from '../services/htmlDocumentService';

export interface PublishedDocument extends HtmlDocumentDetailed {
  // Campos específicos para publicação
  publishedAt?: Date;
  folderId?: string | null; // Para integração com sistema de pastas
  
  // Campos derivados para compatibilidade com sistema de cards
  description: string;
  tags: string[];
  isPublic: boolean;
}

// Utility functions para conversão
export const convertHtmlDocumentToPublished = (doc: HtmlDocumentDetailed): PublishedDocument => {
  return {
    ...doc,
    publishedAt: doc.published_at ? new Date(doc.published_at) : new Date(),
    folderId: doc.folder_id,
    description: doc.description || '',
    tags: doc.tags || [],
    isPublic: doc.is_public || false
  };
};

export const convertPublishedToHtmlDocument = (doc: PublishedDocument): HtmlDocumentDetailed => {
  return {
    ...doc,
    published_at: doc.publishedAt?.toISOString() || null,
    folder_id: doc.folderId,
    is_public: doc.isPublic
  };
};
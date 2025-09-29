// htmlDocumentService.ts - Serviço para integração com a tabela html_documents
import { supabase } from './supabase';

export interface HtmlDocumentData {
  id?: string;
  title: string;
  content: string;
  description?: string;
  tags?: string[];
  template_id?: string;
  is_public?: boolean;
  published_at?: string | null;
  folder_id?: string | null;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
  word_count?: number;
  character_count?: number;
  reading_time_minutes?: number;
  settings?: Record<string, unknown>;
}

export interface HtmlDocumentDetailed extends HtmlDocumentData {
  folder_name?: string;
  folder_path?: string;
  author_email?: string;
  reading_difficulty?: 'quick' | 'medium' | 'long';
  publication_status?: 'published' | 'pending_publish' | 'private';
}

export interface SaveDocumentResult {
  success: boolean;
  error?: string;
  document?: HtmlDocumentDetailed;
}

export interface LoadDocumentsResult {
  success: boolean;
  error?: string;
  documents?: HtmlDocumentDetailed[];
  total?: number;
}

export class HtmlDocumentService {
  /**
   * Salva um documento no Supabase (create ou update)
   */
  static async saveDocument(documentData: HtmlDocumentData): Promise<SaveDocumentResult> {
    try {

      // Preparar dados para inserção/atualização - filtrar apenas campos válidos da tabela
      const validTableFields = {
        id: documentData.id,
        title: documentData.title,
        content: documentData.content,
        description: documentData.description,
        tags: documentData.tags,
        template_id: documentData.template_id,
        is_public: documentData.is_public,
        published_at: documentData.published_at,
        folder_id: documentData.folder_id,
        user_id: documentData.user_id || (await this.getCurrentUserId()),
        word_count: documentData.word_count,
        character_count: documentData.character_count,
        reading_time_minutes: documentData.reading_time_minutes,
        settings: documentData.settings,
        updated_at: new Date().toISOString(),
      };
      
      // Remover campos undefined para evitar problemas
      const docToSave = Object.fromEntries(
        Object.entries(validTableFields).filter(([_, value]) => value !== undefined)
      );

      // Se tem ID, é update, senão é insert
      if (documentData.id) {
        const { data, error } = await supabase
          .from('html_documents')
          .update(docToSave)
          .eq('id', documentData.id)
          .select('*')
          .single();

        if (error) {
          console.error('❌ Erro ao atualizar documento:', error);
          return {
            success: false,
            error: `Erro ao atualizar documento: ${error.message}`
          };
        }


        return {
          success: true,
          document: data
        };
      } else {
        // Insert novo documento - remove ID para deixar PostgreSQL gerar UUID automaticamente
        const { id: _, ...docWithoutId } = docToSave;
        docWithoutId.created_at = new Date().toISOString();
        
        const { data, error } = await supabase
          .from('html_documents')
          .insert(docWithoutId)
          .select('*')
          .single();

        if (error) {
          console.error('❌ Erro ao criar documento:', error);
          return {
            success: false,
            error: `Erro ao criar documento: ${error.message}`
          };
        }


        return {
          success: true,
          document: data
        };
      }

    } catch (error) {
      console.error('❌ Erro inesperado ao salvar documento:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Carrega documentos do usuário (com informações detalhadas)
   */
  static async loadUserDocuments(
    options: {
      folderId?: string | null;
      tags?: string[];
      searchQuery?: string;
      limit?: number;
      offset?: number;
      showAllUsers?: boolean; // Novo parâmetro para mostrar documentos de todos os usuários
    } = {}
  ): Promise<LoadDocumentsResult> {
    try {


      // Usar a view html_documents_detailed que já tem as informações calculadas
      let query = supabase
        .from('html_documents_detailed')
        .select('*')
        .order('updated_at', { ascending: false });

      // Se não for para mostrar de todos os usuários, filtrar pelo usuário atual
      if (!options.showAllUsers) {
        const userId = await this.getCurrentUserId();
        if (!userId) {
          return {
            success: false,
            error: 'Usuário não autenticado'
          };
        }
        query = query.eq('user_id', userId);
      }

      // Aplicar filtros se fornecidos
      if (options.folderId !== undefined) {
        if (options.folderId === null) {
          query = query.is('folder_id', null);
        } else {
          query = query.eq('folder_id', options.folderId);
        }
      }

      if (options.tags && options.tags.length > 0) {
        query = query.contains('tags', options.tags);
      }

      if (options.searchQuery) {
        query = query.or(`title.ilike.%${options.searchQuery}%,description.ilike.%${options.searchQuery}%`);
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      if (options.offset) {
        query = query.range(options.offset, options.offset + (options.limit || 50) - 1);
      }

      const { data, error, count } = await query;

      if (error) {
        console.error('❌ Erro ao carregar documentos:', error);
        return {
          success: false,
          error: `Erro ao carregar documentos: ${error.message}`
        };
      }


      return {
        success: true,
        documents: data || [],
        total: count || data?.length || 0
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao carregar documentos:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Carrega um documento público por ID (sem necessidade de autenticação)
   */
  static async loadPublicDocument(documentId: string): Promise<SaveDocumentResult> {
    try {


      const { data, error } = await supabase
        .from('html_documents_detailed')
        .select('*')
        .eq('id', documentId)
        .eq('is_public', true) // Apenas documentos públicos
        .single();

      if (error) {
        console.error('❌ Erro ao carregar documento público:', error);
        return {
          success: false,
          error: error.code === 'PGRST116' ? 'Documento não encontrado ou não é público' : `Erro ao carregar documento: ${error.message}`
        };
      }

      if (!data) {
        return {
          success: false,
          error: 'Documento não encontrado ou não é público'
        };
      }


      return {
        success: true,
        document: data
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao carregar documento público:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Carrega um documento específico por ID
   */
  static async loadDocument(documentId: string): Promise<SaveDocumentResult> {
    try {


      const { data, error } = await supabase
        .from('html_documents_detailed')
        .select('*')
        .eq('id', documentId)
        .single();

      if (error) {
        console.error('❌ Erro ao carregar documento:', error);
        return {
          success: false,
          error: `Erro ao carregar documento: ${error.message}`
        };
      }

      if (!data) {
        return {
          success: false,
          error: 'Documento não encontrado'
        };
      }


      return {
        success: true,
        document: data
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao carregar documento:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Deleta um documento
   */
  static async deleteDocument(documentId: string): Promise<{ success: boolean; error?: string }> {
    try {


      const { error } = await supabase
        .from('html_documents')
        .delete()
        .eq('id', documentId);

      if (error) {
        console.error('❌ Erro ao deletar documento:', error);
        return {
          success: false,
          error: `Erro ao deletar documento: ${error.message}`
        };
      }


      return {
        success: true
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao deletar documento:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Publica um documento (torna público)
   */
  static async publishDocument(documentId: string): Promise<SaveDocumentResult> {
    try {


      const { data, error } = await supabase
        .from('html_documents')
        .update({
          is_public: true,
          published_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', documentId)
        .select('*')
        .single();

      if (error) {
        console.error('❌ Erro ao publicar documento:', error);
        return {
          success: false,
          error: `Erro ao publicar documento: ${error.message}`
        };
      }


      return {
        success: true,
        document: data
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao publicar documento:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Despublica um documento (torna privado)
   */
  static async unpublishDocument(documentId: string): Promise<SaveDocumentResult> {
    try {


      const { data, error } = await supabase
        .from('html_documents')
        .update({
          is_public: false,
          published_at: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', documentId)
        .select('*')
        .single();

      if (error) {
        console.error('❌ Erro ao despublicar documento:', error);
        return {
          success: false,
          error: `Erro ao despublicar documento: ${error.message}`
        };
      }


      return {
        success: true,
        document: data
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao despublicar documento:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Duplica um documento
   */
  static async duplicateDocument(documentId: string, newTitle?: string): Promise<SaveDocumentResult> {
    try {


      // Primeiro carregamos o documento original
      const loadResult = await this.loadDocument(documentId);
      if (!loadResult.success || !loadResult.document) {
        return {
          success: false,
          error: loadResult.error || 'Documento não encontrado'
        };
      }

      const original = loadResult.document;
      
      // Criar cópia sem ID (será gerado novo)
      const duplicateData: HtmlDocumentData = {
        title: newTitle || `${original.title} (Cópia)`,
        content: original.content,
        description: original.description,
        tags: original.tags,
        template_id: original.template_id,
        is_public: false, // Cópias sempre começam privadas
        published_at: null,
        folder_id: original.folder_id,
        settings: original.settings
      };

      return await this.saveDocument(duplicateData);

    } catch (error) {
      console.error('❌ Erro inesperado ao duplicar documento:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Obtém estatísticas dos documentos do usuário
   */
  static async getUserStats(): Promise<{
    success: boolean;
    error?: string;
    stats?: {
      total_documents: number;
      public_documents: number;
      private_documents: number;
      total_words: number;
      total_reading_time_hours: number;
      templates_used: string[];
      most_used_template: string | null;
      avg_words_per_document: number;
    };
  }> {
    try {


      const { data, error } = await supabase
        .rpc('get_all_documents_stats'); // Usar a função SQL que criamos

      if (error) {
        console.error('❌ Erro ao carregar estatísticas:', error);
        return {
          success: false,
          error: `Erro ao carregar estatísticas: ${error.message}`
        };
      }


      return {
        success: true,
        stats: data
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao carregar estatísticas:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Obtém o ID do usuário atual
   */
  private static async getCurrentUserId(): Promise<string | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user?.id || null;
    } catch (error) {
      console.error('❌ Erro ao obter usuário atual:', error);
      return null;
    }
  }

  /**
   * Utilitário para gerar UUID válido para novos documentos
   * Compatible with PostgreSQL UUID format
   */
  static generateDocumentId(): string {
    let uuid: string;
    
    // Use crypto.randomUUID() se disponível (browsers modernos)
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      uuid = crypto.randomUUID();
    } else {
      // Fallback: Generate a valid UUID v4 format manually
      uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }
    
    // Validar formato UUID v4
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(uuid)) {
      console.error('❌ UUID inválido gerado:', uuid);
      // Forçar regeneração usando fallback
      uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        const r = Math.random() * 16 | 0;
        const v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });

    }
    
    return uuid;
  }

  /**
   * Utilitário para calcular estatísticas de um texto HTML
   */
  static calculateTextStats(htmlContent: string): {
    wordCount: number;
    characterCount: number;
    readingTimeMinutes: number;
  } {
    // Remover tags HTML
    const plainText = htmlContent.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    
    const characterCount = plainText.length;
    const wordCount = plainText === '' ? 0 : plainText.split(' ').length;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200)); // 200 palavras por minuto

    return {
      wordCount,
      characterCount,
      readingTimeMinutes
    };
  }

  /**
   * Move um documento para uma pasta (contexto DocumentStudio)
   */
  static async moveDocumentToFolder(documentId: string, folderId: string | null = null): Promise<{ success: boolean; error?: string }> {
    try {


      // Se folderId não é null, verificar se a pasta existe no contexto 'documents'
      if (folderId) {
        const { data: folderCheck } = await supabase
          .from('folders')
          .select('id, context')
          .eq('id', folderId)
          .eq('context', 'documents')
          .single();

        if (!folderCheck) {
          return {
            success: false,
            error: 'Pasta não encontrada no contexto de documentos'
          };
        }
      }

      const { data, error } = await supabase
        .from('html_documents')
        .update({
          folder_id: folderId,
          updated_at: new Date().toISOString()
        })
        .eq('id', documentId)
        .select('id, title, folder_id')
        .single();

      if (error) {
        console.error('❌ Erro ao mover documento:', error);
        return {
          success: false,
          error: `Erro ao mover documento: ${error.message}`
        };
      }

      if (!data) {
        return {
          success: false,
          error: 'Documento não encontrado'
        };
      }

      console.log('✅ Documento movido com sucesso:', {
        id: data.id,
        title: data.title,
        newFolderId: data.folder_id
      });

      return {
        success: true
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao mover documento:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Move um documento para uma pasta no contexto Publisher (permite pastas com context = 'flows')
   */
  static async moveDocumentToFolderPublisher(documentId: string, folderId: string | null = null): Promise<{ success: boolean; error?: string }> {
    try {


      // Se folderId não é null, verificar se a pasta existe no contexto 'flows'
      if (folderId) {
        const { data: folderCheck } = await supabase
          .from('folders')
          .select('id, context')
          .eq('id', folderId)
          .eq('context', 'flows')
          .single();

        if (!folderCheck) {
          return {
            success: false,
            error: 'Pasta não encontrada no contexto de fluxos/publisher'
          };
        }
      }

      const { data, error } = await supabase
        .from('html_documents')
        .update({
          folder_id: folderId,
          updated_at: new Date().toISOString()
        })
        .eq('id', documentId)
        .select('id, title, folder_id')
        .single();

      if (error) {
        console.error('❌ Erro ao mover documento no Publisher:', error);
        return {
          success: false,
          error: `Erro ao mover documento: ${error.message}`
        };
      }

      if (!data) {
        return {
          success: false,
          error: 'Documento não encontrado'
        };
      }

      console.log('✅ Documento movido com sucesso no Publisher:', {
        id: data.id,
        title: data.title,
        newFolderId: data.folder_id
      });

      return {
        success: true
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao mover documento no Publisher:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Verifica se um documento existe
   */
  static async documentExists(documentId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('html_documents')
        .select('id')
        .eq('id', documentId)
        .single();

      return !error && !!data;
    } catch {
      return false;
    }
  }

  /**
   * Migra todos os documentos HTML para a raiz do DocumentStudio
   * Remove todos os documents de pastas e os coloca na raiz (folder_id = null)
   */
  static async migrateAllDocumentsToRoot(): Promise<{ success: boolean; error?: string; migratedCount?: number }> {
    try {


      const userId = await this.getCurrentUserId();
      if (!userId) {
        return {
          success: false,
          error: 'Usuário não autenticado'
        };
      }

      // Buscar todos os documentos do usuário que estão em pastas (folder_id não é null)
      const { data: documents, error: fetchError } = await supabase
        .from('html_documents')
        .select('id, title, folder_id')
        .eq('user_id', userId)
        .not('folder_id', 'is', null); // Apenas documentos que estão em pastas

      if (fetchError) {
        console.error('❌ Erro ao buscar documentos para migração:', fetchError);
        return {
          success: false,
          error: `Erro ao buscar documentos: ${fetchError.message}`
        };
      }

      if (!documents || documents.length === 0) {

        return {
          success: true,
          migratedCount: 0
        };
      }



      // Atualizar todos os documentos para folder_id = null (raiz)
      const { error: updateError } = await supabase
        .from('html_documents')
        .update({
          folder_id: null,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .not('folder_id', 'is', null);

      if (updateError) {
        console.error('❌ Erro ao migrar documentos:', updateError);
        return {
          success: false,
          error: `Erro ao migrar documentos: ${updateError.message}`
        };
      }



      // Listar os documentos migrados
      documents.forEach(doc => {

      });

      return {
        success: true,
        migratedCount: documents.length
      };

    } catch (error) {
      console.error('❌ Erro inesperado na migração:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }
}

// Re-export das interfaces para garantir disponibilidade
export type { HtmlDocumentData, HtmlDocumentDetailed, SaveDocumentResult, LoadDocumentsResult };
// foldersService.ts - Serviço para gerenciamento de pastas no HtmlDocument Studio
import { supabase } from './supabase';

export interface FolderData {
  id?: string;
  name: string;
  parent_id?: string | null;
  user_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface FolderDetailed extends FolderData {
  document_count?: number;
}

export interface SaveFolderResult {
  success: boolean;
  error?: string;
  folder?: FolderDetailed;
}

export interface LoadFoldersResult {
  success: boolean;
  error?: string;
  folders?: FolderDetailed[];
  total?: number;
}

export class FoldersService {
  /**
   * Carrega todas as pastas do usuário (apenas um nível)
   */
  static async loadUserFolders(): Promise<LoadFoldersResult> {
    try {
      console.log('📁 Carregando pastas do usuário...');

      const userId = await this.getCurrentUserId();
      if (!userId) {
        return {
          success: false,
          error: 'Usuário não autenticado'
        };
      }

      // Buscar pastas com contagem de documentos
      const { data, error } = await supabase
        .from('folders')
        .select(`
          *,
          html_documents!inner(count)
        `)
        .eq('user_id', userId)
        .is('parent_id', null) // Apenas um nível
        .order('name');

      if (error) {
        console.error('❌ Erro ao carregar pastas:', error);
        return {
          success: false,
          error: `Erro ao carregar pastas: ${error.message}`
        };
      }

      // Processar dados para incluir contagem de documentos
      const folders = (data || []).map(folder => ({
        ...folder,
        document_count: folder.html_documents?.[0]?.count || 0
      }));

      console.log(`✅ ${folders.length} pastas carregadas`);
      return {
        success: true,
        folders,
        total: folders.length
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao carregar pastas:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Cria uma nova pasta
   */
  static async createFolder(name: string): Promise<SaveFolderResult> {
    try {
      console.log('📁 Criando nova pasta:', name);

      const userId = await this.getCurrentUserId();
      if (!userId) {
        return {
          success: false,
          error: 'Usuário não autenticado'
        };
      }

      // Verificar se já existe uma pasta com o mesmo nome
      const { data: existing } = await supabase
        .from('folders')
        .select('id')
        .eq('user_id', userId)
        .eq('name', name.trim())
        .is('parent_id', null)
        .single();

      if (existing) {
        return {
          success: false,
          error: 'Já existe uma pasta com este nome'
        };
      }

      // Criar nova pasta
      const { data, error } = await supabase
        .from('folders')
        .insert({
          name: name.trim(),
          user_id: userId,
          parent_id: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select('*')
        .single();

      if (error) {
        console.error('❌ Erro ao criar pasta:', error);
        return {
          success: false,
          error: `Erro ao criar pasta: ${error.message}`
        };
      }

      console.log('✅ Pasta criada:', data);
      return {
        success: true,
        folder: { ...data, document_count: 0 }
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao criar pasta:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Renomeia uma pasta
   */
  static async renameFolder(folderId: string, newName: string): Promise<SaveFolderResult> {
    try {
      console.log('📝 Renomeando pasta:', folderId, 'para:', newName);

      const userId = await this.getCurrentUserId();
      if (!userId) {
        return {
          success: false,
          error: 'Usuário não autenticado'
        };
      }

      // Verificar se já existe uma pasta com o mesmo nome
      const { data: existing } = await supabase
        .from('folders')
        .select('id')
        .eq('user_id', userId)
        .eq('name', newName.trim())
        .neq('id', folderId)
        .is('parent_id', null)
        .single();

      if (existing) {
        return {
          success: false,
          error: 'Já existe uma pasta com este nome'
        };
      }

      // Atualizar nome da pasta
      const { data, error } = await supabase
        .from('folders')
        .update({
          name: newName.trim(),
          updated_at: new Date().toISOString()
        })
        .eq('id', folderId)
        .eq('user_id', userId) // Segurança: apenas pastas do usuário
        .select('*')
        .single();

      if (error) {
        console.error('❌ Erro ao renomear pasta:', error);
        return {
          success: false,
          error: `Erro ao renomear pasta: ${error.message}`
        };
      }

      if (!data) {
        return {
          success: false,
          error: 'Pasta não encontrada ou sem permissão'
        };
      }

      console.log('✅ Pasta renomeada:', data);
      return {
        success: true,
        folder: data
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao renomear pasta:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Deleta uma pasta (move documentos para a raiz)
   */
  static async deleteFolder(folderId: string): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('🗑️ Deletando pasta:', folderId);

      const userId = await this.getCurrentUserId();
      if (!userId) {
        return {
          success: false,
          error: 'Usuário não autenticado'
        };
      }

      // Primeiro, mover todos os documentos desta pasta para a raiz (folder_id = null)
      const { error: moveError } = await supabase
        .from('html_documents')
        .update({
          folder_id: null,
          updated_at: new Date().toISOString()
        })
        .eq('folder_id', folderId);

      if (moveError) {
        console.error('❌ Erro ao mover documentos para a raiz:', moveError);
        return {
          success: false,
          error: `Erro ao mover documentos: ${moveError.message}`
        };
      }

      // Agora deletar a pasta
      const { error: deleteError } = await supabase
        .from('folders')
        .delete()
        .eq('id', folderId)
        .eq('user_id', userId); // Segurança: apenas pastas do usuário

      if (deleteError) {
        console.error('❌ Erro ao deletar pasta:', deleteError);
        return {
          success: false,
          error: `Erro ao deletar pasta: ${deleteError.message}`
        };
      }

      console.log('✅ Pasta deletada e documentos movidos para a raiz');
      return {
        success: true
      };

    } catch (error) {
      console.error('❌ Erro inesperado ao deletar pasta:', error);
      return {
        success: false,
        error: `Erro inesperado: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }

  /**
   * Conta documentos em uma pasta específica
   */
  static async countDocumentsInFolder(folderId: string | null): Promise<number> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) return 0;

      let query = supabase
        .from('html_documents')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (folderId === null) {
        query = query.is('folder_id', null);
      } else {
        query = query.eq('folder_id', folderId);
      }

      const { count } = await query;
      return count || 0;

    } catch (error) {
      console.error('❌ Erro ao contar documentos:', error);
      return 0;
    }
  }

  /**
   * Valida nome de pasta
   */
  static validateFolderName(name: string): { valid: boolean; error?: string } {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return { valid: false, error: 'Nome da pasta não pode estar vazio' };
    }

    if (trimmedName.length > 255) {
      return { valid: false, error: 'Nome da pasta deve ter no máximo 255 caracteres' };
    }

    // Caracteres proibidos para compatibilidade com sistemas de arquivos
    const forbiddenChars = /[<>:"/\\|?*]/;
    if (forbiddenChars.test(trimmedName)) {
      return { valid: false, error: 'Nome da pasta contém caracteres inválidos' };
    }

    return { valid: true };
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
   * Verifica se uma pasta existe e pertence ao usuário
   */
  static async folderExists(folderId: string): Promise<boolean> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) return false;

      const { data, error } = await supabase
        .from('folders')
        .select('id')
        .eq('id', folderId)
        .eq('user_id', userId)
        .single();

      return !error && !!data;
    } catch {
      return false;
    }
  }
}

// Re-export das interfaces para garantir disponibilidade
export type { FolderData, FolderDetailed, SaveFolderResult, LoadFoldersResult };
// FlowServiceFiles/folderOperations.ts - Operações específicas para folders
import { supabase } from '../supabase'
import type { 
  FolderData, 
  FolderListResult, 
  FolderCreateResult, 
  FolderMoveResult,
  FolderResult 
} from './flowTypes'

/**
 * Classe para operações de folders no Supabase
 */
export class FolderOperations {
  
  /**
   * Obtém o ID do usuário atual
   */
  private static async getCurrentUserId(): Promise<string | null> {
    const { data: { user } } = await supabase.auth.getUser();
    return user?.id || null;
  }
  
  /**
   * Buscar todas as pastas com hierarquia e contagem de flows
   */
  static async getAllFolders(): Promise<FolderListResult> {
    try {
      console.log('🗂️ Buscando todas as pastas...')
      
      // Tentar usar função SQL primeiro, se falhar usar query direta
      try {
        const { data, error } = await supabase.rpc('get_all_folders')
        
        if (!error && data) {
          // Converter para formato FolderData
          const folders: FolderData[] = data.map((record: any) => ({
            id: record.id,
            name: record.name,
            parentId: record.parent_id,
            createdAt: new Date(record.created_at),
            updatedAt: new Date(record.updated_at),
            flowCount: record.flow_count || 0,
            level: record.level || 0,
            path: record.path || record.name
          }))
          
          console.log(`✅ ${folders.length} pastas carregadas via função SQL`)
          return { success: true, folders }
        } else {
          throw error || new Error('Função SQL não retornou dados')
        }
      } catch (sqlError) {
        console.log('⚠️ Função SQL falhou, usando query direta...')
        
        // Fallback: Query direta
        const { data, error } = await supabase
          .from('folders')
          .select('*')
          .order('created_at', { ascending: true })
        
        if (error) {
          console.error('❌ Erro ao buscar pastas:', error)
          return { 
            success: false, 
            error: error.message 
          }
        }
        
        if (!data) {
          console.log('📁 Nenhuma pasta encontrada')
          return { 
            success: true, 
            folders: [] 
          }
        }
        
        // Converter dados e calcular contagem de flows manualmente
        const folders: FolderData[] = await Promise.all(
          data.map(async (record: any) => {
            // Contar flows nesta pasta
            const { data: flowsData } = await supabase
              .from('flows')
              .select('id', { count: 'exact' })
              .eq('folder_id', record.id)
            
            return {
              id: record.id,
              name: record.name,
              parentId: record.parent_id,
              createdAt: new Date(record.created_at),
              updatedAt: new Date(record.updated_at),
              flowCount: flowsData?.length || 0,
              level: 0, // Calcular depois se necessário
              path: record.name
            }
          })
        )
        
        console.log(`✅ ${folders.length} pastas carregadas via query direta`)
        return { success: true, folders }
      }
      
    } catch (error: any) {
      console.error('❌ Erro inesperado ao buscar pastas:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Criar nova pasta
   */
  static async createFolder(name: string, parentId: string | null = null): Promise<FolderCreateResult> {
    try {
      console.log('📁 Criando pasta:', { name, parentId })
      
      // Validações básicas
      if (!name || name.trim().length === 0) {
        return {
          success: false,
          error: 'Nome da pasta não pode estar vazio'
        }
      }
      
      if (name.length > 50) {
        return {
          success: false,
          error: 'Nome deve ter no máximo 50 caracteres'
        }
      }
      
      // Tentar usar função SQL primeiro
      try {
        const { data, error } = await supabase.rpc('create_folder', {
          folder_name: name.trim(),
          parent_folder_id: parentId
        })
        
        if (!error && data) {
          const result = data as { success: boolean; error?: string; folderId?: string; message?: string }
          
          if (result.success && result.folderId) {
            console.log('✅ Pasta criada com sucesso via função SQL:', result.folderId)
            return {
              success: true,
              folderId: result.folderId
            }
          } else {
            throw new Error(result.error || 'Função SQL não retornou folderId')
          }
        } else {
          throw error || new Error('Função SQL falhou')
        }
      } catch (sqlError) {
        console.log('⚠️ Função SQL falhou, usando INSERT direto...')
        
        // Fallback: INSERT direto
        const { data, error } = await supabase
          .from('folders')
          .insert([{
            name: name.trim(),
            parent_id: parentId,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }])
          .select()
          .single()
        
        if (error) {
          console.error('❌ Erro ao criar pasta:', error)
          return {
            success: false,
            error: error.message
          }
        }
        
        if (data) {
          console.log('✅ Pasta criada com sucesso via INSERT direto:', data.id)
          return {
            success: true,
            folderId: data.id
          }
        } else {
          return {
            success: false,
            error: 'Falha ao criar pasta - dados não retornados'
          }
        }
      }
      
    } catch (error: any) {
      console.error('❌ Erro inesperado ao criar pasta:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Criar nova pasta sem necessidade de autenticação
   */
  static async createFolderAnonymous(name: string, parentId: string | null = null): Promise<FolderCreateResult> {
    try {
      console.log('📁 Criando pasta anônima:', { name, parentId })
      
      // Validações básicas
      if (!name || name.trim().length === 0) {
        return {
          success: false,
          error: 'Nome da pasta não pode estar vazio'
        }
      }
      
      if (name.length > 50) {
        return {
          success: false,
          error: 'Nome deve ter no máximo 50 caracteres'
        }
      }
      
      // Usar função SQL sem autenticação (usando INSERT direto para evitar conflito)
      console.log('⚠️ Usando INSERT direto para evitar conflito de funções...')
      
      const { data, error } = await supabase
        .from('folders')
        .insert([{
          name: name.trim(),
          parent_id: parentId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single()
      
      if (error) {
        console.error('❌ Erro ao criar pasta anônima:', error)
        return {
          success: false,
          error: error.message
        }
      }
      
      if (data) {
        console.log('✅ Pasta anônima criada com sucesso:', data.id)
        return {
          success: true,
          folderId: data.id
        }
      } else {
        return {
          success: false,
          error: 'Falha ao criar pasta anônima - dados não retornados'
        }
      }
      
    } catch (error: any) {
      console.error('❌ Erro inesperado ao criar pasta anônima:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Buscar pastas sem necessidade de autenticação
   */
  static async listFoldersAnonymous(): Promise<FolderListResult> {
    try {
      console.log('🗂️ Buscando pastas anônimas...')
      
      // Usar função SQL sem autenticação
      const { data, error } = await supabase.rpc('get_all_folders') as { data: any[] | null; error: any }
      
      if (error) {
        console.error('❌ Erro ao buscar pastas anônimas:', error)
        return { 
          success: false, 
          error: error.message 
        }
      }
      
      if (!data) {
        console.log('📁 Nenhuma pasta anônima encontrada')
        return { 
          success: true, 
          folders: [] 
        }
      }
      
      // Converter para formato FolderData
      const folders: FolderData[] = data.map((record: any) => ({
        id: record.id,
        name: record.name,
        parentId: record.parent_id,
        createdAt: new Date(record.created_at),
        updatedAt: new Date(record.updated_at),
        flowCount: record.flow_count || 0,
        level: record.level || 0,
        path: record.path || record.name
      }))
      
      console.log(`✅ ${folders.length} pastas anônimas carregadas`)
      return { success: true, folders }
      
    } catch (error: any) {
      console.error('❌ Erro inesperado ao buscar pastas anônimas:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }

  /**
   * Mover flow para pasta
   */
  static async moveFlowToFolder(flowId: string, folderId: string | null = null): Promise<FolderMoveResult> {
    try {
      console.log('🔄 Movendo flow para pasta:', { flowId, folderId })
      
      // Tentar função SQL primeiro
      try {
        const { data, error } = await supabase.rpc('move_flow_to_folder', {
          flow_id_param: flowId,
          folder_id_param: folderId
        })
        
        if (!error && data) {
          const result = data as { success: boolean; error?: string; message?: string }
          
          if (result.success) {
            console.log('✅ Flow movido com sucesso via função SQL')
            return {
              success: true,
              message: result.message || 'Flow movido com sucesso'
            }
          } else {
            throw new Error(result.error || 'Erro na função SQL')
          }
        } else {
          throw error || new Error('Função SQL falhou')
        }
      } catch (sqlError) {
        console.log('⚠️ Função SQL falhou, tentando UPDATE direto...')
        
        // Fallback: UPDATE direto
        const { error: updateError } = await supabase
          .from('flows')
          .update({ 
            folder_id: folderId,
            updated_at: new Date().toISOString()
          })
          .eq('id', flowId)
        
        if (updateError) {
          throw updateError
        }
        
        console.log('✅ Flow movido com sucesso via UPDATE direto')
        return {
          success: true,
          message: 'Flow movido com sucesso'
        }
      }
      
    } catch (error: any) {
      console.error('❌ Erro ao mover flow:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Renomear pasta
   */
  static async renameFolder(folderId: string, newName: string): Promise<FolderResult> {
    try {
      console.log('✏️ Renomeando pasta:', { folderId, newName })
      
      // Validações básicas
      if (!newName || newName.trim().length === 0) {
        return {
          success: false,
          error: 'Nome da pasta não pode estar vazio'
        }
      }
      
      if (newName.length > 50) {
        return {
          success: false,
          error: 'Nome deve ter no máximo 50 caracteres'
        }
      }
      
      // Tentar função SQL primeiro
      try {
        const { data, error } = await supabase.rpc('rename_folder', {
          folder_id_param: folderId,
          new_name: newName.trim()
        })
        
        if (!error && data) {
          const result = data as { success: boolean; error?: string; message?: string }
          
          if (result.success) {
            console.log('✅ Pasta renomeada com sucesso via função SQL')
            return { success: true }
          } else {
            throw new Error(result.error || 'Erro na função SQL')
          }
        } else {
          throw error || new Error('Função SQL falhou')
        }
      } catch (sqlError) {
        console.log('⚠️ Função SQL falhou, tentando UPDATE direto...')
        
        // Fallback: UPDATE direto
        const { error: updateError } = await supabase
          .from('folders')
          .update({ 
            name: newName.trim(),
            updated_at: new Date().toISOString()
          })
          .eq('id', folderId)
        
        if (updateError) {
          throw updateError
        }
        
        console.log('✅ Pasta renomeada com sucesso via UPDATE direto')
        return { success: true }
      }
      
    } catch (error: any) {
      console.error('❌ Erro ao renomear pasta:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Deletar pasta (apenas se vazia)
   */
  static async deleteFolder(folderId: string): Promise<FolderResult> {
    try {
      console.log('🗑️ Deletando pasta:', folderId)
      
      // Tentar função SQL primeiro
      try {
        const { data, error } = await supabase.rpc('delete_folder', {
          folder_id_param: folderId
        })
        
        if (!error && data) {
          const result = data as { success: boolean; error?: string; message?: string }
          
          if (result.success) {
            console.log('✅ Pasta deletada com sucesso via função SQL')
            return { success: true }
          } else {
            throw new Error(result.error || 'Erro na função SQL')
          }
        } else {
          throw error || new Error('Função SQL falhou')
        }
      } catch (sqlError) {
        console.log('⚠️ Função SQL falhou, tentando DELETE direto...')
        
        // Verificar se pasta está vazia antes de deletar
        const { data: subfolders } = await supabase
          .from('folders')
          .select('id')
          .eq('parent_id', folderId)
          .limit(1)
        
        if (subfolders && subfolders.length > 0) {
          return {
            success: false,
            error: 'Pasta contém subpastas e não pode ser excluída'
          }
        }
        
        const { data: flows } = await supabase
          .from('flows')
          .select('id')
          .eq('folder_id', folderId)
          .limit(1)
        
        if (flows && flows.length > 0) {
          return {
            success: false,
            error: 'Pasta contém fluxogramas e não pode ser excluída'
          }
        }
        
        // Deletar pasta
        const { error: deleteError } = await supabase
          .from('folders')
          .delete()
          .eq('id', folderId)
        
        if (deleteError) {
          throw deleteError
        }
        
        console.log('✅ Pasta deletada com sucesso via DELETE direto')
        return { success: true }
      }
      
    } catch (error: any) {
      console.error('❌ Erro ao deletar pasta:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Buscar estatísticas de pastas
   */
  static async getFolderStats(): Promise<FolderResult<any>> {
    try {
      console.log('📊 Buscando estatísticas de pastas...')
      
      // Contar pastas
      const { data: foldersData, error: foldersError } = await supabase
        .from('folders')
        .select('id', { count: 'exact' })
      
      if (foldersError) {
        throw foldersError
      }
      
      // Contar todos os flows
      const { data: allFlowsData, error: allFlowsError } = await supabase
        .from('flows')
        .select('id', { count: 'exact' })
      
      if (allFlowsError) {
        throw allFlowsError
      }
      
      // Contar flows organizados (que têm folder_id)
      const { data: organizedFlowsData, error: organizedError } = await supabase
        .from('flows')
        .select('id', { count: 'exact' })
        .not('folder_id', 'is', null)
      
      if (organizedError) {
        throw organizedError
      }
      
      const totalFolders = foldersData?.length || 0
      const totalFlows = allFlowsData?.length || 0
      const organizedFlows = organizedFlowsData?.length || 0
      const unorganizedFlows = totalFlows - organizedFlows
      
      const stats = {
        totalFolders,
        totalFlows,
        organizedFlows,
        unorganizedFlows,
        organizationPercentage: totalFlows > 0 ? Math.round((organizedFlows / totalFlows) * 100) : 0
      }
      
      console.log('✅ Estatísticas carregadas:', stats)
      
      return {
        success: true,
        data: stats
      }
      
    } catch (error: any) {
      console.error('❌ Erro ao buscar estatísticas:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Mover pasta para outro pai (reorganizar hierarquia)
   */
  static async moveFolderToParent(folderId: string, newParentId: string | null): Promise<FolderResult> {
    try {
      console.log('📁➡️📁 Movendo pasta para novo pai:', { folderId, newParentId })
      
      // Validar se não está tentando mover para si mesma ou para uma subpasta
      if (newParentId === folderId) {
        return {
          success: false,
          error: 'Uma pasta não pode ser pai de si mesma'
        }
      }
      
      // Verificar se newParentId não é uma subpasta de folderId (evitar loops)
      if (newParentId) {
        const isDescendant = await this.isDescendantFolder(newParentId, folderId)
        if (isDescendant) {
          return {
            success: false,
            error: 'Não é possível mover pasta para uma de suas subpastas'
          }
        }
      }
      
      const { error } = await supabase
        .from('folders')
        .update({ 
          parent_id: newParentId,
          updated_at: new Date().toISOString()
        })
        .eq('id', folderId)
      
      if (error) {
        throw error
      }
      
      console.log('✅ Pasta movida com sucesso')
      return { success: true }
      
    } catch (error: any) {
      console.error('❌ Erro ao mover pasta:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Verificar se uma pasta é descendente de outra (para evitar loops)
   */
  private static async isDescendantFolder(candidateId: string, ancestorId: string): Promise<boolean> {
    try {
      let currentId = candidateId
      const visited = new Set<string>()
      
      while (currentId && !visited.has(currentId)) {
        visited.add(currentId)
        
        if (currentId === ancestorId) {
          return true
        }
        
        const { data } = await supabase
          .from('folders')
          .select('parent_id')
          .eq('id', currentId)
          .single()
        
        currentId = data?.parent_id || null
      }
      
      return false
    } catch (error) {
      console.error('Erro ao verificar hierarquia:', error)
      return false
    }
  }
  
  /**
   * Buscar flows de uma pasta específica
   */
  static async getFlowsByFolder(folderId: string | null): Promise<FolderResult<any[]>> {
    try {
      console.log('📋 Buscando flows da pasta:', folderId)
      
      const query = supabase
        .from('flows')
        .select('*')
        .order('updated_at', { ascending: false })
      
      // Se folderId é null, buscar flows na raiz (sem pasta)
      if (folderId === null) {
        query.is('folder_id', null)
      } else {
        query.eq('folder_id', folderId)
      }
      
      const { data, error } = await query
      
      if (error) {
        throw error
      }
      
      console.log(`✅ ${data?.length || 0} flows encontrados`)
      
      return {
        success: true,
        data: data || []
      }
      
    } catch (error: any) {
      console.error('❌ Erro ao buscar flows da pasta:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor',
        data: []
      }
    }
  }
  
  /**
   * Obter caminho completo de uma pasta (breadcrumb)
   */
  static async getFolderPath(folderId: string): Promise<FolderResult<string[]>> {
    try {
      console.log('🗂️ Obtendo caminho da pasta:', folderId)
      
      const path: string[] = []
      let currentId: string | null = folderId
      const visited = new Set<string>()
      
      while (currentId && !visited.has(currentId)) {
        visited.add(currentId)
        
        const { data, error } = await supabase
          .from('folders')
          .select('name, parent_id')
          .eq('id', currentId)
          .single() as { data: { name: string; parent_id: string | null } | null; error: any }
        
        if (error) {
          throw error
        }
        
        if (data) {
          path.unshift(data.name) // Adicionar no início para manter ordem correta
          currentId = data.parent_id
        } else {
          break
        }
      }
      
      console.log('✅ Caminho obtido:', path)
      
      return {
        success: true,
        data: path
      }
      
    } catch (error: any) {
      console.error('❌ Erro ao obter caminho da pasta:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor',
        data: []
      }
    }
  }
  
  /**
   * Sincronização completa - buscar folders e flows organizados
   */
  static async syncFoldersAndFlows(): Promise<FolderResult<{ folders: FolderData[], flowsByFolder: Record<string, any[]> }>> {
    try {
      console.log('🔄 Sincronizando folders e flows...')
      
      // Buscar todas as pastas
      const foldersResult = await this.getAllFolders()
      if (!foldersResult.success) {
        throw new Error(foldersResult.error)
      }
      
      const folders = foldersResult.folders || []
      const flowsByFolder: Record<string, any[]> = {}
      
      // Buscar flows para cada pasta + raiz
      const folderIds = ['root', ...folders.map(f => f.id)]
      
      await Promise.all(
        folderIds.map(async (folderId) => {
          const actualFolderId = folderId === 'root' ? null : folderId
          const flowsResult = await this.getFlowsByFolder(actualFolderId)
          
          if (flowsResult.success) {
            flowsByFolder[folderId] = flowsResult.data || []
          } else {
            flowsByFolder[folderId] = []
          }
        })
      )
      
      console.log('✅ Sincronização completa finalizada')
      
      return {
        success: true,
        data: {
          folders,
          flowsByFolder
        }
      }
      
    } catch (error: any) {
      console.error('❌ Erro na sincronização:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor',
        data: { folders: [], flowsByFolder: {} }
      }
    }
  }
  
  /**
   * Método híbrido para criar pastas (com ou sem autenticação)
   */
  static async createFolderHybrid(name: string, parentId: string | null = null): Promise<FolderCreateResult> {
    try {
      // Verificar se usuário está autenticado
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        // Usuário autenticado - usar método normal
        console.log('👤 Usuário autenticado, usando método padrão')
        return await this.createFolder(name, parentId)
      } else {
        // Usuário não autenticado - usar método anônimo
        console.log('🔓 Usuário não autenticado, usando método anônimo')
        return await this.createFolderAnonymous(name, parentId)
      }
      
    } catch (error: any) {
      console.error('❌ Erro no método híbrido de criação:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
  /**
   * Método híbrido para listar pastas (com ou sem autenticação)
   */
  static async getAllFoldersHybrid(): Promise<FolderListResult> {
    try {
      // Verificar se usuário está autenticado
      const { data: { user } } = await supabase.auth.getUser()
      
      if (user) {
        // Usuário autenticado - usar método normal
        console.log('👤 Usuário autenticado, usando método padrão')
        return await this.getAllFolders()
      } else {
        // Usuário não autenticado - usar método anônimo
        console.log('🔓 Usuário não autenticado, usando método anônimo')
        return await this.listFoldersAnonymous()
      }
      
    } catch (error: any) {
      console.error('❌ Erro no método híbrido de listagem:', error)
      return {
        success: false,
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
}
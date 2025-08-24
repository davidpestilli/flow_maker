// flowService.ts - Orquestrador dos serviços de fluxo (Refatorado) + Folders
export type { 
  FlowData, 
  FlowRecord, 
  FlowResult, 
  FlowLoadResult, 
  FlowListResult, 
  FlowSaveResult, 
  FlowPublicResult, 
  FlowDuplicateResult, 
  FlowAnalytics, 
  FlowAnalyticsResult,
  // 🆕 Tipos de Folders
  FolderData,
  FolderRecord,
  FolderResult,
  FolderListResult,
  FolderCreateResult,
  FolderMoveResult
} from './FlowServiceFiles/flowTypes'

export { ContainerUtilities } from './FlowServiceFiles/containerUtilities'
export { FlowDataProcessing } from './FlowServiceFiles/flowDataProcessing'
export { FlowCoreOperations } from './FlowServiceFiles/flowCoreOperations'
export { FlowPublicOperations } from './FlowServiceFiles/flowPublicOperations'
export { FlowManagementOperations } from './FlowServiceFiles/flowManagementOperations'
// 🆕 Export Folder Operations
export { FolderOperations } from './FlowServiceFiles/folderOperations'
// 🎬 Export Video Operations
export { VideoOperations } from './FlowServiceFiles/videoOperations'
export type { VideoUploadResult, VideoDeleteResult } from './FlowServiceFiles/videoOperations'
// 🖼️ Export Image Operations
export { ImageOperations } from './FlowServiceFiles/imageOperations'
export type { ImageUploadResult, ImageDeleteResult, ImagePasteResult } from './FlowServiceFiles/imageOperations'

import { FlowCoreOperations } from './FlowServiceFiles/flowCoreOperations'
import { FlowPublicOperations } from './FlowServiceFiles/flowPublicOperations'
import { FlowManagementOperations } from './FlowServiceFiles/flowManagementOperations'
import { FolderOperations } from './FlowServiceFiles/folderOperations'
import { VideoOperations } from './FlowServiceFiles/videoOperations'
import { ImageOperations } from './FlowServiceFiles/imageOperations'

/**
 * Classe principal FlowService - mantém compatibilidade total + Folders
 */
export class FlowService {
  // ===============================================
  // OPERAÇÕES DE FLOWS (EXISTENTES)
  // ===============================================
  
  static async saveFlow(flowData: import('./FlowServiceFiles/flowTypes').FlowData) {
    return FlowCoreOperations.saveFlow(flowData)
  }

  static async loadFlows() {
    return FlowCoreOperations.loadFlows()
  }

  static async loadFlow(flowId: string) {
    return FlowCoreOperations.loadFlow(flowId)
  }

  static async loadPublicFlow(flowId: string) {
    return FlowCoreOperations.loadPublicFlow(flowId)
  }

  static async getAllFlows() {
    return FlowCoreOperations.getAllFlows()
  }

  static async checkConnection() {
    return FlowCoreOperations.checkConnection()
  }

  // Operações públicas
  static async makeFlowPublic(flowId: string) {
    return FlowPublicOperations.makeFlowPublic(flowId)
  }

  static async makeFlowPrivate(flowId: string) {
    return FlowPublicOperations.makeFlowPrivate(flowId)
  }

  static async logFlowView(flowId: string) {
    return FlowPublicOperations.logFlowView(flowId)
  }

  static async getFlowAnalytics(flowId: string) {
    return FlowPublicOperations.getFlowAnalytics(flowId)
  }

  // Operações de gerenciamento
  static async deleteFlow(flowId: string) {
    return FlowManagementOperations.deleteFlow(flowId)
  }

  static async duplicateFlow(originalFlowId: string, newTitle: string) {
    return FlowManagementOperations.duplicateFlow(originalFlowId, newTitle)
  }

  static async testConnection() {
    return FlowManagementOperations.testConnection()
  }
  
  // ===============================================
  // 🆕 OPERAÇÕES DE FOLDERS (NOVAS)
  // ===============================================
  
  /**
   * Criar nova pasta
   */
  static async createFolder(name: string, parentId: string | null = null) {
    return FolderOperations.createFolder(name, parentId)
  }
  
  /**
   * Mover flow para pasta
   */
  static async moveFlowToFolder(flowId: string, folderId: string | null = null) {
    return FolderOperations.moveFlowToFolder(flowId, folderId)
  }
  
  /**
   * Renomear pasta
   */
  static async renameFolder(folderId: string, newName: string) {
    return FolderOperations.renameFolder(folderId, newName)
  }
  
  /**
   * Deletar pasta (apenas se vazia)
   */
  static async deleteFolder(folderId: string) {
    return FolderOperations.deleteFolder(folderId)
  }
  
  /**
   * Buscar todas as pastas com hierarquia
   */
  static async getAllFolders() {
    return FolderOperations.getAllFolders()
  }

  // ===============================================
  // 🎬 OPERAÇÕES DE VÍDEOS (NOVAS)
  // ===============================================
  
  /**
   * Upload de vídeo para um nó específico
   */
  static async uploadVideo(file: File, nodeId: string) {
    return VideoOperations.uploadVideo(file, nodeId)
  }
  
  /**
   * Deletar vídeo do storage
   */
  static async deleteVideo(videoUrl: string) {
    return VideoOperations.deleteVideo(videoUrl)
  }
  
  /**
   * Listar vídeos de um nó específico
   */
  static async listNodeVideos(nodeId: string) {
    return VideoOperations.listNodeVideos(nodeId)
  }
  
  /**
   * Verificar se o bucket de vídeos está configurado
   */
  static async checkVideoBucket() {
    return VideoOperations.checkVideoBucket()
  }

  // ===============================================
  // 🖼️ OPERAÇÕES DE IMAGENS (NOVAS)
  // ===============================================
  
  /**
   * Upload de imagem para um nó específico
   */
  static async uploadImage(file: File, nodeId: string) {
    return ImageOperations.uploadImage(file, nodeId)
  }
  
  /**
   * Processar imagem colada do clipboard
   */
  static async handleImagePaste(clipboardItems: ClipboardItem[], nodeId: string) {
    return ImageOperations.handleImagePaste(clipboardItems, nodeId)
  }
  
  /**
   * Deletar imagem do storage
   */
  static async deleteImage(imageUrl: string) {
    return ImageOperations.deleteImage(imageUrl)
  }
  
  /**
   * Listar imagens de um nó específico
   */
  static async listNodeImages(nodeId: string) {
    return ImageOperations.listNodeImages(nodeId)
  }
  
  /**
   * Verificar se o bucket de imagens está configurado
   */
  static async checkImageBucket() {
    return ImageOperations.checkImageBucket()
  }
  
  /**
   * Buscar estatísticas de pastas
   */
  static async getFolderStats() {
    return FolderOperations.getFolderStats()
  }
  
  /**
   * Mover pasta para outro pai
   */
  static async moveFolderToParent(folderId: string, newParentId: string | null) {
    return FolderOperations.moveFolderToParent(folderId, newParentId)
  }
  
  /**
   * Buscar flows de uma pasta específica
   */
  static async getFlowsByFolder(folderId: string | null) {
    return FolderOperations.getFlowsByFolder(folderId)
  }
  
  /**
   * Obter caminho completo de uma pasta (breadcrumb)
   */
  static async getFolderPath(folderId: string) {
    return FolderOperations.getFolderPath(folderId)
  }
  
  /**
   * Sincronização completa de folders e flows
   */
  static async syncFoldersAndFlows() {
    return FolderOperations.syncFoldersAndFlows()
  }
  
  /**
   * Criar pasta com sistema híbrido (com ou sem autenticação)
   */
  static async createFolderHybrid(name: string, parentId: string | null = null) {
    return FolderOperations.createFolderHybrid(name, parentId)
  }
  
  /**
   * Listar todas as pastas com sistema híbrido (com ou sem autenticação)
   */
  static async getAllFoldersHybrid() {
    return FolderOperations.getAllFoldersHybrid()
  }
  
  /**
   * Criar pasta anônima (sem autenticação)
   */
  static async createFolderAnonymous(name: string, parentId: string | null = null) {
    return FolderOperations.createFolderAnonymous(name, parentId)
  }
  
  /**
   * Listar pastas anônimas (sem autenticação)
   */
  static async listFoldersAnonymous() {
    return FolderOperations.listFoldersAnonymous()
  }
  
  // ===============================================
  // OPERAÇÕES HÍBRIDAS (FLOWS + FOLDERS)
  // ===============================================
  
  /**
   * Sincronização completa de flows e folders
   * @param includeAllFlows Se true, carrega todos os fluxos. Se false, apenas do usuário logado
   */
  static async syncAll(includeAllFlows: boolean = true) {
    try {
      console.log('🔄 Sincronizando flows e folders...', includeAllFlows ? '(todos)' : '(usuário atual)')
      
      const [flowsResult, foldersResult] = await Promise.all([
        includeAllFlows ? FlowCoreOperations.getAllFlows() : FlowCoreOperations.loadFlows(),
        FolderOperations.getAllFolders()
      ])
      
      return {
        success: flowsResult.success && foldersResult.success,
        flows: flowsResult.flows || [],
        folders: foldersResult.folders || [],
        error: flowsResult.error || foldersResult.error
      }
      
    } catch (error: any) {
      console.error('❌ Erro na sincronização completa:', error)
      return {
        success: false,
        flows: [],
        folders: [],
        error: error.message || 'Erro interno do servidor'
      }
    }
  }
  
}
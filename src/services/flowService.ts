// flowService.ts - Orquestrador dos serviços de fluxo (Refatorado)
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
  FlowAnalyticsResult 
} from './FlowServiceFiles/flowTypes'

export { ContainerUtilities } from './FlowServiceFiles/containerUtilities'
export { FlowDataProcessing } from './FlowServiceFiles/flowDataProcessing'
export { FlowCoreOperations } from './FlowServiceFiles/flowCoreOperations'
export { FlowPublicOperations } from './FlowServiceFiles/flowPublicOperations'
export { FlowManagementOperations } from './FlowServiceFiles/flowManagementOperations'

import { FlowCoreOperations } from './FlowServiceFiles/flowCoreOperations'
import { FlowPublicOperations } from './FlowServiceFiles/flowPublicOperations'
import { FlowManagementOperations } from './FlowServiceFiles/flowManagementOperations'

/**
 * Classe principal FlowService - mantém compatibilidade total
 */
export class FlowService {
  // Operações principais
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
}
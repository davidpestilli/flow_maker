// PainelResumo/containerUtilities.ts - Utilitários para containers
import type { Node } from 'reactflow'

export class ContainerUtilities {
  /**
   * Verifica se um tipo de nó é um container
   */
  static isContainerType(label: string): boolean {
    const containerTypes = ['container', 'swimlane', 'list', 'kanban', 'frame'];
    return containerTypes.includes(label);
  }

  /**
   * Valida dados de container
   */
  static validateContainerData(containerData: any): boolean {
    return containerData && 
           typeof containerData === 'object' &&
           Array.isArray(containerData.containedNodes);
  }

  /**
   * Cria dados padrão para container
   */
  static createDefaultContainerData(type: string): any {
    return {
      type: type,
      containedNodes: [],
      autoSnap: true,
      snapThreshold: 20,
      isCollapsed: false,
      title: `Container ${this.generateId().slice(0, 4)}`,
      ...(type === 'swimlane' && { lanes: [] }),
      ...(type === 'list' && { listItems: [] }),
      ...(type === 'kanban' && { columns: [] })
    };
  }

  /**
   * Gera ID único
   */
  static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Valida estrutura de containers no fluxo
   */
  static validateContainers(nodes: Node[]): { valid: boolean; error?: string } {
    try {
      const containerNodes = nodes.filter(node => this.isContainerType(node.data?.label));
      
      for (const container of containerNodes) {
        if (!container.data?.containerData) {
          return { valid: false, error: `Container ${container.id} não possui containerData` };
        }

        if (!this.validateContainerData(container.data.containerData)) {
          return { valid: false, error: `Container ${container.id} possui dados inválidos` };
        }

        // Validar nós contidos
        const containedNodes = container.data.containerData.containedNodes || [];
        for (const nodeId of containedNodes) {
          const node = nodes.find(n => n.id === nodeId);
          if (!node) {
            return { valid: false, error: `Container ${container.id} referencia nó inexistente: ${nodeId}` };
          }
          if (this.isContainerType(node.data?.label)) {
            return { valid: false, error: `Containers não podem conter outros containers: ${nodeId}` };
          }
        }
      }

      return { valid: true };
    } catch (error) {
      return { valid: false, error: error instanceof Error ? error.message : 'Erro de validação' };
    }
  }

  /**
   * Restaura dados de containers após carregar do banco
   */
  static restoreContainerData(nodes: any[]): Node[] {
    return nodes.map(node => {
      // Se é um container, garantir que tenha dados válidos
      if (this.isContainerType(node.data?.label)) {
        const containerData = node.data.containerData;
        
        if (!containerData) {
          // Criar dados padrão se não existirem
          node.data.containerData = this.createDefaultContainerData(node.data.label);
        } else {
          // Validar e completar dados existentes
          const defaults = this.createDefaultContainerData(containerData.type);
          node.data.containerData = {
            ...defaults,
            ...containerData,
            // Garantir campos obrigatórios
            containedNodes: containerData.containedNodes || [],
            autoSnap: containerData.autoSnap !== false,
            snapThreshold: containerData.snapThreshold || defaults.snapThreshold
          };
        }

        // Garantir Z-index baixo para containers
        node.zIndex = 1;
      }

      return node;
    });
  }

  /**
   * Prepara configurações de containers
   */
  static prepareContainerSettings(nodes: Node[]): any {
    const containerNodes = nodes.filter(node => this.isContainerType(node.data?.label));
    
    return {
      default_snap_threshold: 20,
      auto_snap_enabled: true,
      container_z_index: 1,
      total_containers: containerNodes.length,
      container_types: [...new Set(containerNodes.map(n => n.data?.label))]
    };
  }
}
// types/containers.ts - Tipos e interfaces para o sistema de containers

export type ContainerType = 
  | 'containerSimple'
  | 'poolHorizontal3' 
  | 'poolHorizontalAlt'
  | 'poolVertical3'
  | 'poolVerticalAlt'
  | 'listContainer';

export interface LaneData {
  id: string;
  label: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  containedNodes: string[]; // IDs dos nós dentro desta lane
}

export interface ListItem {
  id: string;
  text: string;
  completed?: boolean;
  bulletStyle?: 'dot' | 'dash' | 'number' | 'arrow';
}

export interface ContainerData {
  type: ContainerType;
  title: string;
  titleEditable: boolean;
    laneEditable?: boolean;
  listEditable?: boolean;
  width?: number;
  height?: number;
  
  // Para pools com lanes
  lanes?: LaneData[];
  
  // Para containers de lista
  listItems?: ListItem[];
  listBulletStyle?: 'dot' | 'dash' | 'number' | 'arrow';
  
  // Nós contidos (para container simples)
  containedNodes: string[];
  
  // Propriedades visuais
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderStyle?: 'solid' | 'dashed' | 'dotted';
  titleBackgroundColor?: string;
  titleTextColor?: string;
  
  // Configurações de encaixe
  autoSnap: boolean;
  snapThreshold: number; // Porcentagem de overlap para encaixe (padrão 50%)
  
  // Dimensões mínimas
  minWidth: number;
  minHeight: number;
}

export interface ContainerNodeData {
  label: string;
  containerData: ContainerData;
  
  // Propriedades padrão do nó
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  fontSize?: number;
  fontWeight?: string;
  
  // Z-index baixo para ficar atrás das formas
  zIndex: number;
}

// Configurações padrão para cada tipo de container
export const DEFAULT_CONTAINER_CONFIGS: Record<ContainerType, Partial<ContainerData>> = {
  containerSimple: {
    title: 'Container',
    titleEditable: true,
    containedNodes: [],
    autoSnap: true,
    snapThreshold: 50,
    minWidth: 800,
    minHeight: 800,
    backgroundColor: '#f8fafc',
    borderColor: '#64748b',
    borderWidth: 2,
    borderStyle: 'solid',
    titleBackgroundColor: '#e2e8f0',
    titleTextColor: '#1e293b',
  },
  
  poolHorizontal3: {
    title: 'Pool',
    titleEditable: true,
    lanes: [
      {
        id: 'lane1',
        label: 'Lane 1',
        backgroundColor: '#f1f5f9',
        borderColor: '#64748b',
        textColor: '#1e293b',
        containedNodes: []
      },
      {
        id: 'lane2', 
        label: 'Lane 2',
        backgroundColor: '#f1f5f9',
        borderColor: '#64748b',
        textColor: '#1e293b',
        containedNodes: []
      },
      {
        id: 'lane3',
        label: 'Lane 3', 
        backgroundColor: '#f1f5f9',
        borderColor: '#64748b',
        textColor: '#1e293b',
        containedNodes: []
      }
    ],
    containedNodes: [],
    autoSnap: true,
    snapThreshold: 50,
    minWidth: 1500,  // Para 5 formas horizontalmente
    minHeight: 750,  // Mantém altura atual
    backgroundColor: '#ffffff',
    borderColor: '#64748b',
    borderWidth: 2,
    borderStyle: 'solid',
  },
  
  poolHorizontalAlt: {
    title: 'Pool',
    titleEditable: true,
    lanes: [
      {
        id: 'lane1',
        label: 'Lane 1',
        backgroundColor: '#fef3c7',
        borderColor: '#d97706',
        textColor: '#92400e',
        containedNodes: []
      },
      {
        id: 'lane2',
        label: 'Lane 2', 
        backgroundColor: '#dbeafe',
        borderColor: '#2563eb',
        textColor: '#1d4ed8',
        containedNodes: []
      },
      {
        id: 'lane3',
        label: 'Lane 3',
        backgroundColor: '#dcfce7',
        borderColor: '#16a34a', 
        textColor: '#15803d',
        containedNodes: []
      }
    ],
    containedNodes: [],
    autoSnap: true,
    snapThreshold: 50,
    minWidth: 1500,
    minHeight: 750,
    backgroundColor: '#ffffff',
    borderColor: '#64748b',
    borderWidth: 2,
    borderStyle: 'solid',
  },
  
  poolVertical3: {
    title: 'Pool',
    titleEditable: true,
    lanes: [
      {
        id: 'lane1',
        label: 'Lane 1',
        backgroundColor: '#f1f5f9',
        borderColor: '#64748b',
        textColor: '#1e293b',
        containedNodes: []
      },
      {
        id: 'lane2',
        label: 'Lane 2',
        backgroundColor: '#f1f5f9', 
        borderColor: '#64748b',
        textColor: '#1e293b',
        containedNodes: []
      },
      {
        id: 'lane3',
        label: 'Lane 3',
        backgroundColor: '#f1f5f9',
        borderColor: '#64748b', 
        textColor: '#1e293b',
        containedNodes: []
      }
    ],
    containedNodes: [],
    autoSnap: true,
    snapThreshold: 50,
    minWidth: 650,   // Mantém largura atual  
    minHeight: 1500, // Para 5 formas verticalmente
    backgroundColor: '#ffffff',
    borderColor: '#64748b',
    borderWidth: 2,
    borderStyle: 'solid',
  },
  
  poolVerticalAlt: {
    title: 'Pool',
    titleEditable: true,
    lanes: [
      {
        id: 'lane1',
        label: 'Lane 1',
        backgroundColor: '#fef3c7',
        borderColor: '#d97706',
        textColor: '#92400e',
        containedNodes: []
      },
      {
        id: 'lane2',
        label: 'Lane 2',
        backgroundColor: '#dbeafe',
        borderColor: '#2563eb',
        textColor: '#1d4ed8', 
        containedNodes: []
      },
      {
        id: 'lane3',
        label: 'Lane 3',
        backgroundColor: '#dcfce7',
        borderColor: '#16a34a',
        textColor: '#15803d',
        containedNodes: []
      }
    ],
    containedNodes: [],
    autoSnap: true,
    snapThreshold: 50,
    minWidth: 650,
    minHeight: 1500,
    backgroundColor: '#ffffff',
    borderColor: '#64748b',
    borderWidth: 2,
    borderStyle: 'solid',
  },
  
  listContainer: {
    title: 'Lista',
    titleEditable: true,
    listItems: [
      { id: 'item1', text: 'Item 1', bulletStyle: 'dot' },
      { id: 'item2', text: 'Item 2', bulletStyle: 'dot' },
      { id: 'item3', text: 'Item 3', bulletStyle: 'dot' }
    ],
    listBulletStyle: 'dot',
    containedNodes: [],
    autoSnap: false, // Lista não aceita formas dentro
    snapThreshold: 0,
    minWidth: 250,
    minHeight: 300,
    backgroundColor: '#ffffff',
    borderColor: '#64748b',
    borderWidth: 2,
    borderStyle: 'solid',
    titleBackgroundColor: '#e2e8f0',
    titleTextColor: '#1e293b',
  }
};

// Configurações de Z-Index para o sistema
export const Z_INDEX_CONFIG = {
  CONTAINERS: 1,
  CONNECTIONS: 5,
  NORMAL_NODES: 10,
  SELECTED_NODES: 20,
  HANDLES: 30,
  EDITING_OVERLAY: 40,
  MODAL: 1000
} as const;

// Utilitários para trabalhar com containers
export const ContainerUtils = {
  /**
   * Cria dados padrão para um tipo de container
   */
  createDefaultContainerData: (type: ContainerType): ContainerData => {
    const defaultConfig = DEFAULT_CONTAINER_CONFIGS[type];
    return {
      type,
      titleEditable: true,
      containedNodes: [],
      autoSnap: true,
      snapThreshold: 50,
      minWidth: 300,
      minHeight: 200,
      ...defaultConfig,
    } as ContainerData;
  },

  /**
   * Verifica se um tipo é um container
   */
  isContainerType: (nodeType: string): nodeType is ContainerType => {
    return [
      'containerSimple',
      'poolHorizontal3', 
      'poolHorizontalAlt',
      'poolVertical3',
      'poolVerticalAlt',
      'listContainer'
    ].includes(nodeType as ContainerType);
  },

  /**
   * Verifica se um container aceita formas dentro
   */
  acceptsNodes: (containerType: ContainerType): boolean => {
    return containerType !== 'listContainer';
  },

  /**
   * Gera ID único para lanes ou items
   */
  generateId: (): string => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
};
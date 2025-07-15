// src/types/folderTypes.ts - Tipos e Interfaces para Sistema de Pastas

/**
 * Interface principal para representar uma pasta no sistema
 */
export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // null = está na pasta Raiz
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Interface estendida com informações calculadas dinamicamente
 */
export interface FolderWithStats extends Folder {
  flowCount: number; // Número de fluxos nesta pasta
  subfolderCount: number; // Número de subpastas
  isEmpty: boolean; // true se não tem fluxos nem subpastas
  hasContent: boolean; // true se tem pelo menos um fluxo ou subpasta
}

/**
 * Interface para navegação e breadcrumbs
 */
export interface BreadcrumbItem {
  id: string | null; // null = Raiz
  name: string;
  isRoot: boolean;
}

/**
 * Interface para operações de pasta
 */
export interface FolderOperation {
  type: 'create' | 'delete' | 'copy' | 'move' | 'rename';
  folderId?: string;
  targetFolderId?: string | null;
  data?: Partial<Folder>;
}

/**
 * Interface para o estado de navegação de pastas
 */
export interface FolderNavigationState {
  currentFolderId: string | null; // null = Raiz
  breadcrumbs: BreadcrumbItem[];
  selectedFolderIds: string[]; // Para seleção múltipla
  isViewingFolderContent: boolean; // true = mostrando fluxos da pasta
}

/**
 * Interface para props de componentes de pasta
 */
export interface FolderComponentProps {
  folders: Folder[];
  flows: any[]; // PublishedFlow[] - evitando import circular
  navigationState: FolderNavigationState;
  onNavigateToFolder: (folderId: string | null) => void;
  onCreateFolder: (name: string, parentId: string | null) => void;
  onDeleteFolders: (folderIds: string[]) => void;
  onCopyFolder: (folderId: string, targetParentId: string | null) => void;
  onMoveFlow: (flowId: string, targetFolderId: string | null) => void;
  onToggleFolderSelection: (folderId: string) => void;
  onToggleViewContent: () => void;
}

/**
 * Interface para validação de operações
 */
export interface FolderValidationResult {
  isValid: boolean;
  errorMessage?: string;
  warningMessage?: string;
}

/**
 * Constantes para o sistema de pastas
 */
export const FOLDER_CONSTANTS = {
  MAX_NAME_LENGTH: 50,
  MAX_DEPTH_LEVELS: 10, // Limite de profundidade (se necessário)
  ROOT_FOLDER_ID: null,
  ROOT_FOLDER_NAME: 'Raiz',
  
  // Cores para feedback visual
  COLORS: {
    EMPTY: '#f3f4f6',
    EMPTY_BORDER: '#d1d5db',
    WITH_CONTENT: '#dbeafe',
    WITH_CONTENT_BORDER: '#3b82f6',
    SELECTED: '#fef3c7',
    SELECTED_BORDER: '#f59e0b',
  },
  
  // Ícones
  ICONS: {
    FOLDER_EMPTY: '📁',
    FOLDER_FULL: '📂',
    ROOT: '🏠',
    FLOW: '📄',
  }
} as const;

/**
 * Utilitários para trabalhar com tipos
 */
export type FolderTree = {
  folder: FolderWithStats;
  children: FolderTree[];
  flows: any[]; // PublishedFlow[]
};

export type FolderDropdownOption = {
  value: string | null;
  label: string;
  level: number; // Para indentação visual
  isRoot: boolean;
};

// PublishedFlow é importado de useAppState para evitar duplicação
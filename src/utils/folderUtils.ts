// src/utils/folderUtils.ts - Funções utilitárias para sistema de pastas

import type { 
  Folder, 
  FolderWithStats, 
  BreadcrumbItem, 
  FolderTree,
  FolderDropdownOption,
  FolderValidationResult,
  PublishedFlow 
} from '../types/folderTypes';
import { FOLDER_CONSTANTS } from '../types/folderTypes';

/**
 * 🔢 ESTATÍSTICAS E CÁLCULOS DINÂMICOS
 */

/**
 * Calcula estatísticas de uma pasta (fluxos, subpastas, etc.)
 */
export const calculateFolderStats = (
  folder: Folder,
  allFolders: Folder[],
  allFlows: PublishedFlow[]
): FolderWithStats => {
  const flowCount = allFlows.filter(flow => flow.folderId === folder.id).length;
  const subfolderCount = allFolders.filter(subfolder => subfolder.parentId === folder.id).length;
  
  return {
    ...folder,
    flowCount,
    subfolderCount,
    isEmpty: flowCount === 0 && subfolderCount === 0,
    hasContent: flowCount > 0 || subfolderCount > 0,
  };
};

/**
 * Calcula estatísticas para múltiplas pastas
 */
export const calculateAllFolderStats = (
  folders: Folder[],
  flows: PublishedFlow[]
): FolderWithStats[] => {
  return folders.map(folder => calculateFolderStats(folder, folders, flows));
};

/**
 * 🧭 NAVEGAÇÃO E BREADCRUMBS
 */

/**
 * Gera breadcrumbs para navegação baseado na pasta atual
 */
export const generateBreadcrumbs = (
  currentFolderId: string | null,
  allFolders: Folder[]
): BreadcrumbItem[] => {
  if (currentFolderId === null) {
    return [{
      id: null,
      name: FOLDER_CONSTANTS.ROOT_FOLDER_NAME,
      isRoot: true
    }];
  }

  const breadcrumbs: BreadcrumbItem[] = [];
  let currentFolder = allFolders.find(f => f.id === currentFolderId);
  
  // Construir caminho de volta até a raiz
  while (currentFolder) {
    breadcrumbs.unshift({
      id: currentFolder.id,
      name: currentFolder.name,
      isRoot: false
    });
    
    const parentId = currentFolder.parentId;
    currentFolder = parentId 
      ? allFolders.find(f => f.id === parentId)
      : undefined;
  }
  
  // Adicionar raiz no início
  breadcrumbs.unshift({
    id: null,
    name: FOLDER_CONSTANTS.ROOT_FOLDER_NAME,
    isRoot: true
  });
  
  return breadcrumbs;
};

/**
 * 🌳 HIERARQUIA E ÁRVORE
 */

/**
 * Constrói árvore hierárquica de pastas
 */
export const buildFolderTree = (
  folders: Folder[],
  flows: PublishedFlow[],
  parentId: string | null = null
): FolderTree[] => {
  const foldersWithStats = calculateAllFolderStats(folders, flows);
  
  return foldersWithStats
    .filter(folder => folder.parentId === parentId)
    .map(folder => ({
      folder,
      children: buildFolderTree(folders, flows, folder.id),
      flows: flows.filter(flow => flow.folderId === folder.id)
    }));
};

/**
 * Obtém todas as subpastas de uma pasta (recursivamente)
 */
export const getAllSubfolders = (
  folderId: string,
  allFolders: Folder[]
): Folder[] => {
  const directSubfolders = allFolders.filter(f => f.parentId === folderId);
  const allSubfolders = [...directSubfolders];
  
  directSubfolders.forEach(subfolder => {
    allSubfolders.push(...getAllSubfolders(subfolder.id, allFolders));
  });
  
  return allSubfolders;
};

/**
 * 📋 DROPDOWN E OPÇÕES
 */

/**
 * Gera opções para dropdown "Mover Para" com hierarquia
 */
export const generateFolderDropdownOptions = (
  folders: Folder[],
  excludeFolderId?: string
): FolderDropdownOption[] => {
  const options: FolderDropdownOption[] = [];
  
  // Adicionar opção Raiz
  options.push({
    value: null,
    label: `${FOLDER_CONSTANTS.ICONS.ROOT} ${FOLDER_CONSTANTS.ROOT_FOLDER_NAME}`,
    level: 0,
    isRoot: true
  });
  
  // Função recursiva para adicionar pastas
  const addFolderOptions = (parentId: string | null, level: number = 0) => {
    const subfolders = folders
      .filter(f => f.parentId === parentId && f.id !== excludeFolderId)
      .sort((a, b) => a.name.localeCompare(b.name));
    
    subfolders.forEach(folder => {
      const indent = '　'.repeat(level); // Espaço japonês para indentação
      options.push({
        value: folder.id,
        label: `${indent}${FOLDER_CONSTANTS.ICONS.FOLDER_EMPTY} ${folder.name}`,
        level: level + 1,
        isRoot: false
      });
      
      // Adicionar subpastas recursivamente
      addFolderOptions(folder.id, level + 1);
    });
  };
  
  addFolderOptions(null, 1);
  return options;
};

/**
 * ✅ VALIDAÇÃO
 */

/**
 * Valida nome de pasta
 */
export const validateFolderName = (name: string): FolderValidationResult => {
  if (!name || name.trim().length === 0) {
    return {
      isValid: false,
      errorMessage: 'Nome da pasta não pode estar vazio'
    };
  }
  
  if (name.length > FOLDER_CONSTANTS.MAX_NAME_LENGTH) {
    return {
      isValid: false,
      errorMessage: `Nome deve ter no máximo ${FOLDER_CONSTANTS.MAX_NAME_LENGTH} caracteres`
    };
  }
  
  if (name.includes('/') || name.includes('\\')) {
    return {
      isValid: false,
      errorMessage: 'Nome não pode conter barras (/ ou \\)'
    };
  }
  
  return { isValid: true };
};

/**
 * Valida se pasta pode ser deletada
 */
export const validateFolderDeletion = (
  folderId: string,
  allFolders: Folder[],
  allFlows: PublishedFlow[]
): FolderValidationResult => {
  const folder = allFolders.find(f => f.id === folderId);
  if (!folder) {
    return {
      isValid: false,
      errorMessage: 'Pasta não encontrada'
    };
  }
  
  const flowsInFolder = allFlows.filter(f => f.folderId === folderId);
  const subfolders = getAllSubfolders(folderId, allFolders);
  const totalFlows = flowsInFolder.length + 
    subfolders.reduce((acc, sf) => 
      acc + allFlows.filter(f => f.folderId === sf.id).length, 0
    );
  
  if (totalFlows > 0 || subfolders.length > 0) {
    return {
      isValid: true,
      warningMessage: `Esta ação deletará ${subfolders.length} subpasta(s) e ${totalFlows} fluxo(s). Esta ação não pode ser desfeita.`
    };
  }
  
  return { isValid: true };
};

/**
 * 🎨 VISUAL E ESTILO
 */

/**
 * Retorna classe CSS baseada no estado da pasta
 */
export const getFolderStyleClass = (
  folder: FolderWithStats,
  isSelected: boolean
): string => {
  if (isSelected) return 'folder-selected';
  if (folder.hasContent) return 'folder-with-content';
  return 'folder-empty';
};

/**
 * Retorna cor de background baseada no estado da pasta
 */
export const getFolderBackgroundColor = (
  folder: FolderWithStats,
  isSelected: boolean
): string => {
  if (isSelected) return FOLDER_CONSTANTS.COLORS.SELECTED;
  if (folder.hasContent) return FOLDER_CONSTANTS.COLORS.WITH_CONTENT;
  return FOLDER_CONSTANTS.COLORS.EMPTY;
};

/**
 * Retorna cor da borda baseada no estado da pasta
 */
export const getFolderBorderColor = (
  folder: FolderWithStats,
  isSelected: boolean
): string => {
  if (isSelected) return FOLDER_CONSTANTS.COLORS.SELECTED_BORDER;
  if (folder.hasContent) return FOLDER_CONSTANTS.COLORS.WITH_CONTENT_BORDER;
  return FOLDER_CONSTANTS.COLORS.EMPTY_BORDER;
};

/**
 * 🔧 UTILITÁRIOS GERAIS
 */

/**
 * Gera ID único para pasta
 */
export const generateFolderId = (): string => {
  return `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Encontra pasta por ID
 */
export const findFolderById = (
  folderId: string,
  folders: Folder[]
): Folder | undefined => {
  return folders.find(f => f.id === folderId);
};

/**
 * Verifica se uma pasta é ancestral de outra
 */
export const isFolderAncestor = (
  ancestorId: string,
  descendantId: string,
  allFolders: Folder[]
): boolean => {
  let currentFolder = allFolders.find(f => f.id === descendantId);
  
  while (currentFolder && currentFolder.parentId) {
    if (currentFolder.parentId === ancestorId) {
      return true;
    }
    currentFolder = allFolders.find(f => f.id === currentFolder!.parentId);
  }
  
  return false;
};
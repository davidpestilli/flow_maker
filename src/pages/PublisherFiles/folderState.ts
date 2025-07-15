// src/pages/PublisherFiles/folderState.ts - Estado específico para pastas no Publisher
import { useState } from 'react';
import { FlowService } from '../../services/flowService';
import type { Folder } from '../../types/folderTypes';

export interface PublisherFolderStateHook {
  folders: Folder[];
  setFolders: (folders: Folder[]) => void;
  initializeFolders: () => void;
  syncFoldersWithSupabase: () => Promise<void>;
}

export const usePublisherFolderState = (): PublisherFolderStateHook => {
  const [folders, setFolders] = useState<Folder[]>([]);

  const initializeFolders = () => {
    // Carregar pastas do Supabase primeiro, com fallback para localStorage
    syncFoldersWithSupabase().catch(() => {
      // Fallback: carregar do localStorage se Supabase falhar
      const savedFolders = localStorage.getItem('publisherFolders');
      if (savedFolders) {
        try {
          const parsedFolders = JSON.parse(savedFolders);
          setFolders(parsedFolders);
        } catch (error) {
          console.error('Erro ao carregar pastas do localStorage:', error);
          setFolders([]);
        }
      }
    });
  };

  const syncFoldersWithSupabase = async () => {
    try {
      console.log('🔄 Sincronizando pastas com Supabase...');
      
      const result = await FlowService.getAllFoldersHybrid();
      
      if (result.success && result.folders) {
        // Converter FolderData para Folder
        const convertedFolders: Folder[] = result.folders.map(folderData => ({
          id: folderData.id,
          name: folderData.name,
          parentId: folderData.parentId,
          createdAt: folderData.createdAt,
          updatedAt: folderData.updatedAt
        }));
        
        console.log(`✅ ${convertedFolders.length} pastas sincronizadas do Supabase`);
        setFolders(convertedFolders);
        
        // Salvar no localStorage como backup
        localStorage.setItem('publisherFolders', JSON.stringify(convertedFolders));
      } else {
        console.error('Erro ao sincronizar pastas:', result.error);
      }
    } catch (error) {
      console.error('Erro na sincronização com Supabase:', error);
      throw error;
    }
  };

  return {
    folders,
    setFolders,
    initializeFolders,
    syncFoldersWithSupabase
  };
};
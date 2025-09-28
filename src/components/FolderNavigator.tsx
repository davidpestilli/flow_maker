// src/components/FolderNavigator.tsx - Componente principal para navegação de pastas

import React, { useState } from 'react';
import type { 
  FolderWithStats, 
  FolderNavigationState, 
  BreadcrumbItem 
} from '../types/folderTypes';

import FolderBreadcrumbs from './FolderBreadcrumbs';
import FolderCommands from './FolderCommands';
import FolderList from './FolderList';
import CreateFolderModal from './CreateFolderModal';

interface FolderNavigatorProps {
  foldersWithStats: FolderWithStats[];
  navigationState: FolderNavigationState;
  breadcrumbs: BreadcrumbItem[];
  onNavigateToFolder: (folderId: string | null) => void;
  onNavigateToParent: () => void;
  onNavigateToRoot: () => void;
  onCreateFolder: (name: string) => Promise<{ success: boolean; error?: string }>;
  onDeleteSelectedFolders: () => Promise<{ success: boolean; error?: string; warning?: string }>;
  onCopyFolder: (folderId: string) => { success: boolean; error?: string };
  onToggleFolderSelection: (folderId: string) => void;
  onSelectAllFolders: () => void;
  onClearSelection: () => void;
  hasSelectedFolders: boolean;
  canNavigateBack: boolean;
  isAtRoot: boolean;
}

const FolderNavigator: React.FC<FolderNavigatorProps> = ({
  foldersWithStats,
  navigationState,
  breadcrumbs,
  onNavigateToFolder,
  onNavigateToParent,
  onNavigateToRoot,
  onCreateFolder,
  onDeleteSelectedFolders,
  onCopyFolder,
  onToggleFolderSelection,
  onSelectAllFolders,
  onClearSelection,
  hasSelectedFolders,
  canNavigateBack,
  isAtRoot
}) => {
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  // =============== HANDLERS ===============
  
  const handleCreateFolder = async (name: string) => {
    const result = await onCreateFolder(name);
    if (result.success) {
      setShowCreateModal(false);
    }
    return result;
  };

  const handleDeleteFolders = async () => {
    console.log('🔘 handleDeleteFolders chamado');
    console.log('📂 hasSelectedFolders:', hasSelectedFolders);

    if (!hasSelectedFolders) {
      console.log('❌ Nenhuma pasta selecionada (hasSelectedFolders=false)');
      return;
    }

    try {
      console.log('📞 Chamando onDeleteSelectedFolders...');
      const result = await onDeleteSelectedFolders();
      console.log('📋 Resultado da exclusão:', result);

      if (result.success) {
        console.log('✅ Exclusão bem-sucedida');
        setShowDeleteConfirmation(false);
        if (result.warning) {
          // Mostrar toast ou alert com o warning
          alert(result.warning);
        }
      } else if (result.error) {
        console.log('❌ Erro na exclusão:', result.error);
        alert(result.error);
      }
    } catch (error: any) {
      console.error('❌ Erro ao deletar pastas:', error);
      alert('Erro inesperado ao deletar pastas. Tente novamente.');
    }
  };

  const handleCopySelectedFolder = () => {
    if (navigationState.selectedFolderIds.length !== 1) {
      alert('Selecione exatamente uma pasta para copiar');
      return;
    }
    
    const result = onCopyFolder(navigationState.selectedFolderIds[0]);
    if (result.success) {
      onClearSelection();
    } else if (result.error) {
      alert(result.error);
    }
  };

  // =============== RENDER ===============
  
  return (
    <div style={{
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '12px',
      padding: '20px',
      marginTop: '20px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      
      {/* =============== HEADER =============== */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px',
        paddingBottom: '12px',
        borderBottom: '1px solid #f3f4f6'
      }}>
        <h3 style={{
          margin: 0,
          fontSize: '1.125rem',
          fontWeight: '600',
          color: '#374151',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          📁 Navegador de Pastas
          {hasSelectedFolders && (
            <span style={{
              backgroundColor: '#fef3c7',
              color: '#92400e',
              padding: '2px 8px',
              borderRadius: '12px',
              fontSize: '0.75rem',
              fontWeight: '500'
            }}>
              {navigationState.selectedFolderIds.length} selecionada(s)
            </span>
          )}
        </h3>
      </div>

      {/* =============== BREADCRUMBS =============== */}
      <FolderBreadcrumbs
        breadcrumbs={breadcrumbs}
        onNavigateToFolder={onNavigateToFolder}
      />

      {/* =============== COMANDOS =============== */}
      <FolderCommands
        hasSelectedFolders={hasSelectedFolders}
        canNavigateBack={canNavigateBack}
        isAtRoot={isAtRoot}
        selectedCount={navigationState.selectedFolderIds.length}
        isViewingContent={navigationState.isViewingFolderContent}
        onCreateFolder={() => setShowCreateModal(true)}
        onDeleteFolders={() => setShowDeleteConfirmation(true)}
        onCopyFolder={handleCopySelectedFolder}
        onNavigateBack={onNavigateToParent}
        onNavigateToRoot={onNavigateToRoot}
        onSelectAll={onSelectAllFolders}
        onClearSelection={onClearSelection}
      />

      {/* =============== LISTA DE PASTAS =============== */}
      {!navigationState.isViewingFolderContent && (
        <FolderList
          folders={foldersWithStats}
          selectedFolderIds={navigationState.selectedFolderIds}
          onFolderClick={onNavigateToFolder}
          onFolderSelect={onToggleFolderSelection}
        />
      )}

      {/* Indicador quando visualizando conteúdo */}
      {navigationState.isViewingFolderContent && (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          border: '2px dashed #cbd5e1',
          color: '#64748b',
          fontSize: '0.875rem'
        }}>
          📄 Visualizando fluxogramas da pasta atual
          <br />
          <small>Os cards dos fluxos aparecerão na área abaixo</small>
        </div>
      )}

      {/* =============== MODAIS =============== */}
      
      {/* Modal de Criação de Pasta */}
      {showCreateModal && (
        <CreateFolderModal
          onClose={() => setShowCreateModal(false)}
          onCreateFolder={handleCreateFolder}
          currentLocation={breadcrumbs[breadcrumbs.length - 1]?.name || 'Raiz'}
        />
      )}

      {/* Modal de Confirmação de Deleção */}
      {showDeleteConfirmation && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '12px',
            maxWidth: '400px',
            margin: '20px'
          }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#dc2626' }}>
              ⚠️ Confirmar Deleção
            </h3>
            <p style={{ margin: '0 0 20px 0', color: '#374151' }}>
              Tem certeza que deseja deletar {navigationState.selectedFolderIds.length} pasta(s)?
              <br />
              <strong>Esta ação não pode ser desfeita.</strong>
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowDeleteConfirmation(false)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #d1d5db',
                  backgroundColor: '#f9fafb',
                  color: '#374151',
                  cursor: 'pointer'
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteFolders}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #dc2626',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                Deletar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FolderNavigator;
// src/components/FolderList.tsx - Lista de pastas com seleção

import React from 'react';
import type { FolderWithStats } from '../types/folderTypes';
import { FOLDER_CONSTANTS } from '../types/folderTypes';
import { 
  getFolderBackgroundColor, 
  getFolderBorderColor 
} from '../utils/folderUtils';

interface FolderListProps {
  folders: FolderWithStats[];
  selectedFolderIds: string[];
  onFolderClick: (folderId: string) => void;
  onFolderSelect: (folderId: string) => void;
}

const FolderList: React.FC<FolderListProps> = ({
  folders,
  selectedFolderIds,
  onFolderClick,
  onFolderSelect
}) => {
  
  if (folders.length === 0) {
    return (
      <div style={{
        padding: '40px 20px',
        textAlign: 'center',
        color: '#6b7280',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
        border: '2px dashed #d1d5db'
      }}>
        <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📁</div>
        <div style={{ fontSize: '1rem', fontWeight: '500', marginBottom: '4px' }}>
          Nenhuma pasta neste local
        </div>
        <div style={{ fontSize: '0.875rem' }}>
          Clique em "Criar Pasta" para adicionar uma nova pasta
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
      gap: '12px',
      marginTop: '12px'
    }}>
      {folders.map((folder) => {
        const isSelected = selectedFolderIds.includes(folder.id);
        
        return (
          <div
            key={folder.id}
            style={{
              position: 'relative',
              padding: '16px',
              borderRadius: '8px',
              border: `2px solid ${getFolderBorderColor(folder, isSelected)}`,
              backgroundColor: getFolderBackgroundColor(folder, isSelected),
              cursor: 'pointer',
              transition: 'all 0.2s',
              userSelect: 'none'
            }}
            onClick={(e) => {
              e.preventDefault();
              if (e.ctrlKey || e.metaKey) {
                onFolderSelect(folder.id);
              } else {
                onFolderClick(folder.id);
              }
            }}
            onMouseEnter={(e) => {
              if (!isSelected) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSelected) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }
            }}
          >
            
            {/* Checkbox para seleção */}
            <div
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '20px',
                height: '20px',
                borderRadius: '4px',
                border: '2px solid #d1d5db',
                backgroundColor: isSelected ? '#3b82f6' : '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                color: 'white'
              }}
              onClick={(e) => {
                e.stopPropagation();
                onFolderSelect(folder.id);
              }}
            >
              {isSelected && '✓'}
            </div>

            {/* Ícone da pasta */}
            <div style={{
              fontSize: '2rem',
              marginBottom: '8px',
              textAlign: 'center'
            }}>
              {folder.hasContent ? FOLDER_CONSTANTS.ICONS.FOLDER_FULL : FOLDER_CONSTANTS.ICONS.FOLDER_EMPTY}
            </div>

            {/* Nome da pasta */}
            <div style={{
              fontWeight: '600',
              fontSize: '0.875rem',
              color: '#1f2937',
              marginBottom: '8px',
              textAlign: 'center',
              wordBreak: 'break-word',
              lineHeight: '1.2'
            }}>
              {folder.name}
            </div>

            {/* Estatísticas */}
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '12px',
              fontSize: '0.75rem',
              color: '#6b7280'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                padding: '2px 6px',
                borderRadius: '12px'
              }}>
                📄 {folder.flowCount}
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                padding: '2px 6px',
                borderRadius: '12px'
              }}>
                📁 {folder.subfolderCount}
              </div>
            </div>

            {/* Indicador de pasta vazia */}
            {folder.isEmpty && (
              <div style={{
                marginTop: '8px',
                padding: '4px 8px',
                backgroundColor: 'rgba(156, 163, 175, 0.2)',
                borderRadius: '12px',
                fontSize: '0.7rem',
                color: '#6b7280',
                textAlign: 'center'
              }}>
                Vazia
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FolderList;
// src/components/FolderCommands.tsx - Barra de comandos para pastas

import React from 'react';

interface FolderCommandsProps {
  hasSelectedFolders: boolean;
  canNavigateBack: boolean;
  isAtRoot: boolean;
  selectedCount: number;
  isViewingContent: boolean;
  onCreateFolder: () => void;
  onDeleteFolders: () => void;
  onCopyFolder: () => void;
  onNavigateBack: () => void;
  onNavigateToRoot: () => void;
  onSelectAll: () => void;
  onClearSelection: () => void;
}

const FolderCommands: React.FC<FolderCommandsProps> = ({
  hasSelectedFolders,
  canNavigateBack,
  isAtRoot,
  selectedCount,
  isViewingContent,
  onCreateFolder,
  onDeleteFolders,
  onCopyFolder,
  onNavigateBack,
  onNavigateToRoot,
  onSelectAll,
  onClearSelection
}) => {
  
  const buttonStyle = {
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    color: '#374151',
    fontSize: '0.875rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  };

  const disabledButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#f9fafb',
    color: '#9ca3af',
    cursor: 'not-allowed',
    opacity: 0.6
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#3b82f6',
    border: '1px solid #3b82f6',
    color: 'white'
  };

  const dangerButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#dc2626',
    border: '1px solid #dc2626',
    color: 'white'
  };

  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px',
      marginBottom: '16px',
      padding: '12px',
      backgroundColor: '#f8fafc',
      borderRadius: '8px',
      border: '1px solid #e5e7eb'
    }}>
      
      {/* Comandos principais */}
      <button
        onClick={onCreateFolder}
        style={primaryButtonStyle}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
      >
        ➕ Criar Pasta
      </button>

      <button
        onClick={() => {
          console.log('🗑️ Botão deletar clicado');
          console.log('📂 hasSelectedFolders:', hasSelectedFolders);
          console.log('📊 selectedCount:', selectedCount);
          onDeleteFolders();
        }}
        disabled={!hasSelectedFolders}
        style={hasSelectedFolders ? dangerButtonStyle : disabledButtonStyle}
        onMouseEnter={(e) => {
          if (hasSelectedFolders) e.currentTarget.style.backgroundColor = '#b91c1c';
        }}
        onMouseLeave={(e) => {
          if (hasSelectedFolders) e.currentTarget.style.backgroundColor = '#dc2626';
        }}
      >
        🗑️ Deletar {selectedCount > 0 ? `(${selectedCount})` : 'Selecionada'}
      </button>

      <button
        onClick={onCopyFolder}
        disabled={selectedCount !== 1}
        style={selectedCount === 1 ? buttonStyle : disabledButtonStyle}
        onMouseEnter={(e) => {
          if (selectedCount === 1) e.currentTarget.style.backgroundColor = '#f3f4f6';
        }}
        onMouseLeave={(e) => {
          if (selectedCount === 1) e.currentTarget.style.backgroundColor = '#ffffff';
        }}
      >
        📋 Copiar Pasta
      </button>

      {/* Separador */}
      <div style={{
        width: '1px',
        backgroundColor: '#d1d5db',
        margin: '0 4px'
      }} />

      {/* Comandos de navegação */}
      {canNavigateBack && (
        <button
          onClick={onNavigateBack}
          style={buttonStyle}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
        >
          ⬆️ Voltar
        </button>
      )}

      {!isAtRoot && (
        <button
          onClick={onNavigateToRoot}
          style={buttonStyle}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
        >
          🏠 Ir para Raiz
        </button>
      )}

      {/* Separador */}
      <div style={{
        width: '1px',
        backgroundColor: '#d1d5db',
        margin: '0 4px'
      }} />

      {/* Comandos de seleção */}
      <button
        onClick={onSelectAll}
        style={buttonStyle}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
      >
        ☑️ Selecionar Todas
      </button>

      {hasSelectedFolders && (
        <button
          onClick={onClearSelection}
          style={buttonStyle}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
        >
          ❌ Limpar Seleção
        </button>
      )}
    </div>
  );
};

export default FolderCommands;
import React, { useState, useRef, useEffect } from 'react';
import { FOLDER_CONSTANTS } from '../types/folderTypes';

interface CreateFolderModalProps {
  onClose: () => void;
  onCreateFolder: (name: string) => Promise<{ success: boolean; error?: string }>;
  currentLocation: string;
}

const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  onClose,
  onCreateFolder,
  currentLocation
}) => {
  const [folderName, setFolderName] = useState('');
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleCreate = async () => {
    if (!folderName.trim()) {
      setError('Nome da pasta não pode estar vazio');
      return;
    }

    if (folderName.length > FOLDER_CONSTANTS.MAX_NAME_LENGTH) {
      setError(`Nome deve ter no máximo ${FOLDER_CONSTANTS.MAX_NAME_LENGTH} caracteres`);
      return;
    }

    setIsCreating(true);
    setError('');

    const result = await onCreateFolder(folderName);
    
    if (result.success) {
      onClose();
    } else {
      setError(result.error || 'Erro ao criar pasta');
    }
    
    setIsCreating(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreate();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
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
        width: '90%',
        margin: '20px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)'
      }}>
        
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <span style={{ fontSize: '1.5rem' }}>📁</span>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600', color: '#1f2937' }}>
              Criar Nova Pasta
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.875rem', color: '#6b7280' }}>
              Local: {currentLocation}
            </p>
          </div>
        </div>

        {/* Input */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display: 'block',
            fontSize: '0.875rem',
            fontWeight: '500',
            color: '#374151',
            marginBottom: '6px'
          }}>
            Nome da Pasta
          </label>
          <input
            ref={inputRef}
            type="text"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Digite o nome da pasta..."
            maxLength={FOLDER_CONSTANTS.MAX_NAME_LENGTH}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '0.875rem',
              outline: 'none',
              transition: 'border-color 0.2s',
              boxSizing: 'border-box'
            }}
            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
            onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
          />
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '4px',
            fontSize: '0.75rem',
            color: '#6b7280'
          }}>
            <span>
              {error && <span style={{ color: '#dc2626' }}>{error}</span>}
            </span>
            <span>
              {folderName.length}/{FOLDER_CONSTANTS.MAX_NAME_LENGTH}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end'
        }}>
          <button
            onClick={onClose}
            disabled={isCreating}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              backgroundColor: '#f9fafb',
              color: '#374151',
              cursor: isCreating ? 'not-allowed' : 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleCreate}
            disabled={isCreating || !folderName.trim()}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #3b82f6',
              backgroundColor: isCreating || !folderName.trim() ? '#9ca3af' : '#3b82f6',
              color: 'white',
              cursor: isCreating || !folderName.trim() ? 'not-allowed' : 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            {isCreating ? 'Criando...' : 'Criar Pasta'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateFolderModal;
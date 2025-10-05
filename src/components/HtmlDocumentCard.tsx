// src/components/HtmlDocumentCard.tsx - Card para documentos HTML no Publisher
import React, { useState } from 'react';
import type { PublishedDocument } from '../types/publishedDocument';
import type { FolderDropdownOption } from '../types/folderTypes';
import { FOLDER_CONSTANTS } from '../types/folderTypes';

interface HtmlDocumentCardProps {
  document: PublishedDocument;
  isSaving: boolean;
  saveResult?: { success: boolean; message: string };
  supabaseConnected: boolean | null;
  onView: (document: PublishedDocument) => void;
  onEdit: (documentId: string) => void;
  onShare: (document: PublishedDocument) => void;
  onClone: (document: PublishedDocument) => void;
  onSaveToSupabase: (documentId: string) => void;
  onDeleteSupabase: (documentId: string) => void;
  allDocuments: PublishedDocument[];
  isHighlighted?: boolean;
  
  // Props para sistema de pastas
  availableFolders?: FolderDropdownOption[];
  onMoveToFolder?: (documentId: string, targetFolderId: string | null) => void;
  currentFolderId?: string | null;

  // Props para bulk select
  isBulkSelectMode?: boolean;
  isSelected?: boolean;
  onToggleSelection?: () => void;
}

const HtmlDocumentCard: React.FC<HtmlDocumentCardProps> = ({
  document,
  isSaving,
  saveResult,
  supabaseConnected,
  onView,
  onEdit,
  onShare,
  onClone,
  onSaveToSupabase,
  onDeleteSupabase,
  allDocuments,
  isHighlighted = false,
  availableFolders = [],
  onMoveToFolder = () => {},
  currentFolderId,
  isBulkSelectMode = false,
  isSelected = false,
  onToggleSelection = () => {}
}) => {
  
  // Estados para dropdown "Mover Para"
  const [showMoveDropdown, setShowMoveDropdown] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  // Verificar se o sistema de pastas está habilitado
  const foldersEnabled = availableFolders.length > 0;

  // Handler para mover documento para pasta
  const handleMoveToFolder = async (targetFolderId: string | null) => {
    if (!document.id) return;
    
    try {
      setIsMoving(true);
      await onMoveToFolder(document.id, targetFolderId);
      setShowMoveDropdown(false);
    } catch (error) {
      console.error('Erro ao mover documento:', error);
    } finally {
      setIsMoving(false);
    }
  };

  // Obter nome da pasta atual
  const currentFolderName = availableFolders.find(f => f.value === currentFolderId)?.label || 'Raiz';
  
  // Filtrar pastas disponíveis (remover a pasta atual)
  const availableTargetFolders = availableFolders.filter(folder => folder.value !== currentFolderId);

  // Formatação de dados do documento
  const wordCount = document.word_count || 0;
  const readingTime = document.reading_time_minutes || 1;
  const publishedDate = document.published_at
    ? new Date(document.published_at).toLocaleDateString('pt-BR')
    : (document.updated_at ? new Date(document.updated_at).toLocaleDateString('pt-BR') : 'N/A');
  
  // Função para truncar texto
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Remover HTML tags para preview
  const getPlainTextPreview = (htmlContent: string, maxLength: number = 150) => {
    const plainText = htmlContent.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
    return truncateText(plainText, maxLength);
  };

  return (
    <div style={{ 
      position: 'relative',
      boxShadow: isHighlighted 
        ? '0 0 0 3px #fbbf24, 0 10px 15px -3px rgba(0, 0, 0, 0.1)' 
        : '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      transition: 'all 0.3s ease',
      animation: isHighlighted ? 'pulse 2s infinite' : 'none'
    }}>
      
      {/* Overlay para fechar dropdown quando clicado fora */}
      {showMoveDropdown && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 998
          }}
          onClick={() => setShowMoveDropdown(false)}
        />
      )}

      {/* Dropdown "Mover Para" */}
      {showMoveDropdown && foldersEnabled && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: '10px',
          right: '10px',
          backgroundColor: 'white',
          border: '1px solid #d1d5db',
          borderRadius: '8px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
          zIndex: 999,
          marginTop: '4px',
          maxHeight: '200px',
          overflowY: 'auto'
        }}>
          
          {/* Cabeçalho do dropdown */}
          <div style={{
            padding: '12px',
            borderBottom: '1px solid #e5e7eb',
            fontSize: '0.875rem',
            fontWeight: '600',
            color: '#374151'
          }}>
            Mover para:
          </div>
          
          {/* Opções de pastas */}
          <div style={{ padding: '8px' }}>
            
            {/* Opção Raiz */}
            <button
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '8px 12px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                fontSize: '0.875rem',
                color: '#374151',
                transition: 'background-color 0.15s'
              }}
              onClick={() => handleMoveToFolder(null)}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              📁 {FOLDER_CONSTANTS.ROOT_FOLDER_NAME}
            </button>
            
            {/* Outras pastas */}
            {availableTargetFolders.map((folder) => (
              <button
                key={folder.value}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  color: '#374151',
                  transition: 'background-color 0.15s'
                }}
                onClick={() => handleMoveToFolder(folder.value)}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                📁 {folder.label}
              </button>
            ))}
            
            {availableTargetFolders.length === 0 && (
              <div style={{
                padding: '12px',
                fontSize: '0.875rem',
                color: '#6b7280',
                textAlign: 'center',
                fontStyle: 'italic'
              }}>
                Nenhuma pasta disponível
              </div>
            )}
            
          </div>
          
          {/* Botão Cancelar */}
          <button
            style={{
              width: '100%',
              padding: '10px',
              borderTop: '1px solid #e5e7eb',
              border: 'none',
              backgroundColor: '#f9fafb',
              borderRadius: '0 0 8px 8px',
              cursor: 'pointer',
              fontSize: '0.875rem',
              color: '#6b7280',
              transition: 'background-color 0.15s'
            }}
            onClick={() => setShowMoveDropdown(false)}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Card Principal */}
      <div
        title={document.title}
        style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '20px',
        border: '1px solid #e5e7eb',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}>
        
        {/* Cabeçalho */}
        <div style={{ marginBottom: '16px' }}>
          
          {/* Status de publicação com checkbox de seleção */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {/* Checkbox para bulk select */}
              {isBulkSelectMode && (
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={onToggleSelection}
                  style={{
                    width: '18px',
                    height: '18px',
                    cursor: 'pointer',
                    accentColor: '#3b82f6'
                  }}
                />
              )}

              <span style={{
                backgroundColor: document.isPublic ? '#d1fae5' : '#fef3c7',
                color: document.isPublic ? '#065f46' : '#92400e',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: '500'
              }}>
                {document.isPublic ? '🌐 Público' : '🔒 Privado'}
              </span>
            </div>
            
            {/* Indicador de pasta */}
            {foldersEnabled && (
              <span style={{
                fontSize: '0.75rem',
                color: '#6b7280',
                backgroundColor: '#f3f4f6',
                padding: '2px 6px',
                borderRadius: '4px'
              }}>
                📁 {currentFolderName}
              </span>
            )}
          </div>
          
          {/* Título */}
          <h3 style={{
            fontSize: '1.25rem',
            fontWeight: '600',
            color: '#1f2937',
            marginBottom: '8px',
            lineHeight: '1.3'
          }}>
            {truncateText(document.title, 60)}
          </h3>
          
          {/* Estatísticas do documento */}
          <div style={{
            display: 'flex',
            gap: '12px',
            fontSize: '0.875rem',
            color: '#6b7280',
            marginBottom: '8px'
          }}>
            <span>📄 {wordCount} palavras</span>
            <span>⏱️ {readingTime}min leitura</span>
            <span>📅 {publishedDate}</span>
          </div>
          
        </div>

        {/* Preview do conteúdo */}
        <div style={{ 
          flex: '1',
          marginBottom: '16px'
        }}>
          {/* Descrição ou preview */}
          {document.description && (
            <p style={{
              fontSize: '0.875rem',
              color: '#4b5563',
              lineHeight: '1.5',
              marginBottom: '8px'
            }}>
              {truncateText(document.description, 100)}
            </p>
          )}
          
          {/* Preview do conteúdo HTML */}
          <p style={{
            fontSize: '0.8rem',
            color: '#6b7280',
            lineHeight: '1.4',
            fontStyle: 'italic'
          }}>
            {getPlainTextPreview(document.content)}
          </p>
          
          {/* Tags */}
          {document.tags && document.tags.length > 0 && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px',
              marginTop: '8px'
            }}>
              {document.tags.slice(0, 3).map((tag, index) => (
                <span
                  key={index}
                  style={{
                    backgroundColor: '#ede9fe',
                    color: '#7c3aed',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '0.7rem',
                    fontWeight: '500'
                  }}
                >
                  {tag}
                </span>
              ))}
              {document.tags.length > 3 && (
                <span style={{
                  color: '#6b7280',
                  fontSize: '0.7rem'
                }}>
                  +{document.tags.length - 3} mais
                </span>
              )}
            </div>
          )}
        </div>

        {/* Feedback de salvamento */}
        {saveResult && (
          <div style={{
            padding: '8px 12px',
            borderRadius: '6px',
            marginBottom: '12px',
            backgroundColor: saveResult.success ? '#d1fae5' : '#fee2e2',
            color: saveResult.success ? '#065f46' : '#991b1b',
            fontSize: '0.75rem',
            fontWeight: '500'
          }}>
            {saveResult.success ? '✅' : '❌'} {saveResult.message}
          </div>
        )}

        {/* Botões de ação */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          marginTop: '16px'
        }}>
          
          {/* Botão Visualizar */}
          <button
            onClick={() => onView(document)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #3b82f6',
              backgroundColor: '#3b82f6',
              color: 'white',
              fontSize: '0.75rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            👁️ Visualizar
          </button>

          {/* Botão Editar */}
          <button
            onClick={() => document.id && onEdit(document.id)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #059669',
              backgroundColor: '#059669',
              color: 'white',
              fontSize: '0.75rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            ✏️ Editar
          </button>

          {/* Botão Compartilhar */}
          <button
            onClick={() => onShare(document)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #7c3aed',
              backgroundColor: '#7c3aed',
              color: 'white',
              fontSize: '0.75rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            🔗 Compartilhar
          </button>

          {/* Botão Clonar */}
          <button
            onClick={() => onClone(document)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #d97706',
              backgroundColor: '#d97706',
              color: 'white',
              fontSize: '0.75rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            📋 Clonar
          </button>

          {/* Botão Mover Para - só mostra se folders estiver habilitado */}
          {foldersEnabled && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowMoveDropdown(!showMoveDropdown)}
                disabled={isMoving}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  border: '1px solid #6366f1',
                  backgroundColor: showMoveDropdown ? '#6366f1' : 'white',
                  color: showMoveDropdown ? 'white' : '#6366f1',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  cursor: isMoving ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                📁 {isMoving ? 'Movendo...' : 'Mover Para'}
                {!isMoving && (
                  <span style={{
                    fontSize: '0.6rem',
                    transform: showMoveDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s'
                  }}>
                    ▼
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Botão Salvar no Supabase */}
          {supabaseConnected && (
            <button
              onClick={() => document.id && onSaveToSupabase(document.id)}
              disabled={isSaving}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #10b981',
                backgroundColor: 'white',
                color: '#10b981',
                fontSize: '0.75rem',
                fontWeight: '500',
                cursor: isSaving ? 'not-allowed' : 'pointer'
              }}
            >
              💾 Salvar
            </button>
          )}

          {/* Botão Deletar do Supabase */}
          {supabaseConnected && (
            <button
              onClick={() => document.id && onDeleteSupabase(document.id)}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid #dc2626',
                backgroundColor: '#dc2626',
                color: 'white',
                fontSize: '0.75rem',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              🗑️ Deletar Supabase
            </button>
          )}

        </div>
      </div>
    </div>
  );
};

export default HtmlDocumentCard;
// src/components/FlowCard.tsx - VERSÃO ATUALIZADA com sistema de pastas

import React, { useState } from 'react';
import type { PublishedFlow } from '../hooks/useAppState';
import type { FolderDropdownOption } from '../types/folderTypes';
import { FOLDER_CONSTANTS } from '../types/folderTypes';

// 🆕 PROPS ATUALIZADAS para incluir sistema de pastas
interface FlowCardProps {
  flow: PublishedFlow;
  isSaving: boolean;
  saveResult?: { success: boolean; message: string };
  supabaseConnected: boolean | null;
  onView: (flow: PublishedFlow) => void;
  onEdit: (flowId: string) => void;
  onShare: (flow: PublishedFlow) => void;
  onClone: (flow: PublishedFlow) => void;
  onSaveToSupabase: (flowId: string) => void;
  onDeleteSupabase: (flowId: string) => void;
  allFlows: PublishedFlow[];
  isHighlighted?: boolean;
  
  // 🆕 NOVAS PROPS para sistema de pastas - opcionais para compatibilidade
  availableFolders?: FolderDropdownOption[];
  onMoveToFolder?: (flowId: string, targetFolderId: string | null) => void;
  currentFolderId?: string | null;
}

const FlowCard: React.FC<FlowCardProps> = ({
  flow,
  isSaving,
  saveResult,
  supabaseConnected,
  onView,
  onEdit,
  onShare,
  onClone,
  onSaveToSupabase,
  onDeleteSupabase,
  allFlows,
  isHighlighted = false,
  // 🆕 NOVAS PROPS - com valores padrão para compatibilidade
  availableFolders = [],
  onMoveToFolder = () => {},
  currentFolderId
}) => {
  
  // 🆕 ESTADOS para dropdown "Mover Para"
  const [showMoveDropdown, setShowMoveDropdown] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  
  // Verificar se o sistema de folders está habilitado
  const foldersEnabled = availableFolders.length > 0 && onMoveToFolder;

  // 🆕 HANDLER para mover fluxo para pasta
  const handleMoveToFolder = async (targetFolderId: string | null) => {
    if (targetFolderId === flow.folderId) {
      setShowMoveDropdown(false);
      return; // Já está na pasta de destino
    }

    setIsMoving(true);
    
    try {
      onMoveToFolder(flow.id, targetFolderId);
      setShowMoveDropdown(false);
      
      // Feedback visual
      const targetName = targetFolderId 
        ? availableFolders.find(f => f.value === targetFolderId)?.label || 'Pasta'
        : 'Raiz';
      
      console.log(`Fluxo "${flow.title}" movido para ${targetName}`);
      
    } catch (error) {
      console.error('Erro ao mover fluxo:', error);
    } finally {
      setIsMoving(false);
    }
  };

  // =============== COMPONENTE DROPDOWN PARA MOVER ===============
  const MoveToFolderDropdown = () => {
    if (!showMoveDropdown || !foldersEnabled) return null;

    return (
      <div style={{
        position: 'absolute',
        top: '100%',
        right: '0',
        zIndex: 1000,
        backgroundColor: 'white',
        border: '1px solid #d1d5db',
        borderRadius: '8px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)',
        minWidth: '250px',
        maxWidth: '350px',
        maxHeight: '300px',
        overflowY: 'auto'
      }}>
        
        {/* Header do dropdown */}
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid #f3f4f6',
          backgroundColor: '#f8fafc',
          borderRadius: '8px 8px 0 0'
        }}>
          <div style={{
            fontSize: '0.875rem',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '4px'
          }}>
            📁 Mover para pasta
          </div>
          <div style={{
            fontSize: '0.75rem',
            color: '#6b7280'
          }}>
            Fluxo: {flow.title}
          </div>
        </div>

        {/* Lista de pastas */}
        <div style={{ padding: '8px 0' }}>
          {availableFolders.map((folder) => {
            const isCurrentLocation = folder.value === flow.folderId;
            
            return (
              <button
                key={folder.value || 'root'}
                onClick={() => handleMoveToFolder(folder.value)}
                disabled={isCurrentLocation || isMoving}
                style={{
                  width: '100%',
                  padding: '10px 16px',
                  border: 'none',
                  backgroundColor: isCurrentLocation 
                    ? '#f3f4f6' 
                    : 'transparent',
                  color: isCurrentLocation 
                    ? '#9ca3af' 
                    : '#374151',
                  textAlign: 'left',
                  cursor: isCurrentLocation || isMoving 
                    ? 'not-allowed' 
                    : 'pointer',
                  fontSize: '0.875rem',
                  transition: 'background-color 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  if (!isCurrentLocation && !isMoving) {
                    e.currentTarget.style.backgroundColor = '#f9fafb';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isCurrentLocation && !isMoving) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <span>{folder.label}</span>
                {isCurrentLocation && (
                  <span style={{
                    marginLeft: 'auto',
                    fontSize: '0.75rem',
                    color: '#6b7280',
                    fontStyle: 'italic'
                  }}>
                    (atual)
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer do dropdown */}
        <div style={{
          padding: '8px 16px',
          borderTop: '1px solid #f3f4f6',
          backgroundColor: '#f8fafc',
          borderRadius: '0 0 8px 8px'
        }}>
          <button
            onClick={() => setShowMoveDropdown(false)}
            disabled={isMoving}
            style={{
              padding: '6px 12px',
              borderRadius: '4px',
              border: '1px solid #d1d5db',
              backgroundColor: 'white',
              color: '#374151',
              fontSize: '0.75rem',
              cursor: isMoving ? 'not-allowed' : 'pointer'
            }}
          >
            {isMoving ? 'Movendo...' : 'Cancelar'}
          </button>
        </div>
      </div>
    );
  };

  // =============== ESTILOS ===============
  const cardStyle = {
    position: 'relative' as const,
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '20px',
    border: isHighlighted 
      ? '2px solid #fbbf24' 
      : '1px solid #e5e7eb',
    boxShadow: isHighlighted 
      ? '0 4px 12px rgba(251, 191, 36, 0.25)' 
      : '0 2px 4px rgba(0, 0, 0, 0.1)',
    transition: 'all 0.3s ease',
    animation: isHighlighted 
      ? 'highlight-pulse 1s ease-in-out' 
      : 'none'
  };

  // =============== INDICADOR DE PASTA ATUAL ===============
  const getCurrentFolderInfo = () => {
    if (!flow.folderId) {
      return {
        name: FOLDER_CONSTANTS.ROOT_FOLDER_NAME,
        icon: FOLDER_CONSTANTS.ICONS.ROOT
      };
    }
    
    const folder = availableFolders.find(f => f.value === flow.folderId);
    return {
      name: folder?.label.replace(/^.*📁\s/, '') || 'Pasta Desconhecida',
      icon: '📁'
    };
  };

  const folderInfo = foldersEnabled ? getCurrentFolderInfo() : null;

  // =============== FUNÇÃO PARA IDENTIFICAR TIPO DE FLUXO ===============
  const getFlowType = () => {
    // Verificar se este fluxo está inserido como nó em outro fluxo
    const isSubFlow = allFlows.some(otherFlow => 
      otherFlow.id !== flow.id && 
      otherFlow.nodes.some(node => 
        node.data?.subFlowId === flow.id || 
        node.data?.linkedFlowId === flow.id ||
        (node.data?.content && typeof node.data.content === 'string' && 
         node.data.content.includes(flow.id))
      )
    );

    return {
      type: isSubFlow ? 'sub' : 'main',
      label: isSubFlow ? 'Sub-fluxo' : 'Principal',
      color: isSubFlow ? '#7c3aed' : '#059669',
      bgColor: isSubFlow ? '#f3e8ff' : '#dcfce7',
      icon: isSubFlow ? '🔗' : '📋'
    };
  };

  const flowType = getFlowType();

  return (
    <div style={cardStyle}>
      
      {/* =============== HEADER DO CARD =============== */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '12px'
      }}>
        
        {/* Título e informações */}
        <div style={{ flex: 1 }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '8px'
          }}>
            <h3 style={{
              margin: 0,
              fontSize: '1.125rem',
              fontWeight: '600',
              color: '#1f2937',
              lineHeight: '1.2'
            }}>
              {flow.title}
            </h3>
            
            {/* 🆕 BADGE DE TIPO DE FLUXO */}
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 8px',
              backgroundColor: flowType.bgColor,
              color: flowType.color,
              borderRadius: '12px',
              fontSize: '0.7rem',
              fontWeight: '600',
              border: `1px solid ${flowType.color}20`
            }}>
              <span>{flowType.icon}</span>
              <span>{flowType.label}</span>
            </span>
          </div>
          
          {/* 🆕 INDICADOR DE PASTA - só mostra se folders estiver habilitado */}
          {foldersEnabled && folderInfo && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 8px',
              backgroundColor: '#f8fafc',
              borderRadius: '6px',
              fontSize: '0.75rem',
              color: '#6b7280',
              marginBottom: '8px',
              width: 'fit-content'
            }}>
              <span>{folderInfo.icon}</span>
              <span>{folderInfo.name}</span>
            </div>
          )}

          {/* Informações do fluxo */}
          <div style={{
            fontSize: '0.875rem',
            color: '#6b7280',
            marginBottom: '12px'
          }}>
            {flow.nodes.length} nós • {flow.edges.length} conexões
            {flow.isPublic && (
              <span style={{
                marginLeft: '8px',
                padding: '2px 6px',
                backgroundColor: '#dcfce7',
                color: '#166534',
                borderRadius: '4px',
                fontSize: '0.7rem',
                fontWeight: '500'
              }}>
                🌐 Público
              </span>
            )}
          </div>
        </div>

        {/* Status de salvamento */}
        {(isSaving || saveResult) && (
          <div style={{
            fontSize: '0.75rem',
            padding: '4px 8px',
            borderRadius: '4px',
            fontWeight: '500',
            backgroundColor: isSaving 
              ? '#fef3c7' 
              : saveResult?.success 
                ? '#dcfce7' 
                : '#fecaca',
            color: isSaving 
              ? '#92400e' 
              : saveResult?.success 
                ? '#166534' 
                : '#991b1b'
          }}>
            {isSaving 
              ? '💾 Salvando...' 
              : saveResult?.success 
                ? '✅ Salvo' 
                : '❌ Erro'}
          </div>
        )}
      </div>

      {/* =============== BOTÕES DE AÇÃO =============== */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px',
        marginTop: '16px'
      }}>
        
        {/* Botões existentes do FlowCard */}
        <button
          onClick={() => onView(flow)}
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

        <button
          onClick={() => onEdit(flow.id)}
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

        <button
          onClick={() => onShare(flow)}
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

        <button
          onClick={() => onClone(flow)}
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

        {/* 🆕 BOTÃO MOVER PARA - só mostra se folders estiver habilitado */}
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

            {/* Dropdown Component */}
            <MoveToFolderDropdown />
          </div>
        )}

        {/* Botões de salvamento e exclusão (existentes) */}
        {supabaseConnected && (
          <button
            onClick={() => onSaveToSupabase(flow.id)}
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

        {supabaseConnected && (
          <button
            onClick={() => onDeleteSupabase(flow.id)}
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

      {/* =============== OVERLAY para fechar dropdown =============== */}
      {showMoveDropdown && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
          onClick={() => setShowMoveDropdown(false)}
        />
      )}

      {/* =============== CSS ANIMATION para highlight =============== */}
      <style>
        {`
          @keyframes highlight-pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.02); }
            100% { transform: scale(1); }
          }
        `}
      </style>
    </div>
  );
};

export default FlowCard;
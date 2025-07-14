// PainelResumo/FlowCardActionButtons.tsx - Botões de ação do FlowCard
import React from 'react';
import type { PublishedFlow } from "./FlowCardTypes";

interface FlowCardActionButtonsProps {
  flow: PublishedFlow;
  isSaving: boolean;
  isCloning: boolean;
  supabaseConnected: boolean | null;
  onView: (flow: PublishedFlow) => void;
  onEdit: (flowId: string) => void;
  onShare: (flow: PublishedFlow) => void;
  onSaveToSupabase: (flow: PublishedFlow) => void;
  handleClone: () => void;
}

export const FlowCardActionButtons: React.FC<FlowCardActionButtonsProps> = ({
  flow,
  isSaving,
  isCloning,
  supabaseConnected,
  onView,
  onEdit,
  onShare,
  onSaveToSupabase,
  handleClone
}) => {
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
        <button 
          onClick={() => onView(flow)}
          style={{
            flex: 1,
            padding: '8px 12px',
            backgroundColor: '#3b82f6',
            color: 'white',
            borderRadius: '4px',
            fontSize: '0.875rem',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            transition: 'background-color 0.2s'
          }}
        >
          <span>👁️</span>
          <span>Visualizar</span>
        </button>
        <button 
          onClick={() => onEdit(flow.id)}
          style={{
            flex: 1,
            padding: '8px 12px',
            backgroundColor: '#16a34a',
            color: 'white',
            borderRadius: '4px',
            fontSize: '0.875rem',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            transition: 'background-color 0.2s'
          }}
        >
          <span>✏️</span>
          <span>Editar</span>
        </button>
      </div>
      
      {/* Ações Secundárias - Reorganizadas lado a lado */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {/* Botão Clone - Nova funcionalidade */}
        <button 
          onClick={handleClone}
          disabled={isCloning}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            border: 'none',
            cursor: isCloning ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            transition: 'all 0.2s',
            backgroundColor: isCloning ? '#d1d5db' : '#8b5cf6',
            color: 'white',
            opacity: isCloning ? 0.7 : 1
          }}
          title="Criar uma cópia deste fluxograma"
        >
          <span>{isCloning ? '⏳' : '📄'}</span>
          <span>{isCloning ? 'Clonando...' : 'Clonar'}</span>
        </button>

        <button 
          onClick={() => onShare(flow)}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            transition: 'background-color 0.2s',
            backgroundColor: flow.isPublic ? '#dcfce7' : '#fef3c7',
            color: flow.isPublic ? '#166534' : '#d97706'
          }}
          title={flow.isPublic ? 'Gerenciar compartilhamento' : 'Disponibilizar publicamente'}
        >
          <span>{flow.isPublic ? '🔗' : '📤'}</span>
          <span>{flow.isPublic ? 'Público' : 'Compartilhar'}</span>
        </button>
        
        <button 
          onClick={() => onSaveToSupabase(flow)}
          disabled={!supabaseConnected || isSaving}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            border: 'none',
            cursor: supabaseConnected ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            transition: 'background-color 0.2s',
            backgroundColor: supabaseConnected ? '#dbeafe' : '#f3f4f6',
            color: supabaseConnected ? '#1e40af' : '#9ca3af'
          }}
          title="Salvar no Supabase"
        >
          <span>{isSaving ? '⏳' : '💾'}</span>
          <span>{isSaving ? 'Salvando...' : 'Salvar'}</span>
        </button>
      </div>
    </div>
  );
};
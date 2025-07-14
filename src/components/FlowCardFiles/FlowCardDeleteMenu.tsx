// PainelResumo/FlowCardDeleteMenu.tsx - Menu de exclusão do FlowCard
import React from 'react';

interface FlowCardDeleteMenuProps {
  deleteMenuOpen: boolean;
  setDeleteMenuOpen: (open: boolean) => void;
  supabaseConnected: boolean | null;
  onDeleteLocal: (flowId: string) => void;
  onDeleteSupabase: (flowId: string) => void;
  flowId: string;
}

export const FlowCardDeleteMenu: React.FC<FlowCardDeleteMenuProps> = ({
  deleteMenuOpen,
  setDeleteMenuOpen,
  supabaseConnected,
  onDeleteLocal,
  onDeleteSupabase,
  flowId
}) => {
  return (
    <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
      <button 
        onClick={() => setDeleteMenuOpen(!deleteMenuOpen)}
        style={{
          width: '100%',
          padding: '8px 12px',
          backgroundColor: '#fecaca',
          color: '#991b1b',
          borderRadius: '4px',
          fontSize: '0.75rem',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          transition: 'background-color 0.2s',
          minWidth: 0,
          maxWidth: '100%',
          overflow: 'hidden'
        }}
        title="Excluir fluxograma"
      >
        <span>🗑️</span>
        <span style={{ 
          overflow: 'hidden', 
          textOverflow: 'ellipsis', 
          whiteSpace: 'nowrap',
          minWidth: 0
        }}>
          Excl.
        </span>
        <span style={{ fontSize: '0.6rem', flexShrink: 0 }}>▼</span>
      </button>
      
      {deleteMenuOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: '4px',
          backgroundColor: 'white',
          border: '1px solid #d1d5db',
          borderRadius: '8px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
          zIndex: 10,
          minWidth: '200px',
          maxWidth: '250px'
        }}>
          <button
            onClick={() => {
              onDeleteLocal(flowId);
              setDeleteMenuOpen(false);
            }}
            style={{
              width: '100%',
              padding: '8px 16px',
              backgroundColor: 'transparent',
              border: 'none',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '0.875rem',
              color: '#374151',
              borderBottom: '1px solid #f3f4f6'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f9fafb';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            🗂️ Excluir apenas localmente
          </button>
          <button
            onClick={() => {
              onDeleteSupabase(flowId);
              setDeleteMenuOpen(false);
            }}
            disabled={!supabaseConnected}
            style={{
              width: '100%',
              padding: '8px 16px',
              backgroundColor: 'transparent',
              border: 'none',
              textAlign: 'left',
              cursor: supabaseConnected ? 'pointer' : 'not-allowed',
              fontSize: '0.875rem',
              color: supabaseConnected ? '#dc2626' : '#9ca3af'
            }}
            onMouseEnter={(e) => {
              if (supabaseConnected) {
                e.currentTarget.style.backgroundColor = '#fef2f2';
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            💾🗑️ Excluir do Supabase
          </button>
        </div>
      )}
    </div>
  );
};
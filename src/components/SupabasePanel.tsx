// SupabasePanel.tsx - Painel de gerenciamento do Supabase
import React from 'react';
import { useAuth } from '../contexts/AuthContext';

interface SupabasePanelProps {
  isVisible: boolean;
  supabaseConnected: boolean | null;
  loadingFromSupabase: boolean;
  publishedFlowsCount: number;
  onClose: () => void;
  onLoadFromSupabase: () => void;
  onSaveAllToSupabase: () => void;
  onCheckConnection: () => void;
}

const SupabasePanel = ({
  isVisible,
  supabaseConnected,
  loadingFromSupabase,
  publishedFlowsCount,
  onClose,
  onLoadFromSupabase,
  onSaveAllToSupabase,
  onCheckConnection
}: SupabasePanelProps) => {
  const { user } = useAuth();
  
  if (!isVisible) return null;

  return (
    <div style={{ 
      backgroundColor: 'white', 
      padding: '24px', 
      borderRadius: '8px', 
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', 
      border: '1px solid #d1d5db', 
      marginBottom: '24px' 
    }}>
      {/* Header do Painel */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h3 style={{ 
          fontSize: '1.125rem', 
          fontWeight: '600', 
          color: '#1f2937', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          margin: 0
        }}>
          <span>💾</span>
          <span>Gerenciar Supabase</span>
          <span style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%',
            backgroundColor: supabaseConnected === true ? '#10b981' : 
                             supabaseConnected === false ? '#ef4444' : '#6b7280'
          }}></span>
        </h3>
        <button
          onClick={onClose}
          style={{
            color: '#9ca3af',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '1.125rem'
          }}
        >
          ✕
        </button>
      </div>

      {/* Informações de Autenticação */}
      <div style={{ 
        backgroundColor: user ? '#f0f9ff' : '#fef3f2', 
        padding: '12px', 
        borderRadius: '6px', 
        marginBottom: '16px',
        border: `1px solid ${user ? '#0ea5e9' : '#f97316'}`
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>
            {user ? '👤' : '⚠️'}
          </span>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '500', color: user ? '#0369a1' : '#c2410c' }}>
              {user ? 'Usuário Autenticado' : 'Não Autenticado'}
            </div>
            <div style={{ fontSize: '12px', color: user ? '#0369a1' : '#c2410c' }}>
              {user ? user.email : 'Faça login para sincronizar seus dados'}
            </div>
          </div>
        </div>
      </div>

      {/* Botões de Ação */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px' 
      }}>
        {/* Carregar do Supabase */}
        <button
          onClick={onLoadFromSupabase}
          disabled={!supabaseConnected || loadingFromSupabase}
          style={{
            padding: '16px',
            borderRadius: '8px',
            border: '1px solid',
            textAlign: 'center',
            transition: 'colors 0.2s',
            cursor: supabaseConnected ? 'pointer' : 'not-allowed',
            backgroundColor: supabaseConnected ? '#dbeafe' : '#f9fafb',
            borderColor: supabaseConnected ? '#93c5fd' : '#d1d5db',
            color: supabaseConnected ? '#1e40af' : '#9ca3af'
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📥</div>
          <div style={{ fontWeight: '500' }}>
            {loadingFromSupabase ? 'Carregando...' : 'Carregar Fluxos'}
          </div>
          <div style={{ fontSize: '0.875rem', opacity: 0.75 }}>
            Importar do Supabase
          </div>
        </button>

        {/* Salvar Todos */}
        <button
          onClick={onSaveAllToSupabase}
          disabled={!supabaseConnected || publishedFlowsCount === 0}
          style={{
            padding: '16px',
            borderRadius: '8px',
            border: '1px solid',
            textAlign: 'center',
            transition: 'colors 0.2s',
            cursor: (supabaseConnected && publishedFlowsCount > 0) ? 'pointer' : 'not-allowed',
            backgroundColor: (supabaseConnected && publishedFlowsCount > 0) ? '#dcfce7' : '#f9fafb',
            borderColor: (supabaseConnected && publishedFlowsCount > 0) ? '#86efac' : '#d1d5db',
            color: (supabaseConnected && publishedFlowsCount > 0) ? '#166534' : '#9ca3af'
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>💾</div>
          <div style={{ fontWeight: '500' }}>Salvar Todos</div>
          <div style={{ fontSize: '0.875rem', opacity: 0.75 }}>
            {publishedFlowsCount} fluxo(s)
          </div>
        </button>

        {/* Status da Conexão */}
        <button
          onClick={onCheckConnection}
          style={{
            padding: '16px',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            textAlign: 'center',
            transition: 'colors 0.2s',
            backgroundColor: '#f9fafb',
            color: '#374151',
            cursor: 'pointer'
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🔍</div>
          <div style={{ fontWeight: '500' }}>Verificar Conexão</div>
          <div style={{ fontSize: '0.875rem', opacity: 0.75 }}>
            {supabaseConnected === true ? 'Conectado' : 
             supabaseConnected === false ? 'Desconectado' : 'Verificando...'}
          </div>
        </button>
      </div>

      {/* Aviso de Desconexão */}
      {!supabaseConnected && (
        <div style={{ 
          marginTop: '16px', 
          padding: '12px', 
          backgroundColor: '#fefce8', 
          border: '1px solid #fde68a', 
          borderRadius: '8px' 
        }}>
          <p style={{ color: '#92400e', fontSize: '0.875rem', margin: 0 }}>
            <strong>⚠️ Supabase não conectado:</strong> Verifique se as variáveis de ambiente VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY estão configuradas corretamente.
          </p>
        </div>
      )}
    </div>
  );
};

export default SupabasePanel;
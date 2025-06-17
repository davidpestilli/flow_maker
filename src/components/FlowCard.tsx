// FlowCard.tsx - Card individual de fluxograma (LAYOUT REORGANIZADO)
import type { Node, Edge } from "reactflow";
import { useState } from "react";

interface PublishedFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
  publishedAt: Date;
  description?: string;
  tags?: string[];
  category?: string;
  isPublic?: boolean;
}

interface FlowCardProps {
  flow: PublishedFlow;
  isSaving: boolean;
  saveResult?: { success: boolean; message: string };
  supabaseConnected: boolean | null;
  onView: (flow: PublishedFlow) => void;
  onEdit: (flowId: string) => void;
  onExport: (flow: PublishedFlow) => void;
  onClone: (flow: PublishedFlow) => void;
  onShare: (flow: PublishedFlow) => void;
  onSaveToSupabase: (flow: PublishedFlow) => void;
  onDeleteLocal: (flowId: string) => void;
  onDeleteSupabase: (flowId: string) => void;
}

const FlowCard = ({
  flow,
  isSaving,
  saveResult,
  supabaseConnected,
  onView,
  onEdit,
  onExport,
  onClone,
  onShare,
  onSaveToSupabase,
  onDeleteLocal,
  onDeleteSupabase,

}: FlowCardProps) => {
  const [deleteMenuOpen, setDeleteMenuOpen] = useState(false);
  const [isCloning, setIsCloning] = useState(false);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getFlowIcon = (nodes: Node[]) => {
    if (nodes.length === 0) return "📄";
    
    const nodeTypes = nodes.map(node => node.data.label);
    if (nodeTypes.includes("circle")) return "🔵";
    if (nodeTypes.includes("triangle")) return "🔺";
    if (nodeTypes.includes("rectangle")) return "📋";
    return "🔷";
  };

    // 🆕 Handler para clonagem com feedback visual
  const handleClone = async () => {
    setIsCloning(true);
    try {
      await onClone(flow);
      // Pequeno delay para feedback visual
      setTimeout(() => setIsCloning(false), 1000);
    } catch (error) {
      console.error('Erro ao clonar flow:', error);
      setIsCloning(false);
    }
  };

  return (
    <div 
      style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        transition: 'box-shadow 0.2s',
      }}
    >
      <div style={{ padding: '24px' }}>
        {/* Header do Card */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '1.875rem' }}>{getFlowIcon(flow.nodes)}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <h3 style={{ 
                  fontWeight: '600', 
                  color: '#1f2937', 
                  fontSize: '1.125rem', 
                  margin: 0,
                  // Removido: overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                  // Adicionado para quebra de texto adequada:
                  wordBreak: 'break-word',
                  hyphens: 'auto',
                  lineHeight: '1.4',
                  maxHeight: '3.36em', // Limitando a 3 linhas (1.4 * 3 = 4.2em aproximadamente)
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical' as any
                }}>
                  {flow.title}
                </h3>
              </div>
              <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>
                Publicado em {formatDate(flow.publishedAt)}
              </p>
            </div>
          </div>
        </div>
        
        {/* Estatísticas do Fluxo */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div style={{ textAlign: 'center', padding: '12px', backgroundColor: '#dbeafe', borderRadius: '8px' }}>
            <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#2563eb' }}>
              {flow.nodes.length}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#3b82f6' }}>Nós</div>
          </div>
          <div style={{ textAlign: 'center', padding: '12px', backgroundColor: '#f3e8ff', borderRadius: '8px' }}>
            <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#9333ea' }}>
              {flow.edges.length}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#a855f7' }}>Conexões</div>
          </div>
        </div>

        {/* Preview dos tipos de nós */}
        <div style={{ marginBottom: '16px' }}>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '8px' }}>Elementos:</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {Array.from(new Set(flow.nodes.map(node => node.data.label))).map((type) => (
              <span 
                key={type}
                style={{
                  padding: '2px 8px',
                  backgroundColor: '#f3f4f6',
                  color: '#6b7280',
                  fontSize: '0.75rem',
                  borderRadius: '9999px'
                }}
              >
                {type}
              </span>
            ))}
          </div>
        </div>

        {/* Status de Salvamento no Supabase */}
        {saveResult && (
          <div style={{
            marginBottom: '12px',
            padding: '8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            textAlign: 'center',
            backgroundColor: saveResult.success ? '#dcfce7' : '#fecaca',
            color: saveResult.success ? '#166534' : '#991b1b',
            border: `1px solid ${saveResult.success ? '#86efac' : '#fca5a5'}`
          }}>
            {saveResult.success ? '✅' : '❌'} {saveResult.message}
          </div>
        )}

        {/* Ações Principais */}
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
            <button 
              onClick={() => onExport(flow)}
              style={{
                flex: 1,
                padding: '8px 12px',
                backgroundColor: '#8b5cf6',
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
              title="Exportar como imagem"
            >
              <span>📸</span>
              <span>Exportar</span>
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
            
            {/* Menu de Exclusão - BOTÃO RESPONSIVO */}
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
                      onDeleteLocal(flow.id);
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
                      onDeleteSupabase(flow.id);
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
          </div>
        </div>

        {/* ID do fluxograma para referência */}
        <div style={{ 
          fontSize: '0.75rem', 
          color: '#9ca3af', 
          borderTop: '1px solid #e5e7eb', 
          paddingTop: '8px' 
        }}>
          ID: {flow.id}
        </div>
      </div>
    </div>
  );
};

export default FlowCard;
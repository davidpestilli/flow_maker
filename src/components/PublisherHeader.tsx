// PublisherHeader.tsx - Versão atualizada com estatísticas de hierarquia
import { useMemo } from 'react';
import { analyzeFlowHierarchy } from '../utils/flowUtils';
import type { Node, Edge } from "reactflow";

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

interface PublisherHeaderProps {
  publishedFlows: PublishedFlow[];
  supabaseConnected: boolean | null;
  onToggleSupabasePanel: () => void;
}

const PublisherHeader = ({ 
  publishedFlows, 
  supabaseConnected, 
  onToggleSupabasePanel 
}: PublisherHeaderProps) => {
  
  // Análise da hierarquia de fluxos
  const flowHierarchy = useMemo(() => {
    return analyzeFlowHierarchy(publishedFlows);
  }, [publishedFlows]);

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '16px', 
      marginBottom: '24px' 
    }}>
      {/* Header Principal */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <div>
          <h1 style={{ 
            fontSize: '1.875rem', 
            fontWeight: 'bold', 
            color: '#1f2937',
            margin: 0 
          }}>
            📚 Fluxogramas Publicados
          </h1>
          <p style={{ 
            fontSize: '1rem', 
            color: '#6b7280', 
            margin: '4px 0 0 0' 
          }}>
            Gerencie e compartilhe seus fluxogramas
          </p>
        </div>

        {/* Botão Supabase */}
        <button
          onClick={onToggleSupabasePanel}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 16px',
            borderRadius: '8px',
            border: '1px solid',
            borderColor: supabaseConnected === true ? '#10b981' : 
                       supabaseConnected === false ? '#ef4444' : '#d1d5db',
            backgroundColor: supabaseConnected === true ? '#dcfce7' : 
                            supabaseConnected === false ? '#fecaca' : '#f3f4f6',
            color: supabaseConnected === true ? '#166534' : 
                   supabaseConnected === false ? '#991b1b' : '#374151',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <span>💾</span>
          <span>Supabase</span>
          {supabaseConnected === true && <span style={{color: '#16a34a'}}>●</span>}
          {supabaseConnected === false && <span style={{color: '#dc2626'}}>●</span>}
        </button>
      </div>

      {/* Estatísticas Aprimoradas */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '16px', 
        borderRadius: '8px', 
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', 
        border: '1px solid #e5e7eb' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            
            {/* Total de Fluxogramas */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb' }}>
                {publishedFlows.length}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Fluxogramas
              </div>
            </div>

            {/* Fluxos Principais */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a' }}>
                {flowHierarchy.mainFlowCount}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                🏠 Principais
              </div>
            </div>

            {/* Subfluxos */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                {flowHierarchy.subflowCount}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                🔗 Subfluxos
              </div>
            </div>

            {/* Total de Nós */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#7c3aed' }}>
                {publishedFlows.reduce((acc, flow) => acc + flow.nodes.length, 0)}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Total de Nós
              </div>
            </div>

            {/* Total de Conexões */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
                {publishedFlows.reduce((acc, flow) => acc + flow.edges.length, 0)}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Total de Conexões
              </div>
            </div>

            {/* Fluxos Públicos */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626' }}>
                {publishedFlows.filter(flow => flow.isPublic).length}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                🌐 Públicos
              </div>
            </div>
          </div>
        </div>

        {/* Informação adicional sobre hierarquia */}
        {publishedFlows.length > 0 && (
          <div style={{ 
            marginTop: '12px', 
            padding: '8px 12px', 
            backgroundColor: '#f8fafc', 
            borderRadius: '6px',
            fontSize: '0.75rem',
            color: '#64748b'
          }}>
            {flowHierarchy.subflowCount > 0 ? (
              <>
                💡 <strong>{flowHierarchy.subflowCount}</strong> fluxo(s) são utilizados como subfluxos por outros fluxogramas
              </>
            ) : (
              <>
                ℹ️ Nenhum fluxo está configurado como subfluxo ainda
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PublisherHeader;
// PublisherHeader.tsx - Componente do cabeçalho do Publisher
import type { Node } from "reactflow";

interface PublisherHeaderProps {
  publishedFlows: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: any[];
    isPublic?: boolean;
  }>;
  supabaseConnected: boolean | null;
  onToggleSupabasePanel: () => void;
}

const PublisherHeader = ({ 
  publishedFlows, 
  supabaseConnected, 
  onToggleSupabasePanel 
}: PublisherHeaderProps) => {
  return (
    <div style={{ marginBottom: '32px' }}>
      {/* Header Principal */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '2.5rem' }}>📤</div>
          <div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
              Publisher
            </h1>
            <p style={{ color: '#6b7280', margin: 0 }}>
              Seus fluxogramas publicados
            </p>
          </div>
        </div>
        
        {/* Botão do Painel Supabase */}
        <button
          onClick={onToggleSupabasePanel}
          style={{
            padding: '8px 16px',
            borderRadius: '8px',
            fontWeight: '500',
            transition: 'colors 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            border: 'none',
            cursor: 'pointer',
            backgroundColor: supabaseConnected === true ? '#dcfce7' : 
                            supabaseConnected === false ? '#fecaca' : '#f3f4f6',
            color: supabaseConnected === true ? '#166534' : 
                   supabaseConnected === false ? '#991b1b' : '#374151'
          }}
        >
          <span>💾</span>
          <span>Supabase</span>
          {supabaseConnected === true && <span style={{color: '#16a34a'}}>●</span>}
          {supabaseConnected === false && <span style={{color: '#dc2626'}}>●</span>}
        </button>
      </div>

      {/* Estatísticas */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '16px', 
        borderRadius: '8px', 
        boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)', 
        border: '1px solid #e5e7eb' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb' }}>
                {publishedFlows.length}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Fluxogramas</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#16a34a' }}>
                {publishedFlows.reduce((acc, flow) => acc + flow.nodes.length, 0)}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total de Nós</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#9333ea' }}>
                {publishedFlows.reduce((acc, flow) => acc + flow.edges.length, 0)}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Total de Conexões</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#dc2626' }}>
                {publishedFlows.filter(flow => flow.isPublic).length}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Públicos</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublisherHeader;
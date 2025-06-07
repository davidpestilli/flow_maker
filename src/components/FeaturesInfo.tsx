// FeaturesInfo.tsx - Seção de informações sobre funcionalidades
interface FeaturesInfoProps {
  hasFlows: boolean;
}

const FeaturesInfo = ({ hasFlows }: FeaturesInfoProps) => {
  if (!hasFlows) return null;

  return (
    <div style={{ 
      marginTop: '48px', 
      backgroundColor: 'white', 
      padding: '24px', 
      borderRadius: '8px', 
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' 
    }}>
      <h3 style={{ 
        fontWeight: '600', 
        color: '#1f2937', 
        marginBottom: '12px', 
        display: 'flex', 
        alignItems: 'center', 
        gap: '8px',
        margin: 0
      }}>
        <span>🚀</span>
        <span>Funcionalidades disponíveis</span>
      </h3>
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px', 
        fontSize: '0.875rem', 
        color: '#6b7280' 
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>✏️</span>
          <span>Editar fluxogramas</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>🗑️</span>
          <span>Excluir fluxogramas</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>👁️</span>
          <span>Visualização interativa</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>💾</span>
          <span>Salvar no Supabase</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>🔗</span>
          <span>Compartilhamento público</span>
        </div>
      </div>
      
      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
        <div style={{
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '16px', 
          fontSize: '0.875rem', 
          color: '#6b7280' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeaturesInfo;
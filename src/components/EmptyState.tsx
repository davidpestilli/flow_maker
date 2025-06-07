// EmptyState.tsx - Estado vazio quando não há fluxogramas
const EmptyState = () => {
  return (
    <div style={{ textAlign: 'center', padding: '48px 0' }}>
      <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📭</div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '8px' }}>
        Nenhum fluxograma publicado ainda
      </h3>
      <p style={{ color: '#6b7280', marginBottom: '24px' }}>
        Vá para a aba Creator, crie seu fluxograma e clique em "Publicar"
      </p>
      <div style={{ 
        backgroundColor: 'white', 
        padding: '24px', 
        borderRadius: '8px', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', 
        maxWidth: '400px', 
        margin: '0 auto' 
      }}>
        <h4 style={{ fontWeight: '600', color: '#1f2937', marginBottom: '12px' }}>Como publicar:</h4>
        <ol style={{ textAlign: 'left', fontSize: '0.875rem', color: '#6b7280', paddingLeft: '20px', margin: 0 }}>
          <li style={{ marginBottom: '8px' }}>🎨 Vá para a aba <strong>Creator</strong></li>
          <li style={{ marginBottom: '8px' }}>📝 Dê um nome ao seu fluxograma</li>
          <li style={{ marginBottom: '8px' }}>✏️ Crie seus elementos e conexões</li>
          <li>📤 Clique em <strong>"Publicar Fluxograma"</strong></li>
        </ol>
      </div>
    </div>
  );
};

export default EmptyState;
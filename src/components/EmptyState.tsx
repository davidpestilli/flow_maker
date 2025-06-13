// EmptyState.tsx - Estado vazio quando não há fluxogramas
const EmptyState = () => {
  return (
    <div style={{ textAlign: 'center', padding: '48px 0' }}>
      <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📭</div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', marginBottom: '8px' }}>
        Nenhum fluxograma publicado ainda
      </h3>
      <p style={{ color: '#6b7280', marginBottom: '24px' }}>
        Vá para a aba Creator, crie seu fluxograma e clique em "Salvar e Publicar"
      </p>
      <div style={{ 
        backgroundColor: 'white', 
        padding: '24px', 
        borderRadius: '8px', 
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', 
        maxWidth: '400px', 
        margin: '0 auto' 
      }}>
        <h4 style={{ fontWeight: '600', color: '#1f2937', marginBottom: '12px' }}>Como salvar e publicar:</h4>
        <ol style={{ textAlign: 'left', fontSize: '0.875rem', color: '#6b7280', paddingLeft: '20px', margin: 0 }}>
          <li style={{ marginBottom: '8px' }}>🎨 Vá para a aba <strong>Creator</strong></li>
          <li style={{ marginBottom: '8px' }}>📝 Dê um nome ao seu fluxograma</li>
          <li style={{ marginBottom: '8px' }}>✏️ Crie seus elementos e conexões</li>
          <li>💾 Clique em <strong>"Salvar e Publicar"</strong></li>
        </ol>
        
        <div style={{ 
          marginTop: '16px', 
          padding: '12px', 
          backgroundColor: '#f3f4f6', 
          borderRadius: '6px',
          fontSize: '0.75rem',
          color: '#6b7280'
        }}>
          <p style={{ margin: 0, fontWeight: '500' }}>💡 <strong>Dica:</strong></p>
          <p style={{ margin: '4px 0 0 0' }}>
            O botão salva automaticamente no Supabase (se conectado) e publica localmente. 
            Se o salvamento falhar, você pode tentar novamente pelo botão "Salvar" nos cards dos fluxos.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmptyState;
function EmptyStateComponent() {
  return (
    <div style={{ 
      textAlign: 'center', 
      padding: '64px 24px',
      minHeight: '400px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      {/* Ícone de fluxograma moderno e animado */}
      <div style={{ 
        marginBottom: '32px',
        animation: 'float 3s ease-in-out infinite',
        filter: 'drop-shadow(0 4px 8px rgba(102, 126, 234, 0.3))'
      }}>
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#667eea', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#764ba2', stopOpacity: 1}} />
            </linearGradient>
            <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#ffeaa7', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#fdcb6e', stopOpacity: 1}} />
            </linearGradient>
            <linearGradient id="gradient3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#74b9ff', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#0984e3', stopOpacity: 1}} />
            </linearGradient>
            <linearGradient id="gradient4" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{stopColor: '#fd79a8', stopOpacity: 1}} />
              <stop offset="100%" style={{stopColor: '#e84393', stopOpacity: 1}} />
            </linearGradient>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="url(#gradient1)" />
            </marker>
          </defs>
          
          <circle cx="15" cy="15" r="8" fill="url(#gradient1)" />
          <rect x="35" y="8" width="16" height="14" rx="3" fill="url(#gradient2)" />
          <path d="M65 8 L73 16 L65 24 L57 16 Z" fill="url(#gradient3)" />
          <rect x="7" y="50" width="16" height="12" rx="6" fill="url(#gradient4)" />
          <path d="M35 45 L42 40 L49 45 L49 55 L42 60 L35 55 Z" fill="url(#gradient1)" />
          <circle cx="65" cy="55" r="10" fill="none" stroke="url(#gradient3)" strokeWidth="2" />
          <circle cx="65" cy="55" r="6" fill="url(#gradient3)" />
          
          <path d="M23 15 L35 15" stroke="url(#gradient1)" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />
          <path d="M51 15 L57 15" stroke="url(#gradient2)" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />
          <path d="M65 24 L65 30 L42 30 L42 40" stroke="url(#gradient3)" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />
          <path d="M35 51 L23 51" stroke="url(#gradient1)" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />
          <path d="M49 51 L55 51" stroke="url(#gradient4)" strokeWidth="2" fill="none" markerEnd="url(#arrowhead)" />
        </svg>
      </div>
      
      <h3 style={{ 
        fontSize: '2rem', 
        fontWeight: '700', 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        marginBottom: '16px',
        letterSpacing: '-0.025em'
      }}>
        Cards de Fluxogramas serão exibidos aqui
      </h3>
      
      <p style={{ 
        color: '#6b7280', 
        fontSize: '1.1rem',
        marginBottom: '40px',
        fontWeight: '400',
        opacity: '0.8'
      }}>
        Crie seu primeiro fluxograma para começar ✨
      </p>
      
      <div style={{ 
        background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.2)',
        borderRadius: '20px',
        padding: '32px',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.05)',
        maxWidth: '480px',
        margin: '0 auto',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          background: 'radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 70%)',
          animation: 'pulse 4s ease-in-out infinite'
        }}></div>
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h4 style={{ 
            fontWeight: '600', 
            color: '#1f2937', 
            marginBottom: '20px',
            fontSize: '1.2rem'
          }}>
            🚀 Como começar:
          </h4>
          
          <div style={{ 
            display: 'grid', 
            gap: '16px',
            textAlign: 'left'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: 'rgba(102, 126, 234, 0.1)',
              borderRadius: '12px',
              border: '1px solid rgba(102, 126, 234, 0.2)'
            }}>
              <span style={{ fontSize: '1.5rem' }}>🎨</span>
              <span style={{ color: '#374151', fontWeight: '500' }}>
                Vá para a aba <strong>FlowStudio</strong>
              </span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: 'rgba(118, 75, 162, 0.1)',
              borderRadius: '12px',
              border: '1px solid rgba(118, 75, 162, 0.2)'
            }}>
              <span style={{ fontSize: '1.5rem' }}>📝</span>
              <span style={{ color: '#374151', fontWeight: '500' }}>
                Dê um nome ao seu fluxograma
              </span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: 'rgba(102, 126, 234, 0.1)',
              borderRadius: '12px',
              border: '1px solid rgba(102, 126, 234, 0.2)'
            }}>
              <span style={{ fontSize: '1.5rem' }}>✏️</span>
              <span style={{ color: '#374151', fontWeight: '500' }}>
                Crie seus elementos e conexões
              </span>
            </div>
            
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              borderRadius: '12px',
              border: '1px solid rgba(16, 185, 129, 0.2)'
            }}>
              <span style={{ fontSize: '1.5rem' }}>💾</span>
              <span style={{ color: '#374151', fontWeight: '500' }}>
                Clique em <strong>"Salvar e Publicar"</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 0.6; }
            50% { opacity: 1; }
          }
        `}
      </style>
    </div>
  );
}

export default EmptyStateComponent;

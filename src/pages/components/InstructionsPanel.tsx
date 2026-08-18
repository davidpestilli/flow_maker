interface InstructionsPanelProps {
  showInstructions: boolean;
  setShowInstructions: (show: boolean) => void;
  detachableMode: boolean;
  // Novas props para histórico e clipboard
  canUndo?: boolean;
  canRedo?: boolean;
  hasClipboard?: boolean;
  clipboardType?: 'copy' | 'cut' | null;
  historyLength?: number;
  currentHistoryIndex?: number;
  // Props para controles de slide
  headerCollapsed?: boolean;
  // NOVO: Callbacks para limpar e alinhar conexões
  onClearConnections?: () => void;
  onAlignConnections?: () => void;
}

const InstructionsPanel = ({ 
  showInstructions, 
  setShowInstructions, 
  detachableMode,
  canUndo = false,
  canRedo = false,
  hasClipboard = false,
  clipboardType = null,
  historyLength = 0,
  currentHistoryIndex = -1,
  headerCollapsed = false,
  onClearConnections, // NOVO
  onAlignConnections // NOVO
}: InstructionsPanelProps) => {
  return (
    <>
      {/* Instruções - Versão Fechada (Ícone) */}
      {!showInstructions && (
        <div 
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            console.log('🔍 Abrindo instruções');
            setShowInstructions(true);
          }}
          style={{
            position: 'absolute',
            top: headerCollapsed ? '-102px' : '16px', // Sobe 118px (altura do header) quando header está oculto
            right: '16px',
            backgroundColor: '#ffffff',
            padding: '8px',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            border: '1px solid #e5e7eb',
            cursor: 'pointer',
            transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)', // Mesma transição dos slide controls
            zIndex: 1001,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
          title="Clique para abrir instruções"
        >
          <span style={{ fontSize: '18px' }}>🎨</span>
          <span style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>Instruções</span>
          {detachableMode && (
            <span 
              style={{
                width: '8px',
                height: '8px',
                backgroundColor: '#10b981',
                borderRadius: '50%'
              }}
              title="Modo reconexão ativo"
            ></span>
          )}
        </div>
      )}

      {/* Instruções - Versão Expandida */}
      {showInstructions && (
        <div 
          className="absolute right-4 bg-white p-3 rounded-lg shadow-md border max-w-sm" 
          style={{ 
            top: headerCollapsed ? '-102px' : '16px', // Acompanha o movimento do botão
            zIndex: 1001,
            transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)' // Mesma transição
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-sm text-gray-800">🎨 Como usar:</h3>
            <div className="flex items-center space-x-1">
              {/* Botão Fechar */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  console.log('❌ Fechando instruções');
                  setShowInstructions(false);
                }}
                style={{
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  color: '#9ca3af',
                  zIndex: 1002,
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#fee2e2';
                  e.currentTarget.style.color = '#dc2626';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#9ca3af';
                }}
                title="Fechar instruções"
              >
                ✕
              </button>
            </div>
          </div>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• <strong>Arraste</strong> formas da barra lateral</li>
            <li>• <strong>Clique</strong> para selecionar e editar nós</li>
            <li>• <strong>Clique</strong> nas conexões para editá-las</li>
            <li>• <strong>Arraste</strong> entre pontos azuis para conectar</li>
            <li>• <strong>Delete</strong> para remover selecionados</li>
            <li>• <strong>Use as abas</strong> no painel para personalizar</li>
            <li>• <strong>Templates</strong> rápidos na aba Estilo</li>
            <li>• <strong>Shift+Click</strong> para seleção múltipla</li>
            <li>• <strong>Arraste</strong> na área vazia para mover o canvas</li>
            <li>• <strong>Ctrl + arraste</strong> para seleção por retângulo</li>
            <li>• <strong>Clique em área vazia</strong> para limpar seleções</li>
            {/* 🚀 NOVO: Instrução sobre conexões desacopláveis */}
            {detachableMode && (
              <li>• <strong>🔗 Clique em conexões</strong> para desacoplar</li>
            )}
          </ul>

          {/* NOVO: Botões de Gerenciamento de Conexões */}
          {(onClearConnections || onAlignConnections) && (
            <div className="mt-2 pt-2 border-t border-gray-200">
              <h4 className="font-semibold text-xs text-gray-700 mb-2">🔗 Gerenciar Conexões:</h4>
              <div className="flex space-x-2">
                {onClearConnections && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onClearConnections();
                    }}
                    style={{
                      flex: 1,
                      padding: '6px 12px',
                      backgroundColor: '#fee2e2',
                      color: '#dc2626',
                      border: '1px solid #fecaca',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#fecaca';
                      e.currentTarget.style.borderColor = '#fca5a5';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#fee2e2';
                      e.currentTarget.style.borderColor = '#fecaca';
                    }}
                    title="Remover todas as conexões"
                  >
                    🔄 Limpar
                  </button>
                )}
                {onAlignConnections && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAlignConnections();
                    }}
                    style={{
                      flex: 1,
                      padding: '6px 12px',
                      backgroundColor: '#dbeafe',
                      color: '#2563eb',
                      border: '1px solid #bfdbfe',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#bfdbfe';
                      e.currentTarget.style.borderColor = '#93c5fd';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#dbeafe';
                      e.currentTarget.style.borderColor = '#bfdbfe';
                    }}
                    title="Alinhar todas as conexões automaticamente"
                  >
                    ⚡ Alinhar
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Seção de Atalhos de Teclado */}
          <div className="mt-2 pt-2 border-t border-gray-200">
            <h4 className="font-semibold text-xs text-gray-700 mb-1">⌨️ Atalhos de Teclado:</h4>
            <ul className="text-xs text-gray-600 space-y-0.5">
              <li>• <strong>Ctrl+Z</strong> Desfazer • <strong>Ctrl+Y</strong> Refazer</li>
              <li>• <strong>Ctrl+C</strong> Copiar • <strong>Ctrl+X</strong> Recortar • <strong>Ctrl+V</strong> Colar</li>
              <li>• <strong>Ctrl+A</strong> Selecionar tudo • <strong>Delete</strong> Remover • <strong>Esc</strong> Cancelar</li>
            </ul>
          </div>

          {/* Status do Histórico e Clipboard */}
          <div className="mt-2 pt-2 border-t border-gray-200">
            <div className="flex items-center justify-between text-xs">
              {/* Status do Histórico */}
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">História:</span>
                <div className="flex items-center space-x-1">
                  <span className={`font-mono ${canUndo ? 'text-blue-600' : 'text-gray-400'}`}>
                    ↶ {currentHistoryIndex + 1}/{historyLength}
                  </span>
                  <span className={`${canRedo ? 'text-blue-600' : 'text-gray-400'}`}>
                    ↷
                  </span>
                </div>
              </div>

              {/* Status do Clipboard */}
              <div className="flex items-center space-x-1">
                <span className="text-gray-500">Clipboard:</span>
                {hasClipboard ? (
                  <span className={`font-semibold ${
                    clipboardType === 'copy' ? 'text-green-600' : 'text-orange-600'
                  }`}>
                    {clipboardType === 'copy' ? '📋' : '✂️'}
                  </span>
                ) : (
                  <span className="text-gray-400">∅</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              💡 <strong>Dica:</strong> Use Ctrl + arraste para selecionar e mover múltiplos elementos!
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default InstructionsPanel;
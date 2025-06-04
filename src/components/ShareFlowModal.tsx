// ShareFlowModal.tsx - Modal para compartilhar fluxogramas publicamente (CORRIGIDO)
import { useState, useEffect } from 'react';
import { FlowService } from '../services/flowService';

interface ShareFlowModalProps {
  flowId: string;
  flowTitle: string;
  isPublic: boolean;
  onClose: () => void;
  onTogglePublic: (isPublic: boolean) => void;
}

const ShareFlowModal = ({ 
  flowId, 
  flowTitle, 
  isPublic: initialIsPublic, 
  onClose, 
  onTogglePublic 
}: ShareFlowModalProps) => {
  // ✅ TODOS OS HOOKS DECLARADOS NO INÍCIO - SEM CONDICIONAIS
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [publicUrl, setPublicUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ useEffect sem condicionais - sempre executa
  useEffect(() => {
    if (isPublic && flowId) {
      const baseUrl = window.location.origin;
      const pathname = window.location.pathname;
      
      // Se estamos em GitHub Pages, usar o path correto
      if (pathname.includes('/flow_maker')) {
        setPublicUrl(`${baseUrl}/flow_maker/#/view/${flowId}`);
      } else {
        setPublicUrl(`${baseUrl}/#/view/${flowId}`);
      }
    } else {
      setPublicUrl('');
    }
  }, [flowId, isPublic]);

  // ✅ Handler para tornar público/privado - função estável
  const handleTogglePublic = async () => {
    setLoading(true);
    setError(null);

    try {
      let result;
      
      if (isPublic) {
        // Tornar privado
        result = await FlowService.makeFlowPrivate(flowId);
      } else {
        // Tornar público
        result = await FlowService.makeFlowPublic(flowId);
      }

      if (result.success) {
        const newIsPublic = !isPublic;
        setIsPublic(newIsPublic);
        onTogglePublic(newIsPublic);
        
        // URL será atualizada pelo useEffect
      } else {
        setError(result.error || 'Erro ao alterar visibilidade do fluxograma');
      }
    } catch (err) {
      console.error('Erro ao alterar visibilidade:', err);
      setError('Erro inesperado ao alterar visibilidade');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handler para copiar URL - função estável
  const handleCopyUrl = async () => {
    if (!publicUrl) return;

    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar URL:', err);
      
      // Fallback para navegadores que não suportam clipboard API
      const textArea = document.createElement('textarea');
      textArea.value = publicUrl;
      document.body.appendChild(textArea);
      textArea.select();
      
      try {
        document.execCommand('copy');
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (e) {
        console.error('Fallback copy failed:', e);
      }
      
      document.body.removeChild(textArea);
    }
  };

  // ✅ Gerar QR Code URL - sem hooks condicionais
  const qrCodeUrl = isPublic && publicUrl ? 
    `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(publicUrl)}` : 
    '';

  // ✅ RENDERIZAÇÃO CONDICIONAL APENAS NO JSX - NÃO NOS HOOKS
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
            <span>🔗</span>
            <span>Compartilhar Fluxograma</span>
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            title="Fechar"
          >
            ✕
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-6 space-y-6">
          {/* Título do fluxograma */}
          <div>
            <h4 className="font-medium text-gray-800 mb-1">
              {flowTitle}
            </h4>
            <p className="text-sm text-gray-500">
              ID: {flowId}
            </p>
          </div>

          {/* Toggle público/privado */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="font-medium text-gray-800 mb-1">
                  Acesso público
                </h5>
                <p className="text-sm text-gray-600">
                  {isPublic ? 
                    'Qualquer pessoa com o link pode visualizar' : 
                    'Apenas você pode visualizar este fluxograma'
                  }
                </p>
              </div>
              
              <button
                onClick={handleTogglePublic}
                disabled={loading}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  isPublic ? 'bg-blue-600' : 'bg-gray-200'
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    isPublic ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
            
            {loading && (
              <div className="mt-2 text-sm text-blue-600 flex items-center space-x-2">
                <div className="animate-spin h-3 w-3 border border-blue-600 border-t-transparent rounded-full"></div>
                <span>Atualizando...</span>
              </div>
            )}
          </div>

          {/* ✅ ÁREA DE LINK PÚBLICO - RENDERIZAÇÃO CONDICIONAL APENAS NO JSX */}
          {isPublic && publicUrl && (
            <div className="space-y-4">
              {/* URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Link público
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={publicUrl}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50 text-gray-700 font-mono"
                  />
                  <button
                    onClick={handleCopyUrl}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      copySuccess
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                  >
                    {copySuccess ? '✓ Copiado' : '📋 Copiar'}
                  </button>
                </div>
              </div>

              {/* QR Code */}
              {qrCodeUrl && (
                <div className="text-center">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    QR Code para compartilhamento
                  </label>
                  <div className="inline-block p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <img
                      src={qrCodeUrl}
                      alt="QR Code do fluxograma"
                      className="w-32 h-32"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Escaneie com a câmera do celular
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Aviso sobre fluxos privados */}
          {!isPublic && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <span className="text-yellow-500 text-lg">⚠️</span>
                <div>
                  <h6 className="font-medium text-yellow-800 mb-1">
                    Fluxograma privado
                  </h6>
                  <p className="text-sm text-yellow-700">
                    Para compartilhar este fluxograma, ative o acesso público acima. 
                    Isso permitirá que outras pessoas visualizem o fluxograma através de um link.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Mensagem de erro */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <span className="text-red-500 text-lg">❌</span>
                <div>
                  <h6 className="font-medium text-red-800 mb-1">
                    Erro
                  </h6>
                  <p className="text-sm text-red-700">
                    {error}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Informações sobre segurança */}
          <div className="border-t border-gray-200 pt-4">
            <h6 className="font-medium text-gray-800 mb-2 flex items-center space-x-2">
              <span>🔒</span>
              <span>Informações de segurança</span>
            </h6>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Links públicos podem ser acessados por qualquer pessoa</li>
              <li>• Você pode tornar o fluxograma privado a qualquer momento</li>
              <li>• O conteúdo permanece sendo de sua propriedade</li>
              <li>• Fluxos privados só são visíveis para você</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Fechar
          </button>
          
          {isPublic && publicUrl && (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors inline-flex items-center space-x-2"
            >
              <span>👁️</span>
              <span>Visualizar</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareFlowModal;
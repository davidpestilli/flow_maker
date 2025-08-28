// ShareDocumentModal.tsx - Modal para compartilhar documentos HTML publicamente
import { useState, useEffect } from 'react';
import { HtmlDocumentService } from '../services/htmlDocumentService';

interface ShareDocumentModalProps {
  documentId: string;
  documentTitle: string;
  isPublic: boolean;
  onClose: () => void;
  onTogglePublic: (isPublic: boolean) => void;
}

const ShareDocumentModal = ({ 
  documentId, 
  documentTitle, 
  isPublic: initialIsPublic, 
  onClose, 
  onTogglePublic 
}: ShareDocumentModalProps) => {
  // Estados
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [publicUrl, setPublicUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Gerar URL pública quando o documento se torna público
  useEffect(() => {
    if (isPublic && documentId) {
      const baseUrl = window.location.origin;
      const pathname = window.location.pathname;
      
      // Se estamos em GitHub Pages, usar o path correto
      if (pathname.includes('/flow_maker')) {
        setPublicUrl(`${baseUrl}/flow_maker/#/view-document/${documentId}`);
      } else {
        setPublicUrl(`${baseUrl}/#/view-document/${documentId}`);
      }
    } else {
      setPublicUrl('');
    }
  }, [documentId, isPublic]);

  // Handler para tornar público/privado
  const handleTogglePublic = async () => {
    setLoading(true);
    setError(null);

    try {
      let result;
      if (isPublic) {
        // Tornar privado
        result = await HtmlDocumentService.unpublishDocument(documentId);
      } else {
        // Tornar público
        result = await HtmlDocumentService.publishDocument(documentId);
      }

      if (result.success) {
        const newIsPublic = !isPublic;
        setIsPublic(newIsPublic);
        onTogglePublic(newIsPublic);
      } else {
        setError(result.error || 'Erro ao alterar status do documento');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Handler para copiar URL
  const handleCopyUrl = () => {
    if (publicUrl) {
      navigator.clipboard.writeText(publicUrl).then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      }).catch(() => {
        // Fallback para browsers mais antigos
        const textArea = document.createElement('textarea');
        textArea.value = publicUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Compartilhar Documento</h2>
              <p className="text-sm text-gray-600 mt-1">{documentTitle}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Status público/privado */}
          <div className="mb-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-medium text-gray-900">
                  {isPublic ? '🌐 Documento Público' : '🔒 Documento Privado'}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {isPublic 
                    ? 'Qualquer pessoa com o link pode acessar este documento'
                    : 'Apenas você pode acessar este documento'
                  }
                </p>
              </div>
              <button
                onClick={handleTogglePublic}
                disabled={loading}
                className={`px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50 ${
                  isPublic
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {loading ? '...' : isPublic ? 'Tornar Privado' : 'Tornar Público'}
              </button>
            </div>
          </div>

          {/* URL Pública */}
          {isPublic && publicUrl && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Link Público de Compartilhamento
              </label>
              <div className="flex">
                <input
                  type="text"
                  value={publicUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md bg-gray-50 text-sm"
                />
                <button
                  onClick={handleCopyUrl}
                  className={`px-4 py-2 rounded-r-md font-medium transition-colors ${
                    copySuccess
                      ? 'bg-green-600 text-white'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {copySuccess ? '✓ Copiado!' : 'Copiar'}
                </button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                💡 Dica: Qualquer pessoa com este link poderá visualizar o documento, mesmo sem fazer login
              </p>
            </div>
          )}

          {/* Erro */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareDocumentModal;
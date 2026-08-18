import React from 'react';
import { GitBranch, Loader } from 'lucide-react';

interface MermaidInputProps {
  source: string;
  onSourceChange: (value: string) => void;
  onImport: () => void;
  isImporting: boolean;
  error: string | null;
}

const MERMAID_PLACEHOLDER = `flowchart TD
    A[Início] --> B{Decisão?}
    B -->|Sim| C[Processo]
    B -->|Não| D[Alternativa]
    C --> E[Fim]
    D --> E`;

export const MermaidInput: React.FC<MermaidInputProps> = ({
  source,
  onSourceChange,
  onImport,
  isImporting,
  error,
}) => {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Código Mermaid (flowchart TD)
        </label>
        <textarea
          value={source}
          onChange={(e) => onSourceChange(e.target.value)}
          disabled={isImporting}
          placeholder={MERMAID_PLACEHOLDER}
          rows={12}
          className="w-full p-3 border border-gray-300 rounded-lg font-mono text-sm resize-y focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
        />
        <p className="mt-1 text-xs text-gray-500">
          Layout automático — sem IA. Suporta nós [], {'{}'}, (( )), ([ ]).
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={onImport}
        disabled={!source.trim() || isImporting}
        className={`w-full flex items-center justify-center space-x-2 p-3 rounded-lg font-medium transition-colors ${
          source.trim() && !isImporting
            ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700'
            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isImporting ? (
          <>
            <Loader size={16} className="animate-spin" />
            <span>Processando layout...</span>
          </>
        ) : (
          <>
            <GitBranch size={16} />
            <span>Importar para o canvas</span>
          </>
        )}
      </button>
    </div>
  );
};

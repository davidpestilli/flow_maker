import React from 'react';
import { X, Sparkles, Bug, Zap, Package } from 'lucide-react';

interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  changes: {
    type: 'feature' | 'fix' | 'improvement';
    description: string;
  }[];
}

const changelogData: ChangelogEntry[] = [
  {
    version: '1.8.0',
    date: '30 de Janeiro de 2026',
    title: 'Editor de Conexões Avançado',
    changes: [
      { type: 'feature', description: 'Novo sistema de edição de conexões estilo Draw.io com pontos de controle arrastáveis' },
      { type: 'feature', description: 'Conexões agora mantêm sua forma personalizada após edição' },
      { type: 'improvement', description: 'Linhas retas com múltiplos segmentos para melhor controle visual' },
    ]
  },
  {
    version: '1.7.0',
    date: '28 de Janeiro de 2026',
    title: 'Blocos de Código e Colagem de Imagens',
    changes: [
      { type: 'feature', description: 'Editor de blocos de código com syntax highlighting estilo VS Code' },
      { type: 'feature', description: 'Suporte a colagem de imagens diretamente no editor de documentos' },
      { type: 'improvement', description: 'Melhorias na exibição de cards de documentos' },
    ]
  },
  {
    version: '1.6.0',
    date: '20 de Janeiro de 2026',
    title: 'Compartilhamento e Download de Documentos',
    changes: [
      { type: 'feature', description: 'Sistema completo de compartilhamento de documentos' },
      { type: 'feature', description: 'Download de documentos em formato Word (.docx)' },
      { type: 'feature', description: 'Download otimizado em PDF com paginação legível' },
      { type: 'feature', description: 'Visualização de documentos compartilhados entre usuários' },
    ]
  },
  {
    version: '1.5.0',
    date: '10 de Janeiro de 2026',
    title: 'Document Studio',
    changes: [
      { type: 'feature', description: 'Novo Document Studio para criação e gerenciamento de documentos HTML' },
      { type: 'feature', description: 'Barra de ferramentas moderna com formatação avançada' },
      { type: 'feature', description: 'Sistema de pastas separado entre Publisher e Document Studio' },
      { type: 'feature', description: 'Controle de visibilidade do header' },
      { type: 'feature', description: 'Sistema completo de hyperlinks' },
    ]
  },
  {
    version: '1.4.0',
    date: '15 de Dezembro de 2025',
    title: 'Visualização de Imagens e Lightbox',
    changes: [
      { type: 'feature', description: 'Expansão de imagens em lightbox nos visualizadores de documentos' },
      { type: 'feature', description: 'Preservação de estilos personalizados de imagens e vídeos' },
      { type: 'improvement', description: 'Footer com sombreamento em todo o sistema' },
    ]
  },
  {
    version: '1.3.0',
    date: '01 de Dezembro de 2025',
    title: 'Modal de Ajuda e Estilos de Texto',
    changes: [
      { type: 'feature', description: 'Modal de ajuda completo para o recurso Custom Prompt' },
      { type: 'feature', description: 'Sincronização de estilos de cabeçalho entre editor e preview' },
      { type: 'improvement', description: 'Melhorias nos controles de formatação de texto' },
    ]
  },
  {
    version: '1.2.0',
    date: '15 de Novembro de 2025',
    title: 'Templates e Formatação Avançada',
    changes: [
      { type: 'feature', description: 'Templates inspiradores para criação de documentos' },
      { type: 'feature', description: 'Formatação avançada no Document Studio' },
      { type: 'feature', description: 'Integração completa de documentos HTML com Publisher' },
    ]
  },
  {
    version: '1.1.0',
    date: '01 de Novembro de 2025',
    title: 'Interatividade e Subfluxos',
    changes: [
      { type: 'feature', description: 'Nós totalmente clicáveis no Modal Interativo' },
      { type: 'feature', description: 'Aba de Links no editor de conteúdo personalizado' },
      { type: 'feature', description: 'Carregamento recursivo de subfluxos públicos aninhados' },
      { type: 'feature', description: 'Caixa de texto redimensionável para fluxogramas' },
    ]
  },
  {
    version: '1.0.0',
    date: '15 de Outubro de 2025',
    title: 'Lançamento Oficial',
    changes: [
      { type: 'feature', description: 'Editor de fluxogramas com formas variadas (quadrado, círculo, triângulo, losango, paralelogramo)' },
      { type: 'feature', description: 'Sistema de conexões com labels editáveis' },
      { type: 'feature', description: 'Publisher para visualização e compartilhamento de fluxos' },
      { type: 'feature', description: 'Modo Interativo com navegação entre subfluxos' },
      { type: 'feature', description: 'Sistema de pastas para organização' },
      { type: 'feature', description: 'Containers para agrupamento de elementos' },
      { type: 'feature', description: 'Upload e streaming de vídeos' },
      { type: 'feature', description: 'Upload e colagem de imagens' },
      { type: 'feature', description: 'Download de fluxogramas em PNG' },
      { type: 'feature', description: 'Atalhos de teclado para produtividade' },
      { type: 'feature', description: 'Sistema de copiar/colar entre abas' },
      { type: 'feature', description: 'Autenticação completa com Supabase' },
      { type: 'feature', description: 'Assistente de IA para criação de fluxogramas' },
    ]
  },
];

const getIcon = (type: 'feature' | 'fix' | 'improvement') => {
  switch (type) {
    case 'feature':
      return <Sparkles className="w-4 h-4 text-green-500" />;
    case 'fix':
      return <Bug className="w-4 h-4 text-red-500" />;
    case 'improvement':
      return <Zap className="w-4 h-4 text-blue-500" />;
  }
};

const getLabel = (type: 'feature' | 'fix' | 'improvement') => {
  switch (type) {
    case 'feature':
      return 'Novo';
    case 'fix':
      return 'Correção';
    case 'improvement':
      return 'Melhoria';
  }
};

const getLabelColor = (type: 'feature' | 'fix' | 'improvement') => {
  switch (type) {
    case 'feature':
      return 'bg-green-100 text-green-700';
    case 'fix':
      return 'bg-red-100 text-red-700';
    case 'improvement':
      return 'bg-blue-100 text-blue-700';
  }
};

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChangelogModal: React.FC<ChangelogModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-start justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col mt-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Changelog</h2>
              <p className="text-sm text-gray-500">Histórico de atualizações</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-6">
            {changelogData.map((entry, index) => (
              <div 
                key={entry.version}
                className={`relative ${index !== changelogData.length - 1 ? 'pb-6' : ''}`}
              >
                {/* Timeline line */}
                {index !== changelogData.length - 1 && (
                  <div className="absolute left-[11px] top-8 bottom-0 w-0.5 bg-gray-200" />
                )}
                
                {/* Version badge */}
                <div className="flex items-start gap-4">
                  <div className="relative z-10 w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="px-2.5 py-1 bg-gray-900 text-white text-sm font-semibold rounded-md">
                        v{entry.version}
                      </span>
                      <span className="text-sm text-gray-500">{entry.date}</span>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-900 mt-2">
                      {entry.title}
                    </h3>
                    
                    <ul className="mt-3 space-y-2">
                      {entry.changes.map((change, changeIndex) => (
                        <li key={changeIndex} className="flex items-start gap-2">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${getLabelColor(change.type)}`}>
                            {getIcon(change.type)}
                            {getLabel(change.type)}
                          </span>
                          <span className="text-sm text-gray-600 flex-1">
                            {change.description}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <p className="text-xs text-gray-500 text-center">
            Flow Maker © 2026 • Todas as atualizações são aplicadas automaticamente
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChangelogModal;

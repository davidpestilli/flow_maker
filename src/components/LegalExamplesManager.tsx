import React, { useState } from 'react';

interface LegalExamplesManagerProps {
  onExampleClick: (example: string) => void;
  isLoading: boolean;
}

// Estrutura expandida das categorias jurídicas
const legalExamples = {
  civil: {
    icon: '⚖️',
    name: 'Direito Civil',
    subcategories: {
      'obrigacoes-contratos': {
        name: 'Obrigações e Contratos',
        icon: '📄',
        examples: [
          "Processo de rescisão contratual por inadimplemento com notificação, constituição em mora e cobrança judicial",
          "Ação de cobrança de título executivo extrajudicial com penhora online, avaliação e adjudicação",
          "Execução de sentença condenatória com citação para pagamento, penhora e hasta pública",
          "Processo de revisão contratual por onerosidade excessiva com perícia econômica",
          "Ação anulatória de negócio jurídico por vício de consentimento com produção de prova",
          "Cobrança judicial de cheque sem fundo com protesto e execução por quantia certa"
        ]
      },
      'familia-sucessoes': {
        name: 'Família e Sucessões',
        icon: '👨‍👩‍👧‍👦',
        examples: [
          "Processo de divórcio consensual com partilha de bens, guarda compartilhada e pensão alimentícia",
          "Divórcio litigioso com disputa de guarda, alienação parental e visitação regulamentada",
          "Ação de alimentos com citação, contestação, audiência de instrução e arbitramento",
          "Inventário judicial com abertura, avaliação de bens, partilha e expedição de formal",
          "União estável com reconhecimento, dissolução e partilha de patrimônio comum",
          "Processo de adoção com habilitação, estágio de convivência e sentença constitutiva",
          "Ação de investigação de paternidade com exame de DNA e reconhecimento de filiação",
          "Guarda de menor com estudo psicossocial, audiência de instrução e definição de regime"
        ]
      },
      'responsabilidade-civil': {
        name: 'Responsabilidade Civil',
        icon: '🚗',
        examples: [
          "Ação indenizatória por acidente de trânsito com perícia técnica e cálculo de danos",
          "Responsabilidade médica com prova pericial, nexo causal e quantificação de danos morais",
          "Indenização por dano moral em relação de consumo com inversão do ônus da prova",
          "Ação contra o Estado por responsabilidade objetiva com nexo causal e quantum indenizatório",
          "Responsabilidade civil por acidente de trabalho com perícia e pensionamento",
          "Dano ambiental com identificação do nexo, perícia técnica e reparação integral"
        ]
      },
      'direitos-reais': {
        name: 'Direitos Reais',
        icon: '🏠',
        examples: [
          "Ação de despejo por falta de pagamento com notificação premonitória e retomada do imóvel",
          "Usucapião extraordinária com posse, tempo, animus domini e sentença declaratória",
          "Ação reivindicatória com prova de propriedade, esbulho e reintegração na posse",
          "Processo de adjudicação compulsória com promessa de compra e venda e registro",
          "Ação de divisão de coisa comum com avaliação, partilha e extinção de condomínio",
          "Retificação de registro imobiliário com medição, confrontação e averbação",
          "Ação possessória de manutenção de posse com liminar e proteção possessória"
        ]
      },
      'empresarial': {
        name: 'Direito Empresarial',
        icon: '🏢',
        examples: [
          "Recuperação judicial de empresa com plano de recuperação, assembleia e homologação",
          "Dissolução de sociedade com apuração de haveres, liquidação e partilha",
          "Ação de responsabilidade contra administrador por desconsideração da personalidade",
          "Processo falimentar com pedido, sentença declaratória, arrecadação e realização do ativo",
          "Conflito societário com exclusão de sócio, apuração de haveres e dissolução parcial",
          "Propriedade intelectual com registro, proteção e ação de violação de marca"
        ]
      }
    }
  },
  criminal: {
    icon: '🔒',
    name: 'Direito Criminal',
    subcategories: {
      'crimes-pessoas': {
        name: 'Crimes Contra a Pessoa',
        icon: '👤',
        examples: [
          "Homicídio doloso com flagrante, inquérito, denúncia, instrução e julgamento pelo júri",
          "Lesão corporal grave com exame de corpo de delito, inquérito e ação penal",
          "Ameaça com registro de ocorrência, inquérito policial e ação penal privada",
          "Sequestro e cárcere privado com investigação, denúncia e julgamento",
          "Estupro com exame pericial, inquérito sigiloso e ação penal pública incondicionada",
          "Calúnia e difamação com queixa-crime e ação penal privada"
        ]
      },
      'crimes-patrimonio': {
        name: 'Crimes Contra o Patrimônio',
        icon: '💰',
        examples: [
          "Furto qualificado com flagrante, inquérito, denúncia e julgamento",
          "Roubo majorado com prisão em flagrante, audiência de custódia e ação penal",
          "Estelionato com investigação, representação da vítima e ação penal pública",
          "Apropriação indébita com notitia criminis, inquérito e denúncia",
          "Extorsão mediante sequestro com operação policial, inquérito e júri popular",
          "Receptação com apreensão de objetos, perícia e ação penal"
        ]
      },
      'crimes-organizacao': {
        name: 'Crime Organizado',
        icon: '🕴️',
        examples: [
          "Organização criminosa com investigação, quebra de sigilo e denúncia múltipla",
          "Lavagem de dinheiro com rastreamento financeiro, COAF e ação penal",
          "Tráfico de drogas com operação policial, apreensão, perícia e julgamento",
          "Corrupção ativa e passiva com investigação, delação premiada e ação penal",
          "Formação de quadrilha com interceptação telefônica e operação conjunta",
          "Crimes eleitorais com investigação, TRE e ação de impugnação de mandato"
        ]
      },
      'procedimentos-especiais': {
        name: 'Procedimentos Especiais',
        icon: '📋',
        examples: [
          "Processo do Tribunal do Júri com pronúncia, libelo, sessão plenária e veredicto",
          "Habeas Corpus com impetração, informações da autoridade e julgamento",
          "Mandado de Segurança Criminal com impetrações e liminar",
          "Revisão Criminal com petição, instrução e julgamento pelo tribunal",
          "Execução penal com progressão de regime, livramento condicional e remição",
          "Procedimento sumário com citação, defesa prévia e audiência una",
          "Lei Maria da Penha com medidas protetivas, inquérito e ação penal"
        ]
      },
      'fase-investigatoria': {
        name: 'Fase Investigatória',
        icon: '🔍',
        examples: [
          "Inquérito policial com notitia criminis, investigação, indiciamento e relatório",
          "Prisão em flagrante com auto, comunicação e audiência de custódia",
          "Prisão preventiva com representação, decisão judicial e revisão periódica",
          "Busca e apreensão domiciliar com mandado judicial e execução policial",
          "Interceptação telefônica com autorização judicial e degravação",
          "Quebra de sigilo bancário com decisão fundamentada e análise pericial",
          "Colaboração premiada com acordo, homologação e cumprimento"
        ]
      }
    }
  }
};

const LegalExamplesManager: React.FC<LegalExamplesManagerProps> = ({
  onExampleClick,
  isLoading
}) => {
  const [activeCategory, setActiveCategory] = useState<'civil' | 'criminal'>('civil');
  const [activeSubcategory, setActiveSubcategory] = useState<string>('obrigacoes-contratos');

  // Atualizar subcategoria quando mudar de categoria
  const handleCategoryChange = (category: 'civil' | 'criminal') => {
    setActiveCategory(category);
    // Definir a primeira subcategoria da nova categoria
    const firstSubcategory = Object.keys(legalExamples[category].subcategories)[0];
    setActiveSubcategory(firstSubcategory);
  };

  const currentSubcategories = legalExamples[activeCategory].subcategories;
  const currentExamples: string[] = (currentSubcategories as any)[activeSubcategory]?.examples || [];

  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-gray-800 mb-3">
        📋 Exemplos jurídicos especializados:
      </label>
      
      {/* Category Tabs - Civil vs Criminal */}
      <div className="flex space-x-1 mb-4 bg-gray-100 rounded-lg p-1">
        {Object.entries(legalExamples).map(([categoryKey, categoryData]) => (
          <button
            key={categoryKey}
            onClick={() => handleCategoryChange(categoryKey as 'civil' | 'criminal')}
            disabled={isLoading}
            className={`flex-1 px-4 py-3 text-sm font-medium rounded-md transition-all duration-200 flex items-center justify-center space-x-2 ${
              activeCategory === categoryKey
                ? 'bg-white text-blue-600 shadow-sm border border-blue-200'
                : 'text-gray-600 hover:text-gray-800 disabled:opacity-50'
            }`}
          >
            <span className="text-lg">{categoryData.icon}</span>
            <span>{categoryData.name}</span>
          </button>
        ))}
      </div>

      {/* Subcategory Selection */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center space-x-2">
          <span>{legalExamples[activeCategory].icon}</span>
          <span>Especialidades de {legalExamples[activeCategory].name}:</span>
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {Object.entries(currentSubcategories).map(([subKey, subData]) => (
            <button
              key={subKey}
              onClick={() => setActiveSubcategory(subKey)}
              disabled={isLoading}
              className={`text-left p-3 rounded-lg text-xs transition-all duration-200 flex items-center space-x-3 ${
                activeSubcategory === subKey
                  ? 'bg-blue-100 border-2 border-blue-300 text-blue-800'
                  : 'bg-white border border-gray-200 hover:border-blue-200 hover:bg-blue-50 text-gray-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <span className="text-lg">{subData.icon}</span>
              <div>
                <div className="font-semibold">{subData.name}</div>
                <div className="text-gray-500 text-xs">
                  {subData.examples.length} exemplo{subData.examples.length !== 1 ? 's' : ''}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Examples List */}
      <div className="space-y-2 max-h-40 overflow-y-auto bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h5 className="text-sm font-semibold text-gray-800 flex items-center space-x-2">
            <span>{(currentSubcategories as any)[activeSubcategory]?.icon}</span>
            <span>{(currentSubcategories as any)[activeSubcategory]?.name}</span>
          </h5>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {currentExamples.length} exemplos
          </span>
        </div>
        
        {currentExamples.map((example, index: number) => (
          <button
            key={index}
            onClick={() => onExampleClick(example)}
            disabled={isLoading}
            className="w-full text-left p-3 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <div className="flex items-start space-x-3">
              <span className="text-blue-600 font-bold group-hover:text-blue-700 mt-0.5 text-xs">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex-1 leading-relaxed">{example}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Statistics */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-3">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-blue-600">
              {Object.keys(currentSubcategories).length}
            </div>
            <div className="text-xs text-blue-700">Especialidades</div>
          </div>
          <div>
            <div className="text-lg font-bold text-purple-600">
              {currentExamples.length}
            </div>
            <div className="text-xs text-purple-700">Exemplos Ativos</div>
          </div>
          <div>
            <div className="text-lg font-bold text-green-600">
              {Object.values(currentSubcategories).reduce((total, sub) => total + sub.examples.length, 0)}
            </div>
            <div className="text-xs text-green-700">Total da Área</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalExamplesManager;
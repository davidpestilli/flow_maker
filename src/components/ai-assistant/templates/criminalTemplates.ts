// ai-assistant/templates/criminalTemplates.ts
export const criminalTemplates = {
  'crimes-pessoas': {
    name: 'Crimes Contra a Pessoa',
    icon: '👤',
    prompts: [
      "Homicídio doloso com flagrante, inquérito, denúncia, instrução e julgamento pelo júri",
      "Lesão corporal grave com exame de corpo de delito, inquérito e ação penal",
      "Ameaça com registro de ocorrência, inquérito policial e ação penal privada",
      "Sequestro e cárcere privado com investigação, denúncia e julgamento",
      "Estupro com exame pericial, inquérito sigiloso e ação penal pública incondicionada"
    ]
  },
  'crimes-patrimonio': {
    name: 'Crimes Contra o Patrimônio', 
    icon: '💰',
    prompts: [
      "Furto qualificado com flagrante, inquérito, denúncia e julgamento",
      "Roubo majorado com prisão em flagrante, audiência de custódia e ação penal",
      "Estelionato com investigação, representação da vítima e ação penal pública",
      "Apropriação indébita com notitia criminis, inquérito e denúncia",
      "Extorsão mediante sequestro com operação policial, inquérito e júri popular"
    ]
  },
  'crimes-organizacao': {
    name: 'Crime Organizado',
    icon: '🕴️',
    prompts: [
      "Organização criminosa com investigação, quebra de sigilo e denúncia múltipla",
      "Lavagem de dinheiro com rastreamento financeiro, COAF e ação penal",
      "Tráfico de drogas com operação policial, apreensão, perícia e julgamento",
      "Corrupção ativa e passiva com investigação, delação premiada e ação penal",
      "Formação de quadrilha com interceptação telefônica e operação conjunta"
    ]
  },
  'fase-investigatoria': {
    name: 'Fase Investigatória',
    icon: '🔍',
    prompts: [
      "Inquérito policial com notitia criminis, investigação, indiciamento e relatório",
      "Prisão em flagrante com auto, comunicação e audiência de custódia", 
      "Prisão preventiva com representação, decisão judicial e revisão periódica",
      "Busca e apreensão domiciliar com mandado judicial e execução policial",
      "Interceptação telefônica com autorização judicial e degravação"
    ]
  },
  'processo-penal': {
    name: 'Processo Penal',
    icon: '🏛️',
    prompts: [
      "Ação penal pública desde recebimento da denúncia até sentença com todas as fases do processo",
      "Ação penal privada com queixa-crime, citação, resposta à acusação e instrução",
      "Procedimento do júri popular com pronúncia, libelo e sessão plenária",
      "Procedimento sumaríssimo com transação penal e composição de danos",
      "Suspensão condicional do processo com proposta, audiência e período de prova",
      "Habeas corpus com impetrante, paciente, autoridade coatora e julgamento",
      "Prisão em flagrante delito com auto, comunicação e relaxamento ou conversão",
      "Liberdade provisória com ou sem fiança, requisitos e medidas cautelares",
      "Recursos criminais: apelação, recurso em sentido estrito e embargos infringentes",
      "Execução penal com progressão de regime, livramento condicional e remição",
      "Revisão criminal com ação rescisória da sentença penal condenatória transitada",
      "Procedimento de medida de segurança com incidente de insanidade mental",
      "Processo de extradição com pedido, prisão preventiva e decisão do STF"
    ]
  }
};
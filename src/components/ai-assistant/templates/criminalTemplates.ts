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
  }
};
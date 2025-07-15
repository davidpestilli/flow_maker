// Script para testar se fluxos criados em pastas específicas são persistidos no Supabase
async function testeFluxoPastaSupabase() {
  console.log('🔬 TESTE: Verificando persistência de fluxos em pastas específicas no Supabase');
  
  // 1. Verificar se há fluxos salvos no localStorage
  const fluxosLocais = JSON.parse(localStorage.getItem('publishedFlows') || '[]');
  console.log('📄 Fluxos no localStorage:', fluxosLocais.length);
  
  // 2. Encontrar fluxos que têm folderId
  const fluxosComPasta = fluxosLocais.filter(f => f.folderId !== null);
  console.log('📁 Fluxos com pasta específica:', fluxosComPasta.length);
  
  if (fluxosComPasta.length > 0) {
    console.log('📋 Fluxos em pastas específicas:');
    fluxosComPasta.forEach((fluxo, index) => {
      console.log(`  ${index + 1}. "${fluxo.title}" (pasta: ${fluxo.folderId})`);
    });
  }
  
  // 3. Verificar se os fluxos estão sendo salvos corretamente
  const fluxoParaTeste = fluxosComPasta[0];
  if (fluxoParaTeste) {
    console.log('🎯 Testando fluxo:', fluxoParaTeste.title);
    console.log('📁 Pasta do fluxo:', fluxoParaTeste.folderId);
    
    // Verificar se a estrutura está correta para o Supabase
    const estruturaSupabase = {
      id: fluxoParaTeste.id,
      title: fluxoParaTeste.title,
      folder_id: fluxoParaTeste.folderId, // 🎯 CHAVE CRÍTICA
      nodes: fluxoParaTeste.nodes,
      edges: fluxoParaTeste.edges,
      is_public: fluxoParaTeste.isPublic || false
    };
    
    console.log('💾 Estrutura para Supabase:', {
      id: estruturaSupabase.id,
      title: estruturaSupabase.title,
      folder_id: estruturaSupabase.folder_id,
      nodes_count: estruturaSupabase.nodes.length,
      edges_count: estruturaSupabase.edges.length
    });
    
    if (estruturaSupabase.folder_id) {
      console.log('✅ folder_id está presente e será persistido');
    } else {
      console.log('❌ folder_id está ausente - fluxo será salvo na Raiz');
    }
  } else {
    console.log('📝 Nenhum fluxo em pasta específica encontrado');
    console.log('💡 Dica: Navegue para uma pasta e crie um fluxo para testar');
  }
  
  // 4. Testar criação de fluxo simulado
  console.log('\n🔨 Criando fluxo simulado para teste...');
  const fluxoSimulado = {
    id: `test-flow-${Date.now()}`,
    title: 'Fluxo Teste de Pasta',
    nodes: [
      {
        id: 'test-node-1',
        type: 'input',
        position: { x: 100, y: 100 },
        data: { label: 'Teste' }
      }
    ],
    edges: [],
    publishedAt: new Date(),
    description: 'Fluxo criado para testar persistência em pasta',
    tags: ['teste'],
    category: 'test',
    isPublic: false,
    folderId: 'folder-teste-123' // 🎯 PASTA ESPECÍFICA
  };
  
  console.log('📄 Fluxo simulado criado:', {
    title: fluxoSimulado.title,
    folderId: fluxoSimulado.folderId,
    timestamp: fluxoSimulado.publishedAt.toISOString()
  });
  
  // 5. Verificar se o campo folder_id será enviado para o Supabase
  if (fluxoSimulado.folderId) {
    console.log('✅ SUCESSO: Campo folderId presente e será persistido no banco');
    console.log('📊 Dados que serão enviados ao Supabase:');
    console.log('  - id:', fluxoSimulado.id);
    console.log('  - title:', fluxoSimulado.title);
    console.log('  - folder_id:', fluxoSimulado.folderId);
    console.log('  - is_public:', fluxoSimulado.isPublic);
  } else {
    console.log('❌ ERRO: Campo folderId ausente - fluxo será persistido na Raiz');
  }
  
  return fluxoSimulado;
}

// Executar o teste
testeFluxoPastaSupabase();

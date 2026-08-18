// Teste da funcionalidade de criação de fluxos em pastas específicas
async function testeFolderIdPersistencia() {
  console.log('🧪 TESTANDO PERSISTÊNCIA DE FLUXOS EM PASTAS ESPECÍFICAS');
  
  // Simular navegação para uma pasta específica
  const testeFolder = {
    id: 'folder-teste-123',
    name: 'Pasta de Teste',
    parentId: null
  };
  
  console.log('📁 Simulando navegação para pasta:', testeFolder.name);
  
  // Verificar se o currentFolderId é atualizado
  const currentFolderId = window.localStorage.getItem('currentFolderId');
  console.log('📍 Pasta atual no localStorage:', currentFolderId);
  
  // Simular criação de fluxo
  const novoFluxo = {
    id: `flow-${Date.now()}`,
    title: 'Fluxo de Teste na Pasta',
    nodes: [
      {
        id: 'node-1',
        type: 'input',
        position: { x: 100, y: 100 },
        data: { label: 'Início' }
      },
      {
        id: 'node-2',
        type: 'default',
        position: { x: 300, y: 100 },
        data: { label: 'Processo' }
      }
    ],
    edges: [
      {
        id: 'edge-1',
        source: 'node-1',
        target: 'node-2',
        type: 'smoothstep'
      }
    ],
    publishedAt: new Date(),
    description: 'Fluxo criado para testar persistência em pasta específica',
    tags: ['teste', 'pasta'],
    category: 'test',
    isPublic: false,
    folderId: testeFolder.id // 🎯 DEVE SER PERSISTIDO NO BANCO
  };
  
  console.log('📄 Fluxo criado:', {
    id: novoFluxo.id,
    title: novoFluxo.title,
    folderId: novoFluxo.folderId,
    nodes: novoFluxo.nodes.length,
    edges: novoFluxo.edges.length
  });
  
  // Verificar se o folderId está sendo incluído na estrutura
  if (novoFluxo.folderId) {
    console.log('✅ folderId está definido:', novoFluxo.folderId);
  } else {
    console.log('❌ folderId está null/undefined');
  }
  
  // Testar salvamento no Supabase (simulado)
  try {
    console.log('💾 Testando salvamento no Supabase...');
    
    // Verificar se a estrutura do banco incluirá o folder_id
    const dadosParaSupabase = {
      id: novoFluxo.id,
      title: novoFluxo.title,
      description: novoFluxo.description,
      nodes: novoFluxo.nodes,
      edges: novoFluxo.edges,
      published_at: novoFluxo.publishedAt.toISOString(),
      is_public: novoFluxo.isPublic,
      tags: novoFluxo.tags,
      category: novoFluxo.category,
      folder_id: novoFluxo.folderId // 🎯 CAMPO CRÍTICO
    };
    
    console.log('📋 Dados preparados para Supabase:', {
      id: dadosParaSupabase.id,
      title: dadosParaSupabase.title,
      folder_id: dadosParaSupabase.folder_id,
      is_public: dadosParaSupabase.is_public
    });
    
    if (dadosParaSupabase.folder_id) {
      console.log('✅ folder_id será persistido no banco:', dadosParaSupabase.folder_id);
    } else {
      console.log('❌ folder_id é null - fluxo irá para Raiz');
    }
    
  } catch (error) {
    console.error('❌ Erro no teste de salvamento:', error);
  }
  
  // Testar recuperação da pasta
  console.log('🔄 Testando recuperação após refresh...');
  
  const fluxosRecuperados = JSON.parse(localStorage.getItem('publishedFlows') || '[]');
  const fluxoNaPasta = fluxosRecuperados.find(f => f.folderId === testeFolder.id);
  
  if (fluxoNaPasta) {
    console.log('✅ Fluxo encontrado na pasta após refresh:', fluxoNaPasta.title);
  } else {
    console.log('❌ Fluxo não encontrado na pasta após refresh');
  }
}

// Executar o teste
testeFolderIdPersistencia();

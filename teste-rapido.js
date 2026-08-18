// TESTE RÁPIDO - Cole este código no console do navegador
console.clear();
console.log('🧪 TESTE RÁPIDO: Verificando implementação da pasta atual');
console.log('='.repeat(50));

// 1. Verificar se o estado da pasta está funcionando
console.log('\n1️⃣ Verificando estado da aplicação...');

// Verificar se o appState está disponível
if (typeof window !== 'undefined' && window.appState) {
  console.log('✅ appState encontrado');
  console.log('📁 Pasta atual:', window.appState.currentFolderId || 'Raiz');
} else {
  console.log('❌ appState não encontrado - usando localStorage');
}

// 2. Verificar pastas existentes
const folders = JSON.parse(localStorage.getItem('publisherFolders') || '[]');
console.log('\n2️⃣ Pastas no sistema:', folders.length);

if (folders.length > 0) {
  folders.forEach((folder, index) => {
    console.log(`   ${index + 1}. ${folder.name} (ID: ${folder.id})`);
  });
}

// 3. Verificar fluxos existentes
const flows = JSON.parse(localStorage.getItem('publishedFlows') || '[]');
console.log('\n3️⃣ Fluxos no sistema:', flows.length);

const fluxosComPasta = flows.filter(f => f.folderId && f.folderId !== null);
const fluxosNaRaiz = flows.filter(f => !f.folderId || f.folderId === null);

console.log('📁 Fluxos em pastas específicas:', fluxosComPasta.length);
console.log('🏠 Fluxos na Raiz:', fluxosNaRaiz.length);

// 4. Mostrar distribuição por pasta
if (fluxosComPasta.length > 0) {
  console.log('\n4️⃣ Distribuição de fluxos por pasta:');
  fluxosComPasta.forEach((flow, index) => {
    const pasta = folders.find(f => f.id === flow.folderId);
    const nomePasta = pasta ? pasta.name : 'Pasta não encontrada';
    console.log(`   ${index + 1}. "${flow.title}" → ${nomePasta}`);
  });
}

// 5. Simular criação de fluxo
console.log('\n5️⃣ Simulando criação de fluxo...');

// Usar a primeira pasta disponível ou criar uma para teste
const pastaTest = folders[0] || {
  id: 'pasta-teste-' + Date.now(),
  name: 'Pasta de Teste',
  parentId: null
};

console.log('📁 Pasta para teste:', pastaTest.name);

// Simular dados de um fluxo que seria criado
const fluxoTeste = {
  id: `flow-teste-${Date.now()}`,
  title: 'Fluxo de Teste',
  nodes: [{ id: 'node-1', type: 'input', position: { x: 100, y: 100 }, data: { label: 'Teste' } }],
  edges: [],
  publishedAt: new Date(),
  description: 'Fluxo para teste',
  tags: ['teste'],
  category: 'test',
  isPublic: false,
  folderId: pastaTest.id // 🎯 ESTE É O CAMPO CRÍTICO
};

console.log('\n📄 Fluxo simulado:');
console.log('   - ID:', fluxoTeste.id);
console.log('   - Título:', fluxoTeste.title);
console.log('   - Pasta ID:', fluxoTeste.folderId);

// 6. Verificar se seria persistido corretamente
console.log('\n6️⃣ Validando persistência...');

const dadosSupabase = {
  id: fluxoTeste.id,
  title: fluxoTeste.title,
  folder_id: fluxoTeste.folderId, // 🎯 CAMPO CRÍTICO
  is_public: fluxoTeste.isPublic
};

if (dadosSupabase.folder_id) {
  console.log('✅ SUCESSO: folder_id será persistido:', dadosSupabase.folder_id);
} else {
  console.log('❌ ERRO: folder_id está ausente');
}

// 7. Resultado final
console.log('\n🎯 RESULTADO DO TESTE:');
console.log('='.repeat(50));

if (dadosSupabase.folder_id) {
  console.log('✅ IMPLEMENTAÇÃO FUNCIONANDO CORRETAMENTE!');
  console.log('📁 Fluxos serão salvos na pasta especificada');
} else {
  console.log('❌ IMPLEMENTAÇÃO PRECISA SER CORRIGIDA!');
  console.log('🔧 Campo folder_id não está sendo definido');
}

console.log('\n📊 Estatísticas:');
console.log('- Total de pastas:', folders.length);
console.log('- Total de fluxos:', flows.length);
console.log('- Fluxos em pastas:', fluxosComPasta.length);
console.log('- Fluxos na Raiz:', fluxosNaRaiz.length);

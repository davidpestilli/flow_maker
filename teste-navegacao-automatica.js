// Teste para verificar se a navegação automática após mover fluxo está funcionando
function testeNavegacaoAutomatica() {
  console.clear();
  console.log('🔄 TESTE: Navegação Automática Após Mover Fluxo');
  console.log('=' .repeat(50));
  
  // 1. Verificar estado atual
  console.log('\n1️⃣ Estado atual do sistema:');
  
  const folders = JSON.parse(localStorage.getItem('publisherFolders') || '[]');
  const flows = JSON.parse(localStorage.getItem('publishedFlows') || '[]');
  
  console.log('📁 Pastas disponíveis:', folders.length);
  folders.forEach((folder, index) => {
    console.log(`   ${index + 1}. ${folder.name} (ID: ${folder.id})`);
  });
  
  console.log('\n📄 Fluxos disponíveis:', flows.length);
  flows.forEach((flow, index) => {
    const pasta = flow.folderId ? 
      folders.find(f => f.id === flow.folderId)?.name || 'Pasta não encontrada' : 
      'Raiz';
    console.log(`   ${index + 1}. "${flow.title}" → ${pasta}`);
  });
  
  // 2. Verificar pasta atual
  console.log('\n2️⃣ Pasta atual do sistema:');
  
  // Tentar acessar o estado da aplicação
  if (typeof window !== 'undefined' && window.appState) {
    console.log('📍 Pasta atual (appState):', window.appState.currentFolderId || 'Raiz');
  } else {
    console.log('⚠️  appState não acessível - verificando localStorage');
  }
  
  // 3. Simular movimentação de fluxo
  console.log('\n3️⃣ Simulando movimentação de fluxo:');
  
  if (flows.length > 0 && folders.length > 0) {
    const fluxoTeste = flows[0];
    const pastaDestino = folders[0];
    
    console.log(`📦 Fluxo a ser movido: "${fluxoTeste.title}"`);
    console.log(`📁 Pasta de destino: "${pastaDestino.name}"`);
    console.log(`🔄 Pasta atual antes: ${fluxoTeste.folderId || 'Raiz'}`);
    
    // Simular a movimentação
    const fluxoMovido = {
      ...fluxoTeste,
      folderId: pastaDestino.id
    };
    
    console.log(`✅ Fluxo movido com sucesso!`);
    console.log(`📁 Nova pasta do fluxo: ${pastaDestino.name}`);
    console.log(`🔄 Sistema deveria navegar para: ${pastaDestino.name}`);
    
    // Verificar se a navegação automática funcionaria
    console.log('\n🎯 Resultado esperado:');
    console.log(`- Fluxo "${fluxoMovido.title}" agora está na pasta "${pastaDestino.name}"`);
    console.log(`- Usuário deveria ser navegado automaticamente para "${pastaDestino.name}"`);
    console.log(`- Console deveria mostrar: "🔄 Navegando automaticamente para pasta de destino: ${pastaDestino.id}"`);
    
  } else {
    console.log('⚠️  Não há fluxos ou pastas suficientes para testar');
    console.log('💡 Dica: Crie ao menos 1 pasta e 1 fluxo para testar');
  }
  
  // 4. Instruções para teste manual
  console.log('\n4️⃣ Como testar manualmente:');
  console.log('=' .repeat(50));
  console.log('1. Vá para a aba Publisher');
  console.log('2. Localize um fluxo com o menu "⋮"');
  console.log('3. Clique em "📁 Mover para pasta"');
  console.log('4. Escolha uma pasta diferente');
  console.log('5. Observe se você é automaticamente navegado para a pasta');
  console.log('6. Verifique no console por mensagens como:');
  console.log('   "🔄 Navegando automaticamente para pasta de destino: [ID]"');
  
  // 5. Verificação de logs
  console.log('\n5️⃣ Logs a observar:');
  console.log('- "Fluxo [NOME] movido para [PASTA]"');
  console.log('- "🔄 Navegando automaticamente para pasta de destino: [ID]"');
  console.log('- "📁 Pasta atual mudou para: [ID]"');
  
  return {
    folders: folders.length,
    flows: flows.length,
    canTest: flows.length > 0 && folders.length > 0
  };
}

// Executar o teste
const resultado = testeNavegacaoAutomatica();

if (resultado.canTest) {
  console.log('\n✅ SISTEMA PRONTO PARA TESTE!');
  console.log('Você pode testar a navegação automática agora.');
} else {
  console.log('\n⚠️  SISTEMA NÃO PRONTO PARA TESTE');
  console.log('Crie ao menos 1 pasta e 1 fluxo primeiro.');
}

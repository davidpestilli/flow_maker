// Script para debugar o problema da pasta atual sendo resetada para Raiz
function debugCurrentFolderReset() {
  console.clear();
  console.log('🔧 DEBUG: Problema da Pasta Atual sendo Resetada');
  console.log('=' .repeat(50));
  
  // 1. Verificar estado inicial
  console.log('\n1️⃣ Estado inicial:');
  const folders = JSON.parse(localStorage.getItem('publisherFolders') || '[]');
  const flows = JSON.parse(localStorage.getItem('publishedFlows') || '[]');
  
  console.log('📁 Pastas:', folders.length);
  console.log('📄 Fluxos:', flows.length);
  
  if (typeof window !== 'undefined' && window.appState) {
    console.log('🎯 Pasta atual (appState):', window.appState.currentFolderId || 'Raiz');
  }
  
  // 2. Logs a observar durante o teste
  console.log('\n2️⃣ Logs a observar durante movimentação:');
  console.log('=' .repeat(40));
  console.log('✅ Logs esperados (ordem correta):');
  console.log('   1. "🔄 useFolderState: Movendo fluxo: [dados]"');
  console.log('   2. "🔄 Publisher: onFlowsChange chamado com X fluxos"');
  console.log('   3. "📍 Mantendo usuário na localização atual após mover fluxo"');
  console.log('   4. "🔄 useFolderState: Após mover fluxo, currentFolderId: [valor]"');
  console.log('   5. "🔄 Publisher: Comunicando mudança de pasta atual: [valor]"');
  console.log('   6. "📁 App: Recebendo mudança de pasta atual: [valor]"');
  
  console.log('\n❌ Logs problemáticos (indicam bug):');
  console.log('   - "🔄 useFolderState: Sincronizando folders" (indica re-render desnecessário)');
  console.log('   - "📁 App: Pasta atual mudou para: Raiz" (quando não deveria)');
  console.log('   - Múltiplas execuções do mesmo log');
  
  // 3. Possíveis causas
  console.log('\n3️⃣ Possíveis causas do problema:');
  console.log('=' .repeat(40));
  console.log('🔍 CAUSA 1: useEffect disparando desnecessariamente');
  console.log('   - initialFolders muda após onFlowsChange');
  console.log('   - Isso pode resetar o estado de navegação');
  
  console.log('\n🔍 CAUSA 2: Conflito entre estados');
  console.log('   - useFolderState.currentFolderId vs useAppState.currentFolderId');
  console.log('   - Um pode estar sobrescrevendo o outro');
  
  console.log('\n🔍 CAUSA 3: Re-render em cadeia');
  console.log('   - onFlowsChange → App.tsx → Publisher → useFolderState → reset');
  
  // 4. Como testar
  console.log('\n4️⃣ Como testar agora:');
  console.log('=' .repeat(40));
  console.log('1. Abra o console do navegador');
  console.log('2. Navegue para uma pasta específica no Publisher');
  console.log('3. Observe os logs de navegação');
  console.log('4. Mova um fluxo para outra pasta');
  console.log('5. Observe CADA log que aparece');
  console.log('6. Identifique qual log indica o reset para Raiz');
  
  // 5. Verificação de sequência
  console.log('\n5️⃣ Sequência correta esperada:');
  console.log('📍 Usuário na pasta X → Move fluxo → Permanece na pasta X');
  console.log('📍 Log final: "📁 App: Pasta atual após mudança: [pasta X]"');
  console.log('❌ Se aparecer "Raiz", há um bug!');
  
  return {
    folders: folders.length,
    flows: flows.length,
    hasAppState: typeof window !== 'undefined' && !!window.appState
  };
}

// Executar o debug
const debugResult = debugCurrentFolderReset();

console.log('\n🎯 PASSO A PASSO PARA IDENTIFICAR O BUG:');
console.log('=' .repeat(50));
console.log('1. Execute este script');
console.log('2. Navegue para uma pasta específica');
console.log('3. Mova um fluxo para outra pasta');
console.log('4. Observe os logs no console');
console.log('5. Procure por logs que indicam reset para Raiz');
console.log('6. Identifique qual função está causando o reset');

if (debugResult.hasAppState) {
  console.log('\n✅ AppState detectado - sistema pronto para debug');
} else {
  console.log('\n⚠️  AppState não detectado - recarregue a página');
}

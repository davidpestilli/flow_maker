// Debug específico para navegador de pastas
console.log('🔍 Debug do Navegador de Pastas');

// Função para verificar estado das pastas
window.debugFolderState = async function() {
  try {
    console.log('1️⃣ Testando FlowService...');
    const module = await import('/src/services/flowService.js');
    const FlowService = module.FlowService;
    
    const result = await FlowService.getAllFoldersHybrid();
    console.log('FlowService result:', result);
    
    console.log('2️⃣ Verificando localStorage...');
    const localStorage = window.localStorage.getItem('publisherFolders');
    console.log('localStorage folders:', localStorage ? JSON.parse(localStorage) : 'vazio');
    
    console.log('3️⃣ Verificando componente Publisher...');
    // Tenta encontrar o componente Publisher no React DevTools
    if (window.React && window.React.version) {
      console.log('React version:', window.React.version);
    }
    
    // Verifica se há dados no sessionStorage também
    console.log('4️⃣ Verificando sessionStorage...');
    const sessionStorage = window.sessionStorage.getItem('publisherFolders');
    console.log('sessionStorage folders:', sessionStorage ? JSON.parse(sessionStorage) : 'vazio');
    
  } catch (error) {
    console.error('Erro no debug:', error);
  }
};

// Função para forçar recarga das pastas
window.reloadFolders = async function() {
  try {
    console.log('🔄 Forçando recarga das pastas...');
    
    // Limpar localStorage
    window.localStorage.removeItem('publisherFolders');
    
    // Recarregar via FlowService
    const module = await import('/src/services/flowService.js');
    const FlowService = module.FlowService;
    
    const result = await FlowService.getAllFoldersHybrid();
    console.log('Pastas recarregadas:', result);
    
    if (result.success && result.folders) {
      // Salvar no localStorage
      const folders = result.folders.map(folderData => ({
        id: folderData.id,
        name: folderData.name,
        parentId: folderData.parentId,
        createdAt: folderData.createdAt,
        updatedAt: folderData.updatedAt
      }));
      
      window.localStorage.setItem('publisherFolders', JSON.stringify(folders));
      console.log('Pastas salvas no localStorage:', folders);
      
      // Disparar evento para forçar re-render
      window.dispatchEvent(new Event('storage'));
    }
    
  } catch (error) {
    console.error('Erro ao recarregar pastas:', error);
  }
};

console.log('✅ Funções de debug disponíveis:');
console.log('- debugFolderState() - Verifica estado das pastas');
console.log('- reloadFolders() - Força recarga das pastas');
console.log('');
console.log('💡 Sugestão: Execute debugFolderState() primeiro para investigar');

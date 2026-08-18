// Script de teste para console do navegador
console.log('🧪 Testando criação e carregamento de pastas');

// Função para testar criação de pasta
async function testarCriacaoPasta() {
  try {
    console.log('1️⃣ Importando FlowService...');
    
    const module = await import('/src/services/flowService.js');
    const FlowService = module.FlowService;
    
    console.log('2️⃣ Testando criação de pasta...');
    const testName = 'Teste Console ' + Date.now();
    const result = await FlowService.createFolderHybrid(testName, null);
    console.log('Resultado criação:', result);
    
    if (result.success) {
      console.log('✅ Pasta criada com sucesso!');
      
      // Testar listagem IMEDIATAMENTE após criação
      console.log('3️⃣ Testando listagem de pastas...');
      const folders = await FlowService.getAllFoldersHybrid();
      console.log('Pastas encontradas:', folders);
      
      // Verificar se a pasta criada está na lista
      if (folders.success && folders.folders) {
        const createdFolder = folders.folders.find(f => f.name === testName);
        if (createdFolder) {
          console.log('✅ Pasta encontrada na listagem:', createdFolder);
        } else {
          console.log('❌ Pasta NÃO encontrada na listagem');
        }
      }
    } else {
      console.error('❌ Erro ao criar pasta:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Erro no teste:', error);
  }
}

// Função para testar apenas o carregamento
async function testarCarregamentoPastas() {
  try {
    console.log('📂 Testando carregamento de pastas...');
    
    const module = await import('/src/services/flowService.js');
    const FlowService = module.FlowService;
    
    const result = await FlowService.getAllFoldersHybrid();
    console.log('Resultado carregamento:', result);
    
    if (result.success && result.folders) {
      console.log(`✅ ${result.folders.length} pastas carregadas:`);
      result.folders.forEach((folder, index) => {
        console.log(`  ${index + 1}. ${folder.name} (ID: ${folder.id})`);
      });
    } else {
      console.error('❌ Erro ao carregar pastas:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Erro no carregamento:', error);
  }
}

// Função para testar diretamente no banco
window.testarSupabase = async function() {
  try {
    console.log('🔧 Testando INSERT direto no banco...');
    
    const module = await import('/src/services/supabase.js');
    const supabase = module.supabase;
    
    // Primeiro, listar pastas existentes
    console.log('📋 Pastas existentes no banco:');
    const { data: existingFolders, error: selectError } = await supabase
      .from('folders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (selectError) {
      console.error('❌ Erro ao listar pastas:', selectError);
    } else {
      console.log('Pastas no banco:', existingFolders);
    }
    
    // Criar nova pasta
    const testName = 'Teste Direto ' + Date.now();
    const { data, error } = await supabase
      .from('folders')
      .insert([{
        name: testName,
        parent_id: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) {
      console.error('❌ Erro INSERT direto:', error);
    } else {
      console.log('✅ INSERT direto funcionou:', data);
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  }
};

// Disponibilizar funções globalmente
window.testarCriacaoPasta = testarCriacaoPasta;
window.testarCarregamentoPastas = testarCarregamentoPastas;

console.log('✅ Funções disponíveis:');
console.log('- testarCriacaoPasta() - Testa criação + carregamento');
console.log('- testarCarregamentoPastas() - Testa apenas carregamento');
console.log('- testarSupabase() - Testa INSERT direto no banco');
console.log('');
console.log('💡 Para testar carregamento após refresh:');
console.log('1. Execute testarCriacaoPasta()');
console.log('2. Dê F5 na página');
console.log('3. Execute testarCarregamentoPastas()');
console.log('4. Verifique se a pasta criada aparece');

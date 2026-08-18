// 🔍 Diagnóstico completo da criação de pastas
console.log('🔍 Iniciando diagnóstico da criação de pastas...');

// Função para testar criação de pasta
async function diagnosticarCriacaoPasta() {
  try {
    // 1. Testar conexão básica
    console.log('1️⃣ Testando conexão com Supabase...');
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(
      'https://rdkvvigjmowtvhxqlrnp.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJka3Z2aWdqbW93dHZoeHFscm5wIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc0MjE2OTA4NCwiZXhwIjoyMDU3NzQ1MDg0fQ.7iTGWIPMWoxTqIU_aX4HaardWqnCWCkPVLzz28eg_SM'
    );
    
    // 2. Testar se a tabela folders existe
    console.log('2️⃣ Verificando se tabela folders existe...');
    const { data: folders, error: foldersError } = await supabase
      .from('folders')
      .select('*')
      .limit(1);
    
    if (foldersError) {
      console.error('❌ Erro ao acessar tabela folders:', foldersError);
      return;
    }
    
    console.log('✅ Tabela folders acessível:', folders);
    
    // 3. Testar função create_folder diretamente
    console.log('3️⃣ Testando função create_folder...');
    const testeFolderName = 'Teste Diagnóstico ' + Date.now();
    
    const { data: createResult, error: createError } = await supabase
      .rpc('create_folder', {
        folder_name: testeFolderName,
        parent_folder_id: null
      });
    
    if (createError) {
      console.error('❌ Erro na função create_folder:', createError);
      console.error('Detalhes do erro:', {
        message: createError.message,
        details: createError.details,
        hint: createError.hint,
        code: createError.code
      });
      return;
    }
    
    console.log('✅ Resultado da função create_folder:', createResult);
    
    // 4. Testar função get_all_folders
    console.log('4️⃣ Testando função get_all_folders...');
    const { data: allFolders, error: getAllError } = await supabase
      .rpc('get_all_folders');
    
    if (getAllError) {
      console.error('❌ Erro na função get_all_folders:', getAllError);
      return;
    }
    
    console.log('✅ Resultado da função get_all_folders:', allFolders);
    
    // 5. Testar através do FlowService
    console.log('5️⃣ Testando através do FlowService...');
    const { FlowService } = await import('/src/services/flowService.js');
    
    const serviceResult = await FlowService.createFolderHybrid('Teste Service ' + Date.now(), null);
    console.log('✅ Resultado do FlowService:', serviceResult);
    
    // 6. Verificar estado de autenticação
    console.log('6️⃣ Verificando estado de autenticação...');
    const { data: { user } } = await supabase.auth.getUser();
    console.log('Estado de autenticação:', user ? 'Autenticado' : 'Não autenticado');
    
    console.log('🎉 Diagnóstico concluído!');
    
  } catch (error) {
    console.error('❌ Erro durante diagnóstico:', error);
  }
}

// Executar diagnóstico
diagnosticarCriacaoPasta();

// Disponibilizar no window para execução manual
window.diagnosticarCriacaoPasta = diagnosticarCriacaoPasta;

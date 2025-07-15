// 🔍 teste-conexao-supabase.ts - Script para testar conexão Supabase
// Execute no console do navegador para testar a conexão

/// <reference types="vite/client" />

// Extend Window interface to include custom properties
declare global {
  interface Window {
    testarConexaoSupabase: typeof testarConexaoSupabase;
    diagnosticarProblemas: typeof diagnosticarProblemas;
  }
}

async function testarConexaoSupabase() {
  console.log('🔍 Iniciando teste de conexão Supabase...');
  
  try {
    // 1. Verificar variáveis de ambiente
    console.log('📋 Verificando configuração...');
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    console.log('URL:', supabaseUrl ? '✅ Configurada' : '❌ Não encontrada');
    console.log('Key:', supabaseKey ? '✅ Configurada' : '❌ Não encontrada');
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('Configurações do Supabase não encontradas no .env');
    }
    
    // 2. Testar importação do cliente
    console.log('📦 Importando cliente Supabase...');
    const { supabase } = await import('./src/services/supabase');
    console.log('✅ Cliente Supabase importado com sucesso');
    
    // 3. Testar conexão básica
    console.log('🔌 Testando conexão básica...');
    const { data, error } = await supabase
      .from('flows')
      .select('count')
      .limit(1);
    
    if (error) {
      console.error('❌ Erro na conexão:', error);
      
      // Verificar tipos específicos de erro
      if (error.message.includes('relation "flows" does not exist')) {
        console.log('📋 A tabela "flows" não existe. Você precisa executar as migrações SQL.');
        return {
          success: false,
          error: 'Tabela flows não existe',
          needsMigration: true
        };
      }
      
      if (error.message.includes('Invalid API key')) {
        console.log('🔑 API Key inválida. Verifique as credenciais no .env');
        return {
          success: false,
          error: 'API Key inválida'
        };
      }
      
      return {
        success: false,
        error: error.message
      };
    }
    
    console.log('✅ Conexão básica bem-sucedida!');
    
    // 4. Testar operações mais específicas
    console.log('🔧 Testando operações do FlowService...');
    
    const { FlowService } = await import('./src/services/flowService');
    
    // Testar função de teste de conexão
    const connectionTest = await FlowService.testConnection();
    console.log('TestConnection resultado:', connectionTest);
    
    if (!connectionTest.success) {
      return {
        success: false,
        error: connectionTest.error,
        stage: 'FlowService.testConnection'
      };
    }
    
    // 5. Testar carregamento de flows
    console.log('📊 Testando carregamento de flows...');
    const flowsResult = await FlowService.loadFlows();
    console.log('LoadFlows resultado:', {
      success: flowsResult.success,
      flowCount: flowsResult.flows?.length || 0,
      error: flowsResult.error
    });
    
    // 6. Testar carregamento de folders (se existir)
    console.log('📁 Testando carregamento de folders...');
    try {
      const foldersResult = await FlowService.getAllFolders();
      console.log('GetAllFolders resultado:', {
        success: foldersResult.success,
        folderCount: foldersResult.folders?.length || 0,
        error: foldersResult.error
      });
    } catch (error) {
      console.log('⚠️ Tabela folders pode não existir ainda:', error);
    }
    
    // 7. Resultado final
    console.log('🎉 Teste completo realizado com sucesso!');
    
    return {
      success: true,
      message: 'Supabase funcionando corretamente',
      flowCount: flowsResult.flows?.length || 0
    };
    
  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    
    // Diagnósticos adicionais
    if (error.message.includes('Failed to fetch')) {
      console.log('🌐 Problema de rede. Verifique sua conexão com a internet.');
    }
    
    if (error.message.includes('CORS')) {
      console.log('🔒 Problema de CORS. Verifique as configurações do projeto Supabase.');
    }
    
    return {
      success: false,
      error: error.message,
      stage: 'setup'
    };
  }
}

// 📋 Diagnósticos adicionais
async function diagnosticarProblemas() {
  console.log('🔍 Executando diagnósticos adicionais...');
  
  // Verificar se está em desenvolvimento
  console.log('Modo:', import.meta.env.DEV ? 'Desenvolvimento' : 'Produção');
  
  // Verificar URL do Supabase
  const url = import.meta.env.VITE_SUPABASE_URL;
  if (url) {
    console.log('URL Supabase:', url);
    
    // Testar se a URL está acessível
    try {
      const response = await fetch(url + '/rest/v1/', {
        method: 'GET',
        headers: {
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY
        }
      });
      
      console.log('Status da URL:', response.status);
      
      if (response.status === 200) {
        console.log('✅ URL Supabase acessível');
      } else if (response.status === 401) {
        console.log('🔑 URL acessível, mas API key pode estar incorreta');
      } else {
        console.log('⚠️ URL retornou status:', response.status);
      }
    } catch (error) {
      console.log('❌ Erro ao acessar URL:', error.message);
    }
  }
}

// 🚀 Executar teste automaticamente
if (typeof window !== 'undefined') {
  console.log('🔍 Para testar a conexão Supabase, execute:');
  console.log('1. testarConexaoSupabase()');
  console.log('2. diagnosticarProblemas()');
  
  // Disponibilizar funções no window
  window.testarConexaoSupabase = testarConexaoSupabase;
  window.diagnosticarProblemas = diagnosticarProblemas;
  
  // Executar teste automaticamente
  testarConexaoSupabase().then(resultado => {
    console.log('📊 Resultado final do teste:', resultado);
    
    if (!resultado.success) {
      console.log('⚠️ Executando diagnósticos adicionais...');
      diagnosticarProblemas();
    }
  });
}

export { testarConexaoSupabase, diagnosticarProblemas };
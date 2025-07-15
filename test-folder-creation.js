// Teste rápido para verificar criação de pastas
import { FlowService } from './src/services/flowService.js';

console.log('🧪 Testando criação de pastas...');

// Teste 1: Criar pasta usando método híbrido
async function testCreateFolder() {
  try {
    console.log('📁 Testando criação de pasta híbrida...');
    
    const result = await FlowService.createFolderHybrid('Teste Pasta', null);
    
    console.log('Resultado:', result);
    
    if (result.success) {
      console.log('✅ Pasta criada com sucesso!', result.folderId);
      
      // Teste 2: Listar pastas
      console.log('📂 Testando listagem de pastas...');
      const folders = await FlowService.getAllFoldersHybrid();
      console.log('Pastas encontradas:', folders);
      
    } else {
      console.error('❌ Erro ao criar pasta:', result.error);
    }
    
  } catch (error) {
    console.error('❌ Erro inesperado:', error);
  }
}

testCreateFolder();

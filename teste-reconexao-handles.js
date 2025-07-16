// Teste para verificar se o sistema de reconexão está funcionando
// Este arquivo pode ser executado no console do navegador para testar

console.log('🧪 Testando Sistema de Reconexão de Handles');

// Simular detecção de handle baseada na região do clique
function testHandleDetection() {
  console.log('📍 Testando detecção de handles por região...');
  
  // Simular dimensões de um nó
  const rect = { width: 200, height: 100 };
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  
  // Função para detectar handle (copiada da implementação)
  function detectHandle(clickX, clickY) {
    const relativeX = (clickX - centerX) / centerX;
    const relativeY = (clickY - centerY) / centerY;
    
    const absX = Math.abs(relativeX);
    const absY = Math.abs(relativeY);
    
    if (absX > absY) {
      return relativeX > 0 ? 'right' : 'left';
    } else {
      return relativeY > 0 ? 'bottom' : 'top';
    }
  }
  
  // Casos de teste
  const testCases = [
    { x: 50, y: 50, expected: 'left', description: 'Clique na esquerda' },
    { x: 150, y: 50, expected: 'right', description: 'Clique na direita' },
    { x: 100, y: 25, expected: 'top', description: 'Clique no topo' },
    { x: 100, y: 75, expected: 'bottom', description: 'Clique embaixo' },
    { x: 25, y: 25, expected: 'left', description: 'Clique canto superior esquerdo' },
    { x: 175, y: 75, expected: 'right', description: 'Clique canto inferior direito' }
  ];
  
  testCases.forEach(({ x, y, expected, description }) => {
    const result = detectHandle(x, y);
    const status = result === expected ? '✅' : '❌';
    console.log(`${status} ${description}: esperado '${expected}', obtido '${result}'`);
  });
}

// Testar validação de handles
function testHandleValidation() {
  console.log('🔍 Testando validação de handles...');
  
  function validateHandle(handle) {
    const validHandles = ['top', 'right', 'bottom', 'left'];
    if (!validHandles.includes(handle)) {
      console.warn(`⚠️ Handle inválido: ${handle}, usando 'left' como padrão`);
      return 'left';
    }
    return handle;
  }
  
  const testHandles = ['top', 'right', 'bottom', 'left', 'invalid', null, undefined, ''];
  
  testHandles.forEach(handle => {
    const result = validateHandle(handle);
    const isValid = ['top', 'right', 'bottom', 'left'].includes(handle);
    const status = isValid ? '✅' : '🔧';
    console.log(`${status} Handle '${handle}' -> '${result}'`);
  });
}

// Testar posicionamento de handles baseado no CSS
function testHandlePositioning() {
  console.log('📐 Testando posicionamento de handles...');
  
  const rect = { width: 200, height: 100 };
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  
  const handles = {
    top: { x: centerX, y: -30, id: 'top' },
    right: { x: rect.width + 30, y: centerY, id: 'right' },
    bottom: { x: centerX, y: rect.height + 30, id: 'bottom' },
    left: { x: -30, y: centerY, id: 'left' }
  };
  
  console.log('🎯 Posições dos handles:');
  Object.entries(handles).forEach(([key, handle]) => {
    console.log(`  ${key}: x=${handle.x}, y=${handle.y}`);
  });
  
  // Testar distâncias
  const handleThreshold = 50;
  const testClick = { x: 100, y: -20 }; // Clique próximo ao handle do topo
  
  console.log(`\n🖱️ Testando clique em (${testClick.x}, ${testClick.y}):`);
  
  let minDistance = Infinity;
  let closestHandle = null;
  
  Object.values(handles).forEach(handle => {
    const distance = Math.sqrt(
      Math.pow(testClick.x - handle.x, 2) + Math.pow(testClick.y - handle.y, 2)
    );
    
    console.log(`  Distância para ${handle.id}: ${distance.toFixed(2)}px`);
    
    if (distance < minDistance && distance <= handleThreshold) {
      minDistance = distance;
      closestHandle = handle.id;
    }
  });
  
  console.log(`✅ Handle mais próximo: ${closestHandle || 'nenhum'}`);
}

// Executar todos os testes
function runAllTests() {
  console.log('🚀 Iniciando testes do sistema de reconexão...\n');
  
  testHandleDetection();
  console.log('');
  testHandleValidation();
  console.log('');
  testHandlePositioning();
  
  console.log('\n✅ Todos os testes concluídos!');
  console.log('💡 Para testar no aplicativo:');
  console.log('1. Ative o modo de reconexão');
  console.log('2. Clique em uma conexão para desacoplá-la');
  console.log('3. Clique em diferentes pontos de um nó de destino');
  console.log('4. Verifique se a conexão vai para o handle correto');
}

// Executar automaticamente se este arquivo for carregado
if (typeof window !== 'undefined') {
  runAllTests();
}

// Exportar para uso manual
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    testHandleDetection,
    testHandleValidation,
    testHandlePositioning,
    runAllTests
  };
}

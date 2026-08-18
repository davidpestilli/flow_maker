/**
 * Testa os prompts de geração Mermaid via DeepSeek.
 * Uso: npx tsx scripts/test-mermaid-prompt.mjs
 * Requer VITE_DEEPSEEK_API_KEY no .env ou variável de ambiente.
 */
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { MermaidPromptService } from '../src/components/ai-assistant/services/mermaidPromptService.ts';
import { parseMermaidFlowchart } from '../src/components/ai-assistant/utils/mermaidFlowLayout.ts';

function loadEnvKey() {
  const envPath = resolve(process.cwd(), '.env');
  if (existsSync(envPath)) {
    const content = readFileSync(envPath, 'utf8');
    for (const line of content.split('\n')) {
      const m = line.match(/^VITE_DEEPSEEK_API_KEY=(.+)$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  return process.env.VITE_DEEPSEEK_API_KEY;
}

const SAMPLE =
  'Fluxo sem lembrete para selecionar partes do polo passivo: validar CPF/CNPJ, verificar se parte está ativa e elegível, checar se é entidade não pesquisável, marcar elegível ou inelegível, repetir para mais partes, e ao final retornar lista de elegíveis ou encaminhar para erro.';

async function main() {
  const key = loadEnvKey();
  if (!key) {
    console.error('❌ VITE_DEEPSEEK_API_KEY não encontrada. Configure .env para rodar o teste.');
    process.exit(1);
  }

  process.env.VITE_DEEPSEEK_API_KEY = key;
  // tsx não expõe import.meta.env — injeta via define implícito no getter se necessário
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    import.meta.env.VITE_DEEPSEEK_API_KEY = key;
  }

  console.log('1/3 Refinando descrição...\n');
  const refined = await MermaidPromptService.refineFlowDescription(SAMPLE);
  console.log(refined.slice(0, 800), refined.length > 800 ? '\n...[truncado]' : '');

  console.log('\n2/3 Gerando Mermaid...\n');
  const mermaid = await MermaidPromptService.generateMermaidCode(refined);
  console.log(mermaid.slice(0, 1200), mermaid.length > 1200 ? '\n...[truncado]' : '');

  console.log('\n3/3 Validando parse local...\n');
  try {
    const parsed = parseMermaidFlowchart(mermaid);
    console.log(`✅ Parse OK: ${parsed.nodes.size} nós, ${parsed.edges.length} arestas`);
    console.log('Nós:', [...parsed.nodes.keys()].join(', '));
  } catch (err) {
    console.error('❌ Parse falhou:', err.message);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌', err.message);
  process.exit(1);
});

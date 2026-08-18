import { readFileSync } from 'fs';
import { mermaidToFlow, LAYOUT_DEFAULTS, NAPE_MERMAID } from './lib/mermaidFlowLayout.mjs';

const { nodes, edges } = mermaidToFlow(NAPE_MERMAID);

const env = Object.fromEntries(
  readFileSync('.env', 'utf8').split('\n').filter(Boolean).map((line) => {
    const i = line.indexOf('=');
    return [line.slice(0, i), line.slice(i + 1)];
  })
);

const headers = {
  apikey: env.VITE_SUPABASE_SERVICE_ROLE_KEY,
  Authorization: `Bearer ${env.VITE_SUPABASE_SERVICE_ROLE_KEY}`,
  'Content-Type': 'application/json',
};

// Remover teste-v2 anterior se existir (não toca em "teste")
await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/flows?title=eq.teste-v2`, {
  method: 'DELETE',
  headers,
});

const userRes = await fetch(
  `${env.VITE_SUPABASE_URL}/rest/v1/flows?select=user_id&title=eq.teste&limit=1`,
  { headers }
);
const userId = (await userRes.json())[0]?.user_id ?? null;

const flowId = crypto.randomUUID();
const now = new Date().toISOString();

const record = {
  id: flowId,
  title: 'teste-v2',
  description: 'NAPE — layout automático aprendido do teste desembolado',
  nodes,
  edges,
  metadata: {
    version: '2.0',
    created_at: now,
    updated_at: now,
    node_count: nodes.length,
    edge_count: edges.length,
    flow_complexity: 'complex',
    source_mermaid: NAPE_MERMAID,
    layout_config: LAYOUT_DEFAULTS,
  },
  settings: { background_variant: 'dots', snap_to_grid: true, snap_grid_size: [15, 15] },
  published_at: now,
  user_id: userId,
  is_public: false,
  tags: ['teste', 'nape', 'mermaid', 'layout-v2'],
  category: 'general',
  folder_id: null,
  created_at: now,
  updated_at: now,
};

const insertRes = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/flows`, {
  method: 'POST',
  headers: { ...headers, Prefer: 'return=representation' },
  body: JSON.stringify(record),
});

const result = await insertRes.json();
if (!insertRes.ok) {
  console.error('Erro:', result);
  process.exit(1);
}

console.log(JSON.stringify({ success: true, flowId: result[0]?.id || flowId, title: 'teste-v2', nodes: nodes.length }, null, 2));


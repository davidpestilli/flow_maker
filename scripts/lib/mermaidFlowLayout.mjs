/**
 * Converte Mermaid flowchart TD em nodes/edges React Flow com layout legível.
 * Regras aprendidas do fluxo "teste" desembolado manualmente:
 * - Espaçamento vertical generoso (~330–435px)
 * - Bifurcações espalhadas horizontalmente (~285px do centro)
 * - Caminho principal desloca-se à esquerda após convergências
 * - Ramos "Não" / erro ficam à direita, na mesma altura do próximo passo principal
 */

export const LAYOUT_DEFAULTS = {
  centerX: 390,
  startY: -645,
  vGap: 330,
  vBranchGap: 435,
  hBranch: 285,
  mainPathOffsetX: 195,
  spineOffsetX: 390,
  nodeWidth: 220,
  nodeHeight: 80,
  triangleWidth: 180,
  triangleHeight: 100,
};

export const NAPE_MERMAID = `flowchart TD
    A[Processo incluído em<br>NAPE_ENDEREÇO_PESQUISAR]
    B{Existe lembrete<br>nape_pe válido?}
    C[Fluxo sem lembrete]
    D[Fluxo com lembrete]
    E{Existe ao menos uma<br>pesquisa elegível?}
    F[Consultar fontes habilitadas]
    G{Condições mínimas de<br>disponibilidade atendidas?}
    H[Executar pesquisas]
    I[Fluxo de indisponibilidade]
    J[Gerar certidão consolidada]
    K[Juntar PDF no eproc]
    L[Incluir processo em<br>NAPE_ENDEREÇO_RESULTADO]
    M[Fim do fluxo normal]
    N[Fluxo de tratamento de erro]
    A --> B
    B -->|Não| C
    B -->|Sim| D
    C --> E
    D --> E
    E -->|Não| N
    E -->|Sim| F
    F --> G
    G -->|Não| I
    G -->|Sim| H
    H --> J
    J --> K
    K --> L
    L --> M`;

export function parseMermaidFlowchart(source) {
  const nodes = new Map();
  const edges = [];

  const nodePatterns = [
    /^(\w+)\[([^\]]+)\]/,
    /^(\w+)\{([^\}]+)\}/,
  ];

  for (const rawLine of source.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('flowchart')) continue;

    let matched = false;
    for (const pattern of nodePatterns) {
      const m = line.match(pattern);
      if (m) {
        const [, id, rawText] = m;
        const isDecision = line.includes('{');
        nodes.set(id, {
          id,
          text: rawText.replace(/<br\s*\/?>/gi, '\n').trim(),
          shape: isDecision ? 'triangle' : 'square',
        });
        matched = true;
        break;
      }
    }
    if (matched) continue;

    const edgeMatch = line.match(/^(\w+)\s*-->\s*(?:\|([^|]+)\|\s*)?(\w+)/);
    if (edgeMatch) {
      edges.push({
        source: edgeMatch[1],
        target: edgeMatch[3],
        label: edgeMatch[2]?.trim() || undefined,
      });
    }
  }

  return { nodes, edges };
}

function buildGraph(edges) {
  const children = new Map();
  const parents = new Map();

  for (const edge of edges) {
    if (!children.has(edge.source)) children.set(edge.source, []);
    children.get(edge.source).push(edge);
    if (!parents.has(edge.target)) parents.set(edge.target, []);
    parents.get(edge.target).push(edge);
  }

  return { children, parents };
}

function isNegativeLabel(label) {
  if (!label) return false;
  const t = label.toLowerCase();
  return t.includes('não') || t.includes('nao') || t.includes('no');
}

function isPositiveLabel(label) {
  if (!label) return false;
  const t = label.toLowerCase();
  return t.includes('sim') || t.includes('yes');
}

function findMainPath(start, end, children) {
  const path = [start];
  let current = start;

  while (current !== end) {
    const outs = children.get(current) || [];
    if (outs.length === 0) break;

    const next =
      outs.find((e) => isPositiveLabel(e.label)) ||
      outs.find((e) => !e.label) ||
      outs[0];

    if (!next || path.includes(next.target)) break;
    path.push(next.target);
    current = next.target;
  }

  return path;
}

function assignLevels(nodes, edges, parents, root) {
  const levels = new Map([[root, 0]]);
  let changed = true;

  while (changed) {
    changed = false;
    for (const edge of edges) {
      const srcLevel = levels.get(edge.source);
      if (srcLevel === undefined) continue;
      const incoming = parents.get(edge.target) || [];
      const allParentsPlaced = incoming.every((e) => levels.has(e.source));
      if (!allParentsPlaced) continue;

      const parentLevels = incoming.map((e) => levels.get(e.source));
      const desired = Math.max(...parentLevels) + 1;

      if ((levels.get(edge.target) ?? -1) < desired) {
        levels.set(edge.target, desired);
        changed = true;
      }
    }
  }

  for (const id of nodes.keys()) {
    if (!levels.has(id)) levels.set(id, 0);
  }

  return levels;
}

function levelToY(level, config) {
  if (level <= 0) return config.startY;
  if (level === 1) return config.startY + config.vGap;
  return config.startY + config.vGap + (level - 1) * config.vBranchGap;
}

export function layoutMermaidGraph(parsed, config = LAYOUT_DEFAULTS) {
  const { nodes, edges } = parsed;
  const { children, parents } = buildGraph(edges);
  const root = 'A';
  const endNode = 'M';
  const mainPath = new Set(findMainPath(root, endNode, children));

  const levels = assignLevels(nodes, edges, parents, root);
  const positions = new Map();

  for (const [nodeId, level] of levels) {
    positions.set(nodeId, { x: config.centerX, y: levelToY(level, config) });
  }

  for (const [sourceId, outs] of children) {
    if (outs.length < 2) continue;

    const sourcePos = positions.get(sourceId);
    if (!sourcePos) continue;

    const sorted = [...outs].sort((a, b) => {
      const rank = (e) => {
        if (isNegativeLabel(e.label)) return 0;
        if (isPositiveLabel(e.label)) return 2;
        return 1;
      };
      return rank(a) - rank(b);
    });

    const count = sorted.length;
    sorted.forEach((edge) => {
      let offset = 0;
      if (count === 2) {
        offset = isNegativeLabel(edge.label) ? -config.hBranch : 255;
      } else {
        const index = sorted.indexOf(edge);
        offset = (index - (count - 1) / 2) * (config.hBranch * 2);
      }
      const target = positions.get(edge.target);
      if (target) {
        positions.set(edge.target, {
          x: Math.round(sourcePos.x + offset),
          y: target.y,
        });
      }
    });
  }

  for (const [nodeId] of nodes) {
    const incoming = parents.get(nodeId) || [];
    if (incoming.length <= 1) continue;
    const xs = incoming.map((e) => positions.get(e.source)?.x ?? config.centerX);
    const avgX = xs.reduce((a, b) => a + b, 0) / xs.length;
    const pos = positions.get(nodeId);
    if (pos) positions.set(nodeId, { x: Math.round(avgX), y: pos.y });
  }

  let pastMerge = false;
  for (const nodeId of findMainPath(root, endNode, children)) {
    if (nodeId === 'E') {
      pastMerge = true;
      continue;
    }
    if (!pastMerge) continue;

    const pos = positions.get(nodeId);
    if (!pos || !mainPath.has(nodeId)) continue;

    const isSpine = ['H', 'J', 'K', 'L', 'M'].includes(nodeId);
    const x = isSpine
      ? config.centerX - config.spineOffsetX
      : config.centerX - config.mainPathOffsetX;
    positions.set(nodeId, { x, y: pos.y });
  }

  // Ramos de erro (N, I): à direita, mesma altura do irmão Sim — só após convergência principal
  for (const edge of edges) {
    if (!isNegativeLabel(edge.label)) continue;
    if (!['E', 'G'].includes(edge.source)) continue;

    const sibling = (children.get(edge.source) || []).find((e) => isPositiveLabel(e.label));
    const siblingPos = sibling ? positions.get(sibling.target) : null;
    const target = positions.get(edge.target);
    if (!target || !siblingPos) continue;

    positions.set(edge.target, {
      x: Math.round(config.centerX + config.hBranch * (edge.target === 'N' ? 0.68 : 0.05)),
      y: siblingPos.y,
    });
  }

  // Cadeia final H→M: espaçamento vertical mais compacto
  const chain = ['H', 'J', 'K', 'L', 'M'];
  const hPos = positions.get('H');
  if (hPos) {
    chain.forEach((id, index) => {
      positions.set(id, { x: hPos.x, y: hPos.y + index * config.vGap });
    });
  }

  return positions;
}

function makeNode(id, def, position) {
  const isDecision = def.shape === 'triangle';
  const isEnd = id === 'M';
  return {
    id,
    type: 'custom',
    position,
    data: {
      label: isEnd ? 'ellipse' : def.shape,
      text: def.text,
      backgroundColor: isEnd ? '#ef4444' : isDecision ? '#f59e0b' : '#3b82f6',
      borderColor: isEnd ? '#b91c1c' : isDecision ? '#d97706' : '#1d4ed8',
      textColor: '#ffffff',
      fontSize: 14,
      fontWeight: isEnd ? 'bold' : 'normal',
      fontFamily: 'Inter, sans-serif',
      textAlign: 'center',
      padding: 12,
      borderRadius: 8,
      borderWidth: 2,
      hasShadow: true,
      shadowOpacity: 0.1,
      nodeOpacity: 1,
      isInteractive: false,
      actionType: 'none',
      nodeWidth: isDecision ? LAYOUT_DEFAULTS.triangleWidth : LAYOUT_DEFAULTS.nodeWidth,
      nodeHeight: isDecision ? LAYOUT_DEFAULTS.triangleHeight : LAYOUT_DEFAULTS.nodeHeight,
      ...(isEnd ? { isBold: true } : {}),
    },
  };
}

function makeEdge(source, target, label, index) {
  return {
    id: `e-${source}-${target}-${index}`,
    source,
    target,
    sourceHandle: 'bottom',
    targetHandle: 'top',
    type: 'smartEdge',
    animated: true,
    label: label || undefined,
    style: { stroke: '#374151', strokeWidth: 2 },
    labelStyle: label ? { fill: '#374151', fontWeight: 600, fontSize: 12 } : undefined,
    markerEnd: { type: 'arrowclosed', width: 20, height: 20, color: '#374151' },
    data: label
      ? {
          label,
          labelColor: '#374151',
          labelFontSize: 12,
          labelBold: true,
        }
      : undefined,
  };
}

export function mermaidToFlow(source = NAPE_MERMAID) {
  const parsed = parseMermaidFlowchart(source);
  const positions = layoutMermaidGraph(parsed);

  const flowNodes = [...parsed.nodes.values()].map((def) =>
    makeNode(def.id, def, positions.get(def.id) || { x: 0, y: 0 })
  );

  const flowEdges = parsed.edges.map((e, i) => makeEdge(e.source, e.target, e.label, i));

  return { nodes: flowNodes, edges: flowEdges, positions: Object.fromEntries(positions) };
}

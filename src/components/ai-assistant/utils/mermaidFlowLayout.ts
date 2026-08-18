import type { Node, Edge } from 'reactflow';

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

export interface MermaidNodeDef {
  id: string;
  text: string;
  shape: 'square' | 'triangle' | 'ellipse';
  isEnd?: boolean;
}

export interface ParsedMermaidEdge {
  source: string;
  target: string;
  label?: string;
}

export interface ParsedMermaid {
  nodes: Map<string, MermaidNodeDef>;
  edges: ParsedMermaidEdge[];
}

export class MermaidParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MermaidParseError';
  }
}

export function parseMermaidFlowchart(source: string): ParsedMermaid {
  const nodes = new Map<string, MermaidNodeDef>();
  const edges: ParsedMermaidEdge[] = [];

  const nodePatterns: Array<{
    regex: RegExp;
    shape: MermaidNodeDef['shape'];
    isEnd?: boolean;
  }> = [
    { regex: /^(\w+)\(\(([^)]+)\)\)/, shape: 'ellipse', isEnd: true },
    { regex: /^(\w+)\(\[([^\]]+)\]\)/, shape: 'ellipse' },
    { regex: /^(\w+)\{([^}]+)\}/, shape: 'triangle' },
    { regex: /^(\w+)\[([^\]]+)\]/, shape: 'square' },
  ];

  for (const rawLine of source.split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('flowchart') || line.startsWith('graph')) continue;

    let matched = false;
    for (const { regex, shape, isEnd } of nodePatterns) {
      const m = line.match(regex);
      if (m) {
        const [, id, rawText] = m;
        const text = rawText.replace(/<br\s*\/?>/gi, '\n').trim();
        nodes.set(id, {
          id,
          text,
          shape,
          isEnd: isEnd || /(^|\s)fim(\s|$)/i.test(text),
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

  if (nodes.size === 0) {
    throw new MermaidParseError('Nenhum nó encontrado. Use sintaxe flowchart TD com nós A[...] ou B{...}.');
  }

  if (edges.length === 0) {
    throw new MermaidParseError('Nenhuma conexão encontrada. Adicione arestas como A --> B.');
  }

  return { nodes, edges };
}

function buildGraph(edges: ParsedMermaidEdge[]) {
  const children = new Map<string, ParsedMermaidEdge[]>();
  const parents = new Map<string, ParsedMermaidEdge[]>();

  for (const edge of edges) {
    if (!children.has(edge.source)) children.set(edge.source, []);
    children.get(edge.source)!.push(edge);
    if (!parents.has(edge.target)) parents.set(edge.target, []);
    parents.get(edge.target)!.push(edge);
  }

  return { children, parents };
}

function isNegativeLabel(label?: string) {
  if (!label) return false;
  const t = label.toLowerCase();
  return t.includes('não') || t.includes('nao') || t.includes('no');
}

function isPositiveLabel(label?: string) {
  if (!label) return false;
  const t = label.toLowerCase();
  return t.includes('sim') || t.includes('yes');
}

function findRoot(nodes: Map<string, MermaidNodeDef>, parents: Map<string, ParsedMermaidEdge[]>) {
  for (const id of nodes.keys()) {
    const incoming = parents.get(id);
    if (!incoming || incoming.length === 0) return id;
  }
  return [...nodes.keys()][0];
}

function findRejectSinksEarly(
  nodes: Map<string, MermaidNodeDef>,
  parents: Map<string, ParsedMermaidEdge[]>
): Set<string> {
  const sinks = new Set<string>();

  for (const id of nodes.keys()) {
    const def = nodes.get(id);
    if (!def || def.shape === 'triangle') continue;

    const incoming = parents.get(id) || [];
    const fromTriangles = incoming.filter(
      (e) => nodes.get(e.source)?.shape === 'triangle'
    );

    if (fromTriangles.length >= 2) {
      sinks.add(id);
    }
  }

  return sinks;
}

function pathScore(path: string[], rejectSinks: Set<string>): number {
  const sinkCount = path.filter((id) => rejectSinks.has(id)).length;
  return path.length * 100 - sinkCount * 50;
}

function findLongestSimplePath(
  start: string,
  end: string,
  children: Map<string, ParsedMermaidEdge[]>,
  rejectSinks: Set<string> = new Set()
): string[] {
  let bestPath: string[] = [start];
  let bestScore = pathScore(bestPath, rejectSinks);

  const dfs = (current: string, path: string[], visited: Set<string>) => {
    if (current === end) {
      const score = pathScore(path, rejectSinks);
      if (score > bestScore) {
        bestScore = score;
        bestPath = [...path];
      }
      return;
    }
    for (const edge of children.get(current) || []) {
      if (visited.has(edge.target)) continue;
      visited.add(edge.target);
      path.push(edge.target);
      dfs(edge.target, path, visited);
      path.pop();
      visited.delete(edge.target);
    }
  };

  dfs(start, [start], new Set([start]));
  return bestPath;
}

function findMainPathEnd(
  root: string,
  nodes: Map<string, MermaidNodeDef>,
  children: Map<string, ParsedMermaidEdge[]>,
  rejectSinks: Set<string>
) {
  const terminals = [...nodes.keys()].filter(
    (id) => !children.has(id) || children.get(id)!.length === 0
  );

  if (terminals.length === 0) return root;

  let bestEnd = terminals[0];
  let bestScore = -1;

  for (const terminal of terminals) {
    const path = findLongestSimplePath(root, terminal, children, rejectSinks);
    const isError = /erro|falha|indispon/i.test(nodes.get(terminal)?.text ?? '');
    const score = pathScore(path, rejectSinks) + (isError ? 0 : 10);
    if (score > bestScore) {
      bestScore = score;
      bestEnd = terminal;
    }
  }

  return bestEnd;
}

function findMainPath(
  start: string,
  end: string,
  children: Map<string, ParsedMermaidEdge[]>,
  rejectSinks: Set<string>
) {
  return findLongestSimplePath(start, end, children, rejectSinks);
}

function isBackEdge(
  edge: ParsedMermaidEdge,
  levels: Map<string, number>
): boolean {
  const srcLevel = levels.get(edge.source);
  const tgtLevel = levels.get(edge.target);
  if (srcLevel === undefined || tgtLevel === undefined) return false;
  return tgtLevel <= srcLevel;
}

function assignLevels(
  nodes: Map<string, MermaidNodeDef>,
  edges: ParsedMermaidEdge[],
  parents: Map<string, ParsedMermaidEdge[]>,
  root: string
) {
  const levels = new Map<string, number>([[root, 0]]);
  let changed = true;
  let iterations = 0;
  const maxIterations = nodes.size * edges.length + 10;

  while (changed && iterations < maxIterations) {
    changed = false;
    iterations++;

    for (const edge of edges) {
      const srcLevel = levels.get(edge.source);
      if (srcLevel === undefined) continue;

      if (isBackEdge(edge, levels)) continue;

      const incoming = parents.get(edge.target) || [];
      const placedParents = incoming.filter((e) => levels.has(e.source));
      if (placedParents.length === 0) continue;

      const currentTarget = levels.get(edge.target);
      const forwardParents = placedParents.filter((e) => {
        const parentLevel = levels.get(e.source)!;
        if (currentTarget === undefined) return true;
        return parentLevel < currentTarget;
      });

      if (forwardParents.length === 0) continue;

      const desired = Math.max(...forwardParents.map((e) => levels.get(e.source)!)) + 1;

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

function findErrorTerminals(
  nodes: Map<string, MermaidNodeDef>,
  children: Map<string, ParsedMermaidEdge[]>,
  mainPath: Set<string>
): Set<string> {
  const terminals = new Set<string>();

  for (const id of nodes.keys()) {
    if (mainPath.has(id)) continue;
    const outs = children.get(id) || [];
    if (outs.length > 0) continue;

    const text = nodes.get(id)?.text ?? '';
    if (/erro|falha|indispon/i.test(text)) {
      terminals.add(id);
    }
  }

  return terminals;
}

function resolveCollisions(
  positions: Map<string, { x: number; y: number }>,
  config: typeof LAYOUT_DEFAULTS
) {
  const minDx = config.nodeWidth * 0.55;
  const minDy = config.vGap * 0.35;
  const ids = [...positions.keys()];

  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = positions.get(ids[i]);
        const b = positions.get(ids[j]);
        if (!a || !b) continue;

        const dx = Math.abs(b.x - a.x);
        const dy = Math.abs(b.y - a.y);

        if (dx >= minDx || dy >= minDy) continue;

        const shift = (minDx - dx) / 2 + 30;
        const dir = b.x >= a.x ? 1 : -1;
        positions.set(ids[i], { x: a.x - shift * dir, y: a.y });
        positions.set(ids[j], { x: b.x + shift * dir, y: b.y });
      }
    }
  }
}

function levelToY(level: number, config: typeof LAYOUT_DEFAULTS) {
  if (level <= 0) return config.startY;
  if (level === 1) return config.startY + config.vGap;
  return config.startY + config.vGap + (level - 1) * config.vBranchGap;
}

export function layoutMermaidGraph(
  parsed: ParsedMermaid,
  config = LAYOUT_DEFAULTS
): Map<string, { x: number; y: number }> {
  const { nodes, edges } = parsed;
  const { children, parents } = buildGraph(edges);
  const root = findRoot(nodes, parents);
  const rejectSinksEarly = findRejectSinksEarly(nodes, parents);
  const endNode = findMainPathEnd(root, nodes, children, rejectSinksEarly);
  const mainPathArr = findMainPath(root, endNode, children, rejectSinksEarly);
  const mainPath = new Set(mainPathArr);
  const rejectSinks = rejectSinksEarly;
  const errorTerminals = findErrorTerminals(nodes, children, mainPath);

  const levels = assignLevels(nodes, edges, parents, root);
  const positions = new Map<string, { x: number; y: number }>();

  for (const [nodeId, level] of levels) {
    positions.set(nodeId, { x: config.centerX, y: levelToY(level, config) });
  }

  const positiveOffset = config.hBranch;

  for (const [sourceId, outs] of children) {
    if (outs.length < 2) continue;

    const sourcePos = positions.get(sourceId);
    if (!sourcePos) continue;

    const sorted = [...outs].sort((a, b) => {
      const rank = (e: ParsedMermaidEdge) => {
        if (isNegativeLabel(e.label)) return 0;
        if (isPositiveLabel(e.label)) return 2;
        return 1;
      };
      return rank(a) - rank(b);
    });

    const count = sorted.length;
    sorted.forEach((edge) => {
      if (rejectSinks.has(edge.target)) return;

      if (mainPath.has(edge.target)) {
        const srcIdx = mainPathArr.indexOf(sourceId);
        const tgtIdx = mainPathArr.indexOf(edge.target);
        if (srcIdx >= 0 && tgtIdx >= 0 && srcIdx > tgtIdx) return;
      }

      let offset = 0;
      if (count === 2) {
        offset = isNegativeLabel(edge.label) ? -config.hBranch : positiveOffset;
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

  for (const sinkId of rejectSinks) {
    const incoming = parents.get(sinkId) || [];
    const maxSrcLevel = Math.max(
      0,
      ...incoming.map((e) => levels.get(e.source) ?? 0)
    );

    positions.set(sinkId, {
      x: config.centerX - config.hBranch,
      y: levelToY(maxSrcLevel, config),
    });
  }

  for (const terminalId of errorTerminals) {
    const pos = positions.get(terminalId);
    if (pos) {
      positions.set(terminalId, {
        x: config.centerX + config.hBranch,
        y: pos.y,
      });
    }
  }

  for (const [nodeId] of nodes) {
    if (rejectSinks.has(nodeId) || errorTerminals.has(nodeId)) continue;

    const incoming = parents.get(nodeId) || [];
    if (incoming.length <= 1) continue;

    const xs = incoming.map((e) => positions.get(e.source)?.x ?? config.centerX);
    const avgX = xs.reduce((a, b) => a + b, 0) / xs.length;
    const pos = positions.get(nodeId);
    if (pos) positions.set(nodeId, { x: Math.round(avgX), y: pos.y });
  }

  const firstMerge = mainPathArr.find((id) => (parents.get(id)?.length ?? 0) > 1);
  const lastDecisionIdx = mainPathArr.findLastIndex((id) => nodes.get(id)?.shape === 'triangle');
  let pastMerge = false;

  for (const nodeId of mainPathArr) {
    if (firstMerge && nodeId === firstMerge) {
      pastMerge = true;
      continue;
    }
    if (!pastMerge) continue;

    const pos = positions.get(nodeId);
    if (!pos || !mainPath.has(nodeId)) continue;

    const isTailNode = lastDecisionIdx >= 0 && mainPathArr.indexOf(nodeId) > lastDecisionIdx;
    const x = isTailNode
      ? config.centerX - config.spineOffsetX
      : config.centerX - config.mainPathOffsetX;

    positions.set(nodeId, { x, y: pos.y });
  }

  for (const edge of edges) {
    if (!isNegativeLabel(edge.label)) continue;

    const sibling = (children.get(edge.source) || []).find((e) => isPositiveLabel(e.label));
    const siblingPos = sibling ? positions.get(sibling.target) : null;
    const target = positions.get(edge.target);
    if (!target || !siblingPos) continue;
    if (!mainPath.has(edge.source)) continue;
    if (mainPath.has(edge.target)) continue;
    if (rejectSinks.has(edge.target) || errorTerminals.has(edge.target)) continue;

    positions.set(edge.target, {
      x: Math.round(config.centerX + config.hBranch * 0.68),
      y: siblingPos.y,
    });
  }

  if (lastDecisionIdx >= 0) {
    const chain = mainPathArr.slice(lastDecisionIdx + 1);
    const head = positions.get(chain[0]);
    if (head && chain.length > 1) {
      chain.forEach((id, index) => {
        positions.set(id, { x: head.x, y: head.y + index * config.vGap });
      });
    }
  }

  for (const nodeId of mainPath) {
    const level = levels.get(nodeId);
    const pos = positions.get(nodeId);
    if (level !== undefined && pos) {
      positions.set(nodeId, { x: pos.x, y: levelToY(level, config) });
    }
  }

  resolveCollisions(positions, config);

  return positions;
}

function makeNode(id: string, def: MermaidNodeDef, position: { x: number; y: number }): Node {
  const isDecision = def.shape === 'triangle';
  const isEnd = def.shape === 'ellipse' || def.isEnd;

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

function makeEdge(source: string, target: string, label: string | undefined, index: number): Edge {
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

export function mermaidToFlow(source: string): { nodes: Node[]; edges: Edge[] } {
  const parsed = parseMermaidFlowchart(source);
  const positions = layoutMermaidGraph(parsed);

  const nodes = [...parsed.nodes.values()].map((def) =>
    makeNode(def.id, def, positions.get(def.id) || { x: 0, y: 0 })
  );

  const edges = parsed.edges.map((e, i) => makeEdge(e.source, e.target, e.label, i));

  return { nodes, edges };
}

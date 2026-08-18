import { parseMermaidFlowchart, layoutMermaidGraph } from '../src/components/ai-assistant/utils/mermaidFlowLayout.ts';

const NAPE = `flowchart TD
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

const parsed = parseMermaidFlowchart(NAPE);
const positions = layoutMermaidGraph(parsed);
console.log('NAPE positions:');
for (const [id, pos] of [...positions.entries()].sort((a, b) => a[1].y - b[1].y || a[1].x - b[1].x)) {
  console.log(`${id}: x=${pos.x}, y=${pos.y}`);
}

const arr = [...positions.entries()];
let overlaps = 0;
for (let i = 0; i < arr.length; i++) {
  for (let j = i + 1; j < arr.length; j++) {
    if (Math.abs(arr[i][1].x - arr[j][1].x) < 80 && Math.abs(arr[i][1].y - arr[j][1].y) < 120) {
      overlaps++;
      console.log('OVERLAP', arr[i][0], arr[j][0]);
    }
  }
}
console.log('Total overlaps:', overlaps);

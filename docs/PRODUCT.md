# Produto

## Visão

Revisar conceitos de algoritmos e estruturas de dados já estudados, entendendo **o que acontece por
baixo** das linguagens de alto nível. Não há escrita de código pelo usuário. Em vez de assistir a animações, a pessoa manipula a
memória, religa ponteiros e escolhe passos de algoritmos, e aprende com os próprios erros.

- **Público:** o próprio autor (estudo e diversão). Projeto não comercial.
- **Plataforma:** web responsiva (mobile-first), em iPhone, Android e desktop. PWA com service worker fica para depois.
- **Longo prazo:** trilha de cybersegurança (ex.: buffer overflow ligado ao módulo de memória).

## Decisões tomadas (e por quê)

| Decisão | Motivo | Quando revisitar |
|---|---|---|
| PWA em vez de app nativo | Um código para todas as plataformas; conteúdo visual roda bem com SVG; publica sem review de loja | Se precisar de distribuição pela App Store ou gestos muito pesados |
| Sem backend | Uso pessoal; menos custo, menos superfície de ataque, sem LGPD | Se quiser sincronizar entre dispositivos |
| Nada travado | Navegação livre favorece revisão; trava não protege nada num app pessoal | Não revisitar sem motivo forte |
| Fluxo Conceito → Brincar → Desafio → Resumo | Progressive disclosure: uma coisa por tela, concreto antes de abstrato | — |
| "Quando usar / cuidados" no fim | "Cuidado com NULL" faz mais sentido depois de causar um segfault | — |
| 1 a 3 slides de conceito, conforme o tópico | Teoria demais tira o foco da parte jogável | — |
| Pular o desafio é permitido | Uso pessoal; travar frustra quem só quer revisar | — |
| O sandbox zera ao trocar de passo | O desafio sempre começa do mesmo estado | Se o usuário sentir falta do estado do modo Brincar |

## Ordem pedagógica

Memória → estruturas → algoritmos. Sem a base de memória, algoritmos viram só animação bonita.

- **Fase 1, Fundamentos** (especificada abaixo): Bytes e tipos, Memória e ponteiros, Array, Linked list, Stack e queue, Busca binária
- **Fase 2, Ordenação e recursão:** bubble/selection/insertion sort, recursão (call stack visível), merge sort, quicksort, hash table
- **Fase 3, Árvores e grafos:** BST (com degeneração em lista), heap/fila de prioridade, BFS, DFS, Dijkstra
- **Extra, Cybersegurança:** buffer overflow, SQL injection montada em blocos etc. Tudo simulado.

## Modelo de progresso

Progresso é **registro**, nunca permissão. Se o storage for limpo (o Safari limpa PWAs não
instalados), o usuário perde só os checks, não o acesso.

```ts
// localStorage, chave "stackly:progress"
type ProgressV1 = { v: 1; concluidos: ModuleId[] };
```

Decidido (01/12): guardar **só a lista de módulos concluídos**. Sem datas, sem "continuar de onde
parou" e sem registro de acertos/erros. Um módulo entra na lista ao tocar em "Concluir módulo" no
Resumo e pode ser desmarcado ali. A trilha mostra um check nos módulos concluídos. Fases futuras aparecem como
"em breve" (ainda não existem), nunca com cadeado.

---

## Fase 1, especificação por módulo

Convenções:
- Endereços em hexadecimal com prefixo `0x`, dois dígitos (`0x0C`).
- `int` = 4 bytes, `char`/`bool` = 1, `double` = 8 (tamanhos típicos em C hoje; simplificação declarada).
- O sandbox volta ao estado inicial a cada troca de passo.

### 1. Bytes e tipos (6 passos)

| Passo | Conteúdo |
|---|---|
| Conceito 1 | "A memória é medida em bytes." Byte = menor unidade com endereço, 8 bits, valores de 0 a 255. Fileira de 8 bytes (0x00–0x07); o byte 0x03 guarda 42 = 00101010. Colinha de hexadecimal: 0x09=9, 0x0A=10, 0x0F=15, 0x10=16, com a ponte “1 dígito hex = 4 bits; 1 byte = 2 dígitos” |
| Conceito 2 | "Cada tipo ocupa um número fixo de bytes." Barras proporcionais para char (1), bool (1), int (4), double (8). O endereço de uma variável é o do seu primeiro byte |
| Conceito 3 | "Uma string é uma fileira de chars." `"oi"` = `o`(111) `i`(105) `\0`(0) → 2 letras, 3 bytes. Nota: JS/Python guardam o tamanho e usam UTF-8 (`"ã"` = 2 bytes) |
| Brincar | 16 bytes livres. Botões: char, int, double, string "oi". Cada alocação ocupa bytes consecutivos a partir do primeiro livre e recebe um nome sequencial (a, b, c…). Lista: "b: int em 0x01 · 4B". Sem espaço → erro "out of memory em miniatura". Botão "Liberar tudo". **Parte 2, bits e hex:** 8 bits clicáveis (pesos 128…1) divididos em dois nibbles, cada um com o seu dígito hex; binário, hex e decimal ao mesmo tempo. Botões −1, +1 e Zerar: 255 + 1 dá a volta para 0 (overflow) e 0 − 1 vira 255 (underflow), mostrados como erro |
| Desafio | Ocupar **exatamente 16 bytes** com **pelo menos 3 tipos diferentes** (ex.: double + int + "oi" + char = 16). Encher com menos de 3 tipos → mensagem de erro e sugestão de liberar. **Parte 2:** previsão "Quanto é 0x?? em binário?" com byte sorteado (dígitos diferentes, pelo menos uma letra A–F); as alternativas erradas são os nibbles trocados e um dígito errado por 1. Depois, montar o byte nos bits. Cada parte tem a sua previsão e meta; o desafio conta como resolvido com as duas |
| Resumo | Memória = bytes numerados; o tipo diz quantos bytes ler; string termina em `\0`. Cuidado: string maior que o espaço invade vizinhos (buffer overflow, ponte para a trilha de segurança). Hexadecimal: 1 dígito = 4 bits, agrupar de 4 em 4 a partir da direita, hex → decimal = esquerda × 16 + direita. Cuidado: byte sem sinal vai até 255 e dá a volta. Tabela 0–F (hex, binário, decimal). Nota sobre alinhamento (simplificado aqui) |

### 2. Memória e ponteiros (6 passos)

| Passo | Conteúdo |
|---|---|
| Conceito 1 | "A memória é uma fileira de caixinhas." 5 células com valores e endereços de 4 em 4 (int) |
| Conceito 2 | "Uma variável é um apelido para uma caixinha." `int idade = 25;` destacando 0x08. O processador só conhece o endereço; o nome é para você |
| Conceito 3 | "Um ponteiro guarda um endereço." `p` (0x08) → `idade` (25). Cards: `&` = "endereço de" (`p = &idade`); `*` = "o que mora lá" (`*p = 26` muda idade). Analogia: o endereço da casa anotado num papel |
| Brincar | 8 células int (0x00–0x1C) com valores `[12, 7, 0, 42, 3, 19, 0, 5]`. Tocar numa célula faz `p` apontar para ela. Ações: `*p += 1`, `*p *= 2`, `p = NULL`, recomeçar. Painel mostra `p = 0x..` e `*p = valor`. Desreferenciar NULL → erro de segfault |
| Desafio | Meta sorteada: fazer uma célula valer um alvo que exige 2–3 operações (`*p += 1`, `*p *= 2`) só pelo ponteiro. Passou do alvo → recomeçar |
| Resumo | Usar para compartilhar sem copiar e para ligar estruturas. Cuidados: NULL (mostra "Você viu isso acontecer" se o usuário causou o segfault), ponteiro solto, vazamento. Nota: referências em JS/Python/Java funcionam assim por baixo |

### 3. Array (5 passos)

| Passo | Conteúdo |
|---|---|
| Conceito 1 | "Um array é uma fila de caixinhas coladas." 5 ints com índice, endereço hex e byte decimal. Passo a passo para achar `[3]`: começa em 0x00 → 3 itens antes → 4 bytes cada → 3×4 = 12 → byte 12 = 0x0C. Regra: `endereço = início + índice × tamanho` → O(1) |
| Conceito 2 | "Abrir espaço no meio custa caro." Antes/depois de inserir 99 em `[1]`: 3 deslocamentos. Pior caso (início) O(n); no fim, O(1) |
| Brincar | Array `[4, 8, 15, 16, 23]`, capacidade 8. Tocar num índice lê (O(1)); ler fora do tamanho = comportamento indefinido. Inserir no início, no `[2]` ou no fim (valores 42, 49, 56…, +7). Mostra deslocamentos da última operação e o total; destaca os elementos que andaram. Cheio → explica array dinâmico |
| Desafio | Array ordenado sorteado + 3 valores. Cada valor entra na posição que mantém a ordem; escolher a **ordem** para gastar o mínimo de deslocamentos (ordem crescente) |
| Resumo | Usar para acesso por índice, percorrer em ordem (cache), inserir no fim. Evitar com muitas inserções no início/meio. Nota: JS `Array` e Python `list` são arrays dinâmicos |

### 4. Linked list (5 passos)

| Passo | Conteúdo |
|---|---|
| Conceito 1 | "Cada nó guarda o endereço do próximo." Mapa de memória: A(10) mora em 0x10 com next = 0x3A; B(20) em 0x3A com next = 0x24; C(30) em 0x24 com next = NULL. Cores ligam o endereço guardado ao nó seguinte. NULL = "lugar nenhum" (0 em C), marca o fim. Depois mostra a representação em setas; `head` = ponteiro para o primeiro nó; nós espalhados, diferente do array |
| Conceito 2 | "Inserir é barato. Achar é que custa." O(1) para religar com o nó em mãos; O(n) para chegar a uma posição (não existe `lista[2]`) |
| Brincar | **Percorrer:** A → B → C → NULL com cursor `atual`. Botões `atual = atual.next` e `atual = head`. Conta passos. Avançar a partir de NULL → erro (mesmo erro do módulo de ponteiros) |
| Desafio | Inserir X(15) entre A e B. Duas operações, em qualquer ordem: `X.next = A.next` e `A.next = X`. Ordem certa → A→X→B→C. `A.next = X` primeiro → B e C vão para "memória perdida" (leak). Depois disso, `X.next = A.next` → X aponta para si (ciclo) |
| Resumo | Usar com muitas inserções/remoções tendo o nó em mãos; base de outras estruturas. Evitar com acesso por posição; religar na ordem errada perde nós. Nota: arrays costumam ganhar na prática por causa do cache |

### 5. Stack e queue (4 passos)

| Passo | Conteúdo |
|---|---|
| Conceito | "Mesmos itens, regras diferentes de saída." Lado a lado: Stack (LIFO, pilha de pratos) e Queue (FIFO, fila do mercado). Ambas O(1) para colocar e tirar |
| Brincar | Alternar Stack/Queue (a troca limpa a estrutura). `push(n)`/`pop()` ou `enqueue(n)`/`dequeue()` com n sequencial a partir de 1. Capacidade 5 (overflow); tirar do vazio = underflow. Destaca quem sai na próxima. Mostra a ordem de saída |
| Desafio | Colocar 1, 2, 3 e retirar tudo com saída **1, 2, 3** (resposta: queue). Se sair 3, 2, 1 → sugere trocar de modo |
| Resumo | Stack: Ctrl+Z, voltar do navegador, call stack, DFS. Queue: impressão, tarefas em background, filas de mensagens, BFS. Cuidado com overflow/underflow |

### 6. Busca binária (5 passos)

| Passo | Conteúdo |
|---|---|
| Conceito 1 | "Procurar um por um é lento." Busca linear em 8 itens procurando 49 → 8 olhadas. O(n) |
| Conceito 2 | "Se está ordenado, corte pela metade." Barras 16→8→4→2→1: 4 cortes, **no máximo 5 olhadas**. 1 milhão: linear 1.000.000 vs binária ~20. O(log n). Exige dados ordenados |
| Brincar | Array ordenado `[2, 5, 8, 12, 16, 23, 37, 41, 49, 55, 63, 70, 77, 84, 91, 99]`, alvo inicial 37. Tocar num número compara com o alvo, descarta a metade e risca a parte eliminada (`lo`/`hi` visíveis). Botão "Mostrar o meio" (`floor((lo+hi)/2)`). "Novo alvo" sorteia |
| Desafio | Alvo sorteado; achar em **até 5 tentativas**, sem dica. Ao estourar → "Tentar de novo" com novo alvo |
| Resumo | Usar com dados ordenados e consultas frequentes (índices de banco, `git bisect`). Evitar com dados desordenados (ordenar para buscar uma vez sai caro) e com linked list (sem acesso ao meio em O(1)) |

> Atenção: o máximo de comparações da busca binária é ⌊log₂ n⌋ + 1. Para n = 16, são **5**, não 4.
> Garanta isso por teste.

## Recall ativo (decidido em 01/12)

- Todo Desafio abre com **uma pergunta de previsão**. O tabuleiro fica bloqueado até responder.
  A resposta não é salva.
- Memória e Array tinham desafios fáceis demais (1 e 3 toques). Agora sorteiam valores:
  - Memória: célula, valor inicial e alvo sorteados; o alvo exige 2–3 operações (+1, ×2).
  - Array: inserir 3 valores mantendo o array ordenado com o custo mínimo (a ordem importa).
- Modo **Só resumos**: na trilha, abre só a ficha de cada módulo.
- **Sem "Revisar hoje"** e sem revisão espaçada nesta fase.

## Fora do escopo agora (YAGNI)

Contas, sincronização, backend, ranking, notificações push, monetização, i18n, analytics de terceiros.

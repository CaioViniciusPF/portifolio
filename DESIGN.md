---
name: Portfólio Caio Vinicius
description: Atlas celeste: os mesmos pontos formam o nome, o céu e cada projeto
colors:
  papel-lunar: "#f2f3f5"
  tinta: "#16171c"
  tinta-suave: "#545559"
  azul-terra: "#3a45d6"
  papel-surface: "#e0e1e4"
  papel-borda: "#bdbec1"
  onda-clara-1: "#e1e3ea"
  onda-clara-2: "#e9e6f0"
  noite: "#0e0f14"
  luar: "#eff0f4"
  luar-suave: "#b0b1b5"
  azul-luar: "#98a3ff"
  noite-surface: "#202126"
  noite-borda: "#44454a"
  onda-escura-1: "#24262f"
  onda-escura-2: "#1c2338"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "clamp(3.5rem, 12vw, 8rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0.1em"
rounded:
  sm: "4px"
  md: "8px"
  full: "9999px"
spacing:
  gutter: "24px"
  block: "48px"
  section: "128px"
  section-lg: "160px"
---

# Design System: Portfólio Caio Vinicius

## 1. Conceito

**Atlas celeste.** O tema claro é a carta celeste impressa em papel cinza-lua. O tema escuro é o céu de verdade. Os pontos são os mesmos nos dois, e atravessam a página inteira: formam o nome, viram o céu de Fortaleza, desenham cada projeto e terminam num envelope.

A ideia única substitui a regra antiga de "um efeito de GSAP diferente por seção". Uma animação nova só entra se servir a essa ideia.

O que não muda: o texto é sempre HTML real, legível sem o canvas, e a página continua leve.

## 2. Cores

| Papel | Claro | Escuro |
|---|---|---|
| Fundo | #f2f3f5 | #0e0f14 |
| Texto | #16171c | #eff0f4 |
| Texto secundário | #545559 | #b0b1b5 |
| Destaque | #3a45d6 | #98a3ff |
| Superfície | #e0e1e4 | #202126 |
| Borda | #bdbec1 | #44454a |
| Degradê 1 | #e1e3ea | #24262f |
| Degradê 2 | #e9e6f0 | #1c2338 |

- Paleta **Lua**, escolhida pelo Caio em 26/12/2026: neutros quase sem cor e um azul só, da mesma família nos dois temas. O azul marca o que é ativo ou clicável; não usar uma segunda cor de destaque.
- O degradê do fundo usa `--color-wave-1` e `--color-wave-2`.
- Toda cor de componente entra por token (`var(--color-*)`). O motor WebGL lê os mesmos tokens e observa a classe do `<html>`.
- Alpha do Tailwind em token (`text-accent/70`) é ignorado e sai opaco. Usar `opacity-*` ou `color-mix`.
- O fundo tem uma onda de cor larga e lenta: cinza-azulado e lilás bem leves no claro, grafite e azul-noite no escuro. Ela nunca pode atrapalhar a leitura.

## 3. Tipografia

- **Bricolage Grotesque** (display): nome, títulos de seção, projeto e cargo. Peso 700, espaçamento apertado.
- **Instrument Sans** (texto): leitura, menu, botões e rótulos. Medida máxima perto de 60 caracteres.
- **JetBrains Mono** (código): só logo, currículo, seletor de idioma, tecnologias, períodos e hora do céu.
- Sem rótulo em caixa alta acima dos títulos e sem numeração decorativa.

## 4. Profundidade

Superfícies planas: a separação vem de espaço, cor e linha de 1px. Não há sombras. Não há divisor entre seções. Linha condutora e alternância de cor já foram testadas e descartadas.

## 5. Componentes

- **Preenchimento dos botões:** um eclipse em miniatura. Um círculo cresce de onde o mouse entrou e some por onde ele saiu, em meio segundo. Vale para botões, filtros, currículo, idioma e tema. Ao apertar, o botão cede 3%.
- **Botão principal:** fundo na cor do texto, letra na cor do fundo, preenche com o destaque. **Secundário:** borda de 1px, preenche com a cor do texto.
- **Enviar:** a frase dá lugar a um ponto em órbita e depois a um certo desenhado, sem o botão mudar de tamanho. No erro, balança uma vez.
- **Links de texto:** no hover, o sublinhado sai pela direita e é redesenhado pela esquerda.
- **Roda de projetos:** os nomes ficam numa órbita grande à esquerda, cada um com seu planeta; o ativo é o que está no horizonte, com o ponto de destaque. A página fica fixa e a rolagem gira a roda. Os pontos desmontam um projeto e montam o outro em pouco mais de 1 segundo. No celular e no tablet a ordem é forma, texto e roda deitada embaixo, como um horizonte: rolar ou deslizar para o lado passa os projetos da esquerda para a direita.
- **Configurações:** botão redondo no header que cresce e vira o painel; o ícone vira um X. Tema em seletor deslizante; movimento, cometa e abertura em interruptores (ligado é o sol, desligado a lua cobre o sol). Só entra opção que ajuda quem visita; cor, velocidade e quantidade de estrelas são decisão de design. No celular fica no canto do menu e cresce para cima.
- **Foto do Sobre:** inclina até 13 graus na direção do mouse, com um brilho que acompanha a ponta do cometa, e volta devagar. No toque, fica parada.
- **Interações novas:** suaves, com começo e fim visíveis. Nada muda de cor de uma vez. Referência de tempos: transitions.dev.
- **Menu:** transparente no topo e com fundo quando a página rola. Link ativo sublinhado. No celular, tela cheia com fundo sólido.
- **Troca de tema:** botão em forma de eclipse. Um círculo cresce a partir dele e revela o tema novo, com uma coroa de luz na borda.
- **Troca de idioma:** as letras embaralham no lugar e param no idioma novo. Nenhuma linha pula e nada além do texto se mexe.
- **Filtro de Habilidades:** botões por projeto que acendem as tecnologias usadas e apagam as outras.
- **Campos do formulário:** rótulo acima, borda de 1px, no foco o rótulo muda para o destaque e um halo acende em volta. O campo invisível `company` é proteção contra spam, não remover.
- **Cursor:** ponto de luz que deixa um rastro no caminho exato do mouse. O rastro afina, perde força e some em cerca de um terço de segundo. Sobre link ou botão o ponto vira um anel fino, para não cobrir o texto. Só com mouse; some nos campos de formulário e com movimento reduzido.

## 6. Movimento

- **Abertura:** é uma viagem em 3D. Começa em cor sólida; uns pontos vêm do fundo, outros entram por trás da câmera e passam grandes e desfocados. Todos seguem curvas desencontradas, sem parar, e freiam ao formar o nome. Dura 3,5 segundos em toda visita, independente do carregamento: uns 2 com os pontos surgindo e o resto formando o nome. Rolar, clicar ou teclar acelera.
- **Carregamento:** dura só o necessário. O anel de pontos aparece apenas se passar de 0,7 segundo.
- **Rolagem:** cada transformação precisa de percurso suficiente para não parecer travada.
- **Anéis:** só no planeta e na carta. A metade de trás some atrás do objeto e a da frente cobre o objeto.
- **Movimento reduzido:** página completa e parada, com os desenhos já formados.

## 7. Não fazer

- Grid de cards iguais, pills de tecnologia, número gigante com rótulo pequeno.
- Segundo canvas WebGL ou biblioteca 3D. Forma nova entra no motor que já existe.
- Tela real do WiseControl sem autorização do laboratório.
- `transition-transform` em elemento animado pelo GSAP.
- `backdrop-filter` com `clip-path` animado, ou menu de tela cheia translúcido.
- Texto visível escrito direto no componente.

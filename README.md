# Caio Vinicius: portfólio

Portfólio de uma página em que os mesmos pontos formam o nome, o céu de Fortaleza e cada projeto. Feito com Next.js, TypeScript, GSAP e WebGL.

**No ar:** [portfolio-caiovini.vercel.app](https://portfolio-caiovini.vercel.app)

## O que tem

| Parte | Como funciona |
|---|---|
| Abertura | Os pontos surgem aos poucos e se reúnem no nome |
| Sobre | O céu de Fortaleza calculado com um catálogo real de estrelas; dá para girar pelas horas do dia |
| Habilidades | Uma constelação por área, com filtro que mostra o que foi usado em cada projeto |
| Projetos | Uma roda de opções: ao rolar, clicar ou arrastar, os pontos desmontam um projeto e montam o outro |
| Tema | Claro é a carta impressa, escuro é o céu. A troca é um eclipse, com a View Transition API |
| Idioma | Português e inglês, trocados letra por letra sem recarregar a página |
| Configurações | Quem visita escolhe tema, movimento, cursor e se a abertura toca |
| Contato | Formulário com validação, limite de envios e e-mail pelo Resend |

Com "movimento reduzido" ligado no sistema, a página fica completa e parada.

## Stack

- Next.js 15 (App Router), React 19, TypeScript
- Tailwind CSS 3 com variáveis CSS para os temas
- GSAP 3 com `@gsap/react`, e Lenis para a rolagem
- WebGL escrito à mão, sem biblioteca 3D

## Rodar localmente

```bash
npm install
npm run dev
```

O formulário precisa de `RESEND_API_KEY` (veja `.env.example`).

## Estrutura

```
src/
  app/                 layout, página, estilos e a rota do formulário
  components/
    atlas/             motor de pontos, shaders, formas, céu e cursor
    sections/          uma seção da página por arquivo
    ui/                menu, tema, idioma, rolagem e texto traduzível
  lib/
    data.ts            todo o conteúdo em português
    data.en.ts         o mesmo conteúdo em inglês
```

## Crédito

Dados de estrelas e constelações: [d3-celestial](https://github.com/ofrohn/d3-celestial), de Olaf Frohn, licença BSD-3-Clause.

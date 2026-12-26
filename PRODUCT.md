# Product

## Register

brand

## Users
Recrutadores e desenvolvedores avaliando o Caio Vinicius (desenvolvedor full stack em formação, Fortaleza/CE). Visita curta, desktop ou mobile, muitas vezes vindo do GitHub/LinkedIn. O trabalho deles: decidir em poucos minutos se vale a pena chamar para conversar.

## Product Purpose
Portfólio de uma página baseado no currículo, onde os projetos são expostos. Precisa ser animado e diferente e, ainda assim, deixar claro com o que o Caio trabalha. Sucesso = o recrutador entender o perfil, lembrar do site e mandar mensagem pelo formulário (Resend). Conteúdo 100% em `src/lib/data.ts`/`data.en.ts` (pt-BR/en), nunca hardcoded.

## Brand Personality
Editorial, tecnicamente vivo, caloroso. Conceito "Atlas celeste": tema claro é a carta impressa em papel cinza-lua, tema escuro é o céu. O texto é honesto: nada de credencial inflada.

## Anti-references
- Template de portfólio dev genérico: grids de cards uniformes, pills de skills, hero-metric.
- Efeito pronto copiado de biblioteca como atração principal.
- Decoração que compete com a leitura. Já testadas e revertidas: linha condutora SVG entre seções (ScrollThread) e divisores de cor/gradiente.
- Efeitos pesados que degradam a performance ou não respeitam reduced-motion.

## Design Principles
- Uma ideia só atravessa a página: os mesmos pontos constroem o nome, o céu, cada projeto e o envelope do contato.
- A animação explica ou conduz; o texto é sempre HTML real e nunca depende do canvas.
- O conteúdo do que pode ser mostrado aparece nítido. O que não pode ser divulgado (WiseControl) é ilustração e diz isso.
- Performance disciplinada: um motor WebGL só, em chunk separado, sem Three.js.

## Accessibility & Inclusion
Reduced-motion completo (página íntegra e parada), sem overflow horizontal no mobile, contraste pelos tokens nos dois temas, form com labels e estados anunciados (`role="status"`/`alert`), cursor normal nos campos de formulário.

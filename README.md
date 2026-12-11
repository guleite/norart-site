# Norart · Molduras, vidros e decoração

Proposta de layout do site institucional da **Norart**, loja de molduras, vidros e espelhos sob medida na Asa Sul, em Brasília (desde 2002, sob a direção de Miriam e Marcos).

Site estático em HTML, CSS e JavaScript puros, sem frameworks e sem etapa de instalação.

## Páginas

A navegação acontece numa única página, com rotas pelo endereço (`#`):

| Rota | Conteúdo |
| --- | --- |
| `#inicio` | Banner, números, seleção de molduras, porta-retratos e bandejas, manifesto, provador, diferenciais, mito ou verdade, projetos |
| `#produtos` | Catálogo das 12 molduras (com filtro por estilo), aplicações, vidros para quadros, vidros e espelhos sob medida |
| `#produto-<id>` | Detalhe de uma moldura: fotos, simulação na parede e pedido pelo WhatsApp (ex.: `#produto-barroca`) |
| `#porta-retratos` | Catálogo de porta-retratos com filtros e ficha de cada peça |
| `#bandejas` | Catálogo de bandejas com filtros e ficha de cada peça |
| `#provador` | Provador de molduras, antes e depois, teste do olhar |
| `#projetos` | Galeria com filtros e trabalhos recentes do Instagram |
| `#sobre` | História, pilares, diferenciais, instalação e público |
| `#contato` | Ficha de orçamento em 4 etapas, telefones, horário e mapa |

## Destaques

- **Provador de molduras:** a obra (enviada pelo visitante ou de exemplo) recebe fotos reais das molduras aplicadas com `border-image`, com passe-partout, vidro e tamanho, em ambientes fotográficos na escala real. A combinação segue para orçamento pelo WhatsApp ou é levada para a ficha de orçamento.
- **Ficha de orçamento:** formulário em etapas com prévia da proporção, sugestões rápidas, anexos em estilo polaroide e resumo ao vivo. O pedido final abre o WhatsApp com a mensagem pronta.
- **Catálogo sem venda online:** o site não é uma loja virtual. Molduras, porta-retratos e bandejas aparecem como catálogo, sem carrinho e sem preços; cada peça tem um botão que abre o WhatsApp com o nome dela na mensagem.
- **Animações leves:** revelação ao rolar, contadores, cartões que viram e transições entre páginas. Quem usa "reduzir movimento" no sistema vê tudo sem animação.

## Estrutura

```
src/
  head.html     título, metatags, fontes e dados estruturados (SEO)
  estilo.css    todo o visual
  corpo.html    marcação de todas as páginas
  app.js        provador, rotas, formulários e animações
img/
  catalogo/     fotos do catálogo: molduras/, porta-retratos/ e bandejas/
                (<id>-1 fundo branco, -2 detalhe, -3 ambiente; o sufixo p é a miniatura)
  molduras/     texturas das 12 molduras usadas no provador (border-image)
  real/         fotos reais de trabalhos da Norart
  posts/        recortes de posts do Instagram
build.sh        junta src/ em index.html e artifact.html
index.html      página completa (gerada)
artifact.html   versão para a prévia publicada no Claude (gerada)
```

## Como editar e gerar

Edite os arquivos em `src/` e rode:

```bash
bash build.sh
```

Para visualizar, abra o `index.html` no navegador ou sirva a pasta com qualquer servidor estático, por exemplo:

```bash
npx serve .
```

## Publicação

O site está publicado no GitHub Pages em https://guleite.github.io/norart-site/, a partir da branch `main` (raiz). Cada push em `main` atualiza o site em cerca de um minuto.

## Observações

- Ambientes, obras de exemplo e as fotos do catálogo (molduras, porta-retratos e bandejas) foram gerados com IA para a apresentação. As fotos de trabalhos em `img/real/` e `img/posts/` são da própria Norart.
- Os dados das peças ficam no início do `src/app.js` (`MOLDURAS` e `CATALOGO`). Para incluir uma peça, acrescente uma linha e as fotos com o mesmo id.
- A largura de cada moldura no provador é estimada a partir das fotos. O site mostra só "perfil fino, médio ou largo" e fala em medida final aproximada.
- Os prazos de produção mostrados no provador são ilustrativos.
- O mapa da página de contato é ilustrativo. No site final, deve ser trocado pelo mapa do Google incorporado.

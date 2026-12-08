# Enllaces | Landing page

Landing page de página única do **Enllaces** (música para casamentos e eventos, Sergipe).
Site estático: HTML + CSS + JavaScript puro, sem build e sem dependências.

- Site: https://enllaces.com.br
- Contato: WhatsApp e formulário de orçamento (que também registra o pedido no Apps Script do app Enllaces)

## Estrutura

```
enllaces-landing/
├── index.html               Página única (marcação e SEO)
├── css/                     Um arquivo por seção; a numeração é a ordem de carregamento
│   ├── 00-tokens.css        Cores, fontes e medidas (variáveis CSS)
│   ├── 01-base.css          Reset, tipografia e layout base
│   ├── 02-buttons.css       Botões
│   ├── 03-header.css        Cabeçalho e menu mobile
│   ├── 04-hero.css          Seção inicial
│   ├── 05-sobre.css         Sobre nós
│   ├── 06-como-funciona.css Passos
│   ├── 07-cerimonias.css    Formações e repertório sugerido
│   ├── 08-galeria.css       Galeria de fotos
│   ├── 09-feedbacks.css     Cards de feedback (marquee)
│   ├── 10-orcamento.css     Formulário e contato
│   ├── 11-footer.css        Rodapé
│   ├── 12-utilities.css     Animação de entrada e botão flutuante
│   ├── 13-responsive.css    Ajustes para tablet e celular
│   ├── 14-cuidado.css       Nosso cuidado
│   └── 15-duvidas.css       Perguntas frequentes
├── js/                      Um arquivo por comportamento (carregados com defer)
│   ├── config.js            Configuração: WhatsApp, URL do Apps Script, saudação
│   ├── whatsapp-links.js    Liga os botões ao WhatsApp
│   ├── menu.js              Menu mobile
│   ├── scroll-reveal.js     Animação ao rolar a página
│   ├── floating-cta.js      Botão flutuante
│   ├── footer-year.js       Ano do rodapé
│   ├── contact-form.js      Envio do formulário
│   ├── galeria-carrossel.js Carrossel da galeria; carrega os grupos de fotos cadastrados no app
│   ├── feedbacks.js         Carrega os feedbacks cadastrados no app
│   └── marquee.js           Rolagem manual do carrossel de feedbacks
├── assets/
│   ├── img/                 Fotos, logo e fundo
│   │   └── feedbacks/       Fotos dos casais nos feedbacks
│   └── icons/               Favicons e ícones
├── favicon.ico
├── apple-touch-icon.png
├── site.webmanifest
├── robots.txt
├── sitemap.xml
└── vercel.json              Cache e cabeçalhos de segurança
```

## Configuração

Tudo o que muda no dia a dia fica em `js/config.js`:

| Campo              | O que é                                                                           |
| ------------------ | --------------------------------------------------------------------------------- |
| `whatsappNumber`   | 55 + DDD + número, somente dígitos. Ex.: `5579999999999`.                         |
| `appsScriptUrl`    | URL do Apps Script terminada em `/exec`. Vazio = o formulário só abre o WhatsApp. |
| `whatsappGreeting` | Primeira linha da mensagem enviada no WhatsApp.                                   |

## Como o formulário funciona

Ao clicar em **Solicitar orçamento**:

1. Os dados são enviados ao **Apps Script** (`appsScriptUrl`, ação `solicitacaoSite`), que grava a solicitação na aba "Solicitações do site" do app Enllaces.
2. O **WhatsApp** abre com a mensagem pronta (casal, formação, local, data, hora e observações).

Se o passo 1 falhar, o passo 2 continua funcionando. O campo `website` (classe `honeypot`) é um campo isca invisível contra robôs.

## Rodar localmente

Qualquer servidor estático serve. Por exemplo:

```bash
python3 -m http.server 8080
```

Depois abra http://localhost:8080.

## Publicar (Vercel)

1. Crie um projeto novo na Vercel apontando para este repositório ou pasta (separado do projeto do app).
2. Framework Preset: **Other**. Build Command e Output Directory: vazios (a raiz é a pasta do site).
3. Em *Domains*, adicione `enllaces.com.br`.

O `vercel.json` já define cache longo para `/assets` e cabeçalhos de segurança.

## Editar conteúdo

- **Textos:** direto no `index.html`, dentro de cada `<section>`.
- **Novo feedback:** copie um bloco `<figure class="feedback-card">` em `index.html` (e o seu duplicado com `aria-hidden="true"`, usado pelo marquee) e coloque a foto em `assets/img/feedbacks/`.
- **Cores e fontes:** variáveis em `css/00-tokens.css` (`--color-rose`, `--font-serif`, ...).
- **Velocidade do marquee:** `animation: marquee-scroll 110s` em `css/09-feedbacks.css` (menor = mais rápido).

## Imagens

- Fotos em JPG, até cerca de 1400 px de largura. Ao trocar, mantenha `width` e `height` no HTML para evitar saltos de layout.
- O fundo (`assets/img/bg.jpg`) repete na vertical e já é espelhado para não aparecer emenda.

## SEO (já configurado)

Título e descrição, `canonical`, Open Graph e Twitter Card, dados estruturados (JSON-LD `MusicGroup`), `robots.txt`, `sitemap.xml` e `lang="pt-BR"`.

Depois de publicar:

1. Cadastre o site no Google Search Console e envie `https://enllaces.com.br/sitemap.xml`.
2. Crie ou atualize o Perfil da Empresa no Google com o link do site.
3. Divulgue o link no Instagram e com parceiros (cerimonialistas, igrejas, espaços).

## Convenções

- Classes em inglês, descritivas e em kebab-case (`hero-grid`, `feedback-card`); estados com prefixo `is-` (`is-open`, `is-visible`).
- Ids de formulário e de scripts em inglês; as âncoras de navegação mantêm os nomes em português (`#sobre`, `#orcamento`), pois aparecem na URL.
- Um arquivo CSS por seção e um arquivo JS por comportamento, cada um com uma única responsabilidade.

## Fontes

Cormorant Garamond, Jost e Sacramento, carregadas do Google Fonts (precisa de internet).


## Feedbacks gerenciados pelo app

Com `appsScriptUrl` preenchida em `js/config.js`, a seção "Feedback dos noivos" busca os feedbacks ativos cadastrados no app (Configurações > Feedbacks dos noivos). Se a busca falhar, demorar mais de 8 segundos ou vier vazia, os feedbacks que já estão no `index.html` continuam aparecendo.

# BGA — Catálogo digital

Catálogo B2B navegável com carrinho de cotação. Cliente: **BGA Electric S.A.**
(Minga Guazú, Paraguai) — indústria metalúrgica: bandejas porta-cabos, escadas,
perfilados, caixas e gabinetes elétricos.

Next.js 14 (App Router) · Tailwind · React Context + localStorage · interface em
espanhol. Arquitetura multi-tenant: catálogo novo = copiar projeto + trocar
`client.config.js`.

> Estado deste documento: **2026-09-26** (seção 0 e as notas datadas). O resto
> foi escrito em 2026-08-25 e ficou como registro — onde envelheceu, há nota
> dizendo. Escrito como handoff — quem abre este projeto sem contexto anterior
> deve conseguir continuar só com o que está aqui.
>
> Pro deploy e a medição (GTM, GA4, Search Console, troca de app no Amplify), a
> fonte mais nova é `docs/ESTADO-2026-09-15-deploy.md`.

---

## 0. Estado em 2026-12-15

- O catálogo está **no ar em `bga.com.py`** (Amplify builda de `main`: merge =
  publicação). Isto supera a primeira frase da seção 0 de 26/09 abaixo, que
  descreve o domínio ainda na LP antiga.
- `bandejas-tipo-rejilla` **relançada em modo `catalog`** com o selo
  "Nueva línea" (home e /catalogo; clique medido em `click_linea_nueva`, com
  `origen: home|catalogo`). O selo é temporário; as meta descriptions dos
  produtos não citam "Nueva línea".
- Os cards mostram `getDisplayCode()` (`lib/product-helpers.js`), não o slug da
  URL; o índice de busca leva o mesmo valor em `code` (regra duplicada em
  `scripts/build-search-index.mjs`).

## 0b. Estado em 2026-09-26

**O que está no ar em `www.bga.com.py`:** ainda a landing antiga (repo
`bga-site`, app Amplify de Ohio), `last-modified: 25 Aug 2026`. **O catálogo
não está no domínio** — só na URL `.amplifyapp.com` do app `bga-catalogo`. A
troca de domínio é o passo 3.2 do `docs/ESTADO-2026-09-15-deploy.md`.

Consequência que engana: o formulário da LP antiga manda **só** `nombre`,
`empresa`, `sector`, `mensaje` e `key` — nem `ciudad`, nem atribuição. Então as
colunas de origem da primeira aba (Fuente…Referrer) ficam vazias pros leads de
hoje **porque o site publicado não manda**, não porque o script descarta.
Enchem quando o `bga-catalogo` assumir o domínio.

**Build:** `npm run build` passa (199 páginas estáticas, 26/09). A seção 4
dizia que nunca tinha rodado — superado.

**Branch `fix/cotizacion-volver-y-ruc` — mergeada em `main` e pushada em
26/09.** Está no app `bga-catalogo` do Amplify (URL `.amplifyapp.com`), **não
em `bga.com.py`** até a troca de domínio:

| Commit | O quê |
| --- | --- |
| `fb264b2` | "← Volver a…" da /cotacao não carrega mais `?editar=` (o próximo "Agregar" substituía uma linha do carrinho em silêncio) |
| `1de3a98` | RUC sai como `RUC:` na mensagem de WhatsApp da /cotacao, não como empresa |
| `1d736c4` | duplo clique em "Enviar" não grava o pedido duas vezes |
| `7310a79` | /cotacao abre o WhatsApp na própria aba se a nova for bloqueada |
| `087db64` | home: "Empresa / RUC" em linha própria na mensagem |
| `77e86a0` | home: placeholder "In." → "Ing." |
| `1e15de4` | Apps Script v7 (ver abaixo) |
| `2a4aa16` | busca: "200 mm", "200x50", plural/gênero, terminações (ver seção 8) |
| `cc5d4e6` | home abre o WhatsApp na própria aba se a nova for bloqueada |
| `9b660b9` | sitemap sem `<lastmod>` |
| `3128641` | GA4 não registra "Seleccioná un rubro" como rubro |

**Apps Script v7 — implantado pela Yuki em 26/09** (nova versão da mesma
implantação, URL inalterada). Três colunas novas no fim: `Contenido`,
`Término`, `Referrer` — L–N na primeira aba, V–X em `Cotizaciones`. Cabeçalhos
adicionados à mão; o `garantirCabecalho_` da v7 só preenche célula vazia.
✅ **Testada em 26/09:** um lead do carrinho e um do formulário da home, vindos
do dev local com `?utm_source=teste-faro&…&utm_content=contenido-v7&utm_term=termino-v7`,
gravaram com V–X / L–N preenchidos (`contenido-v7 · termino-v7 · localhost`).
⬜ Apagar as duas linhas `TESTE FARO v7 (apagar)` — uma em cada aba — se ainda
estiverem lá, junto da `TESTE FARO` de 24/08 na primeira aba.

---

## 1. As regras que não se negociam

Vêm da spec `faro-catalogo-cotizacion` e do posicionamento da Faro. Se um pedido
contradisser qualquer uma, aponte o conflito antes de implementar.

1. **Persist-first.** O pedido de cotação grava na planilha **antes** de abrir o
   WhatsApp. O `wa.me` abre o WhatsApp do visitante — se ele não apertar enviar,
   o pedido não existe em lugar nenhum. Gravar primeiro é o que transforma o
   artefato em prova.
2. **Todo nível tem caminho até a cotação.** Os cards da grade e da página de
   família levam à ficha; o "Agregar a cotización" mora onde a configuração
   existe (a ficha) — decidido em `e4e158d`, porque adicionar da grade seria
   cotar sem escolher acabamento/medida. Produto sem caminho até o botão é o
   erro nº 1 da régua de teardown da própria Faro.
3. **Se roda 24/7, não entra.** Sem WordPress, CMS, painel de administração,
   banco de dados, n8n, WhatsApp Cloud API, bot, checkout. A Faro vende trabalho
   pontual; a stack não pode mentir sobre isso. Pedido desse tipo = "Fase 2",
   nomeada, nunca item de menu.
4. **Nada na conta da Faro.** Domínio, hospedagem, conta Google do Sheets e do
   GA4, e os arquivos-fonte são do cliente. Sempre.
5. **Não é carrinho de compra.** É carrinho de cotação: monta a lista e entrega
   pro vendedor. Não processa pagamento e não deve parecer que processa.
6. **O formulário nunca pune quem não sabe.** Quem cota costuma ser comprador ou
   administrativo de obra, não quem especificou. Campo de spec é sempre opcional.

---

## 2. Decisão de lançamento

**Só a família Bandejas entra no ar. As outras cinco continuam em PDF.**

É coerente: Bandejas é a única família com `richDescription`, intent cards,
tabela de material e 4 FAQ com Schema JSON-LD. As outras usam fallback.

> **Medido em 26/09:** as cinco famílias estão com `displayMode: "catalog"` e
> geram páginas; a sexta, `bandejas-tipo-rejilla`, estava em `"contact"` (badge
> Próximamente) — **superado em 15/12:** foi relançada em `"catalog"` com o
> selo "Nueva línea" (ver seção 0). Se a decisão acima mudou, o registro não está aqui — conferir
> com a Yuki antes de tratar a frase acima como vigente.

---

## 3. Estado real dos dados (medido em 2026-08-24)

`lib/catalog.json` — 72 produtos em 6 famílias:

| Família | Produtos | SEO completo |
| --- | --- | --- |
| bandejas | 26 | ✅ rich + 4 FAQ + 4 intent cards |
| perfilados | 30 | ❌ fallback |
| escaleras | 14 | ❌ fallback |
| tableros (Cajas) | 1 | ❌ fallback |
| gabinetes | 1 | ❌ fallback |
| aramados | 0 | ❌ vazia |

Dentro de Bandejas (os 26 que vão subir):

- **13 têm algum dado de spec** (eixos, variantes)
- **13 estão completamente vazios** — só nome e página do PDF:
  `CT3012 · CT3111 · CT3112 · CT3062 · CT3063 · CT3064 · CT3065 · CT3066 ·
  CT3067 · CT3069 · CT3070 · CT3071 · KIT3062`
- **0 têm `shortDescription` ou `subtitle`**
- **Todos os 72 produtos estão com `image: null`** — ver seção 5

> **Atualização (08/09/2026):** a tabela acima é a medição de 24/08, mantida
> como registro histórico. A família bandejas cresceu desde então com
> acessórios, subfamílias e specs; ver `docs/BRIEF-tapas-2026-09-08.md` pro
> estado atual. Mudança mais recente: a **tapa virou produto próprio**, não
> mais uma variante (`role: "tapa"`) dentro da peça — cada peça tinha uma
> variante de tapa e uma chave `images.tapa`; as duas saíram, e a tapa passou
> a ter ficha, card e SKU próprios. Isso levou a contagem de bandejas de
> **36 para 51 produtos** (15 tapas novas: a da bandeja e mais 14 de
> acessórios de curva/derivação). Faltam 7 tapas — sem dado na planilha
> ainda — listadas no brief.
>
> **Medição de 26/09** (`lib/catalog.json`, 191 entradas = 172 `producto` +
> 19 `subfamilia`):
>
> | Família | Modo | Produtos | Subfamílias | Produtos com imagem |
> | --- | --- | --- | --- | --- |
> | bandejas | catalog | 51 | 5 | 45 |
> | perfilados | catalog | 35 | 4 | 35 |
> | escaleras | catalog | 29 | 5 | 29 |
> | tableros (Cajas) | catalog | 35 | 2 | 35 |
> | gabinetes | catalog | 16 | 3 | 16 |
> | bandejas-tipo-rejilla | contact *(15/12: agora catalog)* | 6 | 0 | 6 |
>
> Os 6 sem imagem são tapas sem render: `tapa-curva-horizontal-recta-90 ·
> tapa-curva-vertical-externa-45 · tapa-curva-vertical-interna-45 ·
> tapa-curva-horizontal-45 · tapa-te-horizontal-recto ·
> tapa-te-vertical-ascendente` (a /cotacao mostra "sin imagen" — nunca cai na
> foto da peça, de propósito).

---

## 4. O que foi feito em 2026-08-24 (e o que falta validar)

Antes desta data o catálogo **não gravava lead nenhum e não media nada**. O
`handleSend` abria o `wa.me` e acabava; não havia `gtag` no projeto.

### Arquivos novos

| Arquivo | O quê |
| --- | --- |
| `lib/leads.js` | `registrarCotizacion()` — POST pro Apps Script |
| `lib/analytics.js` | `track()` — wrapper no-op-safe do gtag |
| `components/Analytics.jsx` | injeta o GA4 (nada se `gaMeasurementId` for null) |
| `components/TrackView.jsx` | dispara evento de view a partir de página server-side |
| `docs/bga-leads-apps-script.gs` | Apps Script v2, com `doPost` |
| `docs/RUNBOOK-planilha-na-conta-do-cliente.md` | migração da planilha (ver seção 6) |

### Arquivos modificados

`app/cotacao/page.jsx` · `app/layout.jsx` · `app/catalogo/[categoria]/page.jsx` ·
`app/catalogo/[categoria]/[produto]/ProductSheet.jsx` ·
`components/AddToCartButton.jsx` · `client.config.js`

### Detalhe que parece bug e não é

Em `handleSend`, `registrarCotizacion()` é chamado **sem `await`**. Proposital:
esperar quebraria o vínculo com o clique do usuário e o navegador bloquearia o
`window.open` como popup. O que garante o envio é `keepalive: true`. **Não
"conserte" isso adicionando await.**

> **Atualização (13/09):** o gtag saiu. `components/Analytics.jsx` agora
> carrega o **GTM** (`GTM-M9CWZQV8`), e o GA4 é configurado dentro do
> container. Só carrega em `bga.com.py`/`www.bga.com.py` (ou com `gtm_debug`
> na URL) — no `.amplifyapp.com` e no dev, não carregar é o esperado.
> `lib/analytics.js` empurra pro `dataLayer`. Detalhe em `docs/MEDICION-ga4-gtm.md`.

### Eventos GA4 instrumentados

`ver_familia` · `ver_producto` · `agregar_cotizacion` (com `origen: grilla|ficha`) ·
`cotizacion_enviada` · `click_whatsapp` · `buscar_catalogo` ·
`iniciar_cotizacion` · `click_linea_nueva` *(os três últimos desde 13/09)*

### ~~Não verificado~~ — verificado em 26/09

~~O `npm run build` não foi rodado.~~ Roda e passa: 199 páginas estáticas.
Continua valendo rodar antes de qualquer deploy.

---

## 5. Pendências, na ordem

### 5.1 Planilha e Apps Script na conta da BGA ✅ CONCLUÍDO EM 2026-08-24

Antes disso, os leads do cliente caíam no Drive pessoal da Yuki — nos dois
frontends. Violava a regra 4 e era o estado real, não hipótese: verificado no
HTML servido por `www.bga.com.py`.

**O que foi feito:**

1. Planilha + Apps Script v2 criados na conta da BGA, implantados como app da
   web com "Executar como: Eu (BGA)" e "Quem pode acessar: Qualquer pessoa"
2. `LEAD_FORM_SECRET` configurado com **o mesmo valor de antes** — por isso só a
   URL mudou nos dois arquivos, e o `SHEET_SECRET`/`leadWebhookSecret` ficou
   intacto
3. `client.config.js` deste projeto → URL nova
4. `~/Desktop/Projects/bga-site/index.html` linha 981 → URL nova, commitado e
   publicado pelo Amplify

**Valores atuais:**

| | |
| --- | --- |
| Apps Script | `…/macros/s/AKfycbxy68QuMRE9JbJ--B9QucS2VScqwu8Ex4mCFyxd5dBUvURDkgpRV9FXXGrXaQ1tB5CDng/exec` |
| Segredo | `c1e7ac2ebfb800939f8224d87f275ec9727b33fb3551f85b` (inalterado) |
| GA4 | `G-3PF2RG7WNG` — propriedade já era da conta da BGA |

**Verificações feitas:**

- A implantação nova responde `forbidden` sem chave, `bad_request` com a chave e
  sem campos, e `ok` com um lead completo — ou seja, está pública, o segredo bate
  e grava de verdade *(ficou uma linha `TESTE FARO` na primeira aba; apagar)*
- `www.bga.com.py` serve o HTML novo desde `25 Aug 2026 01:07 GMT`: contém
  `AKfycbxy…`, não contém mais `AKfycbz22…`
- O carrinho do catálogo gravou na aba `Cotizaciones` em ambiente local

⚠️ **Ainda falta:** mandar um lead real pelo formulário do site publicado e
confirmar a linha na planilha da BGA. E **não apagar a planilha nem o script
antigos** até ver lead real chegando no lugar novo por alguns dias — o `no-cors`
esconde falha de gravação, e o único sintoma seria silêncio.

### Onde a landing page mora (resolvido)

`~/Desktop/Projects/bga-site`, versionada em `github.com/yukiregina/bga-site.git`,
branch `main`. **O Amplify do cliente puxa do git** — commit é deploy. Produção
responde `server: AmazonS3` via CloudFront, consistente com Amplify. A Vercel não
serve nada (o deploy não funcionou com o domínio `.com.py`).

Duas cópias antigas da LP existem no disco e **não** são a fonte editável:

| Arquivo | Situação |
| --- | --- |
| `bga-catalogo/reference-lp:/index.html` | cópia byte-idêntica ao que estava publicado até 24/08 — serve como referência do `<head>`, não se edita |
| `…/Faro comercial/…/lp-site-antiga-vercel/` | versão divergente e mais antiga. Descartável, exceto como histórico. O `DEPLOY.md` dela está desatualizado (fala de Vercel e zip) |

Se o catálogo unificado substituir a LP (ver 5.1c), o `bga-site` se aposenta e a
edição passa a ser só no `client.config.js` deste projeto.

### 5.1b Publicar o catálogo no Amplify ✅ RESOLVIDO

> **Estado em 26/09:** feito. `next.config.js` (não `.mjs`) tem
> `output: 'export'` e `trailingSlash: true`, as rotas dinâmicas têm
> `generateStaticParams`, e o build sai em `out/` como arquivos estáticos.
> `amplify.yml` aponta pra `out/` de propósito — sem ele o Amplify
> autodetecta SSR ("Web Compute"). O texto abaixo é o diagnóstico de 24/08,
> mantido como registro.

Decisão da Yuki (24/08): o catálogo vai pro Amplify, junto com a LP. Correto
pela regra 4 — é a nuvem que o cliente já usa. Mas **hoje este projeto não
exporta estático**, e sem isso o deploy vira hospedagem SSR: um servidor
rodando 24/7 na conta AWS da BGA, com custo por requisição e versão de Node pra
manter. Isso contraria a regra 3 e a receita-mestre da Faro ("Next.js exportado
estático · não tem o que atualizar · sem servidor").

Três bloqueios concretos, todos no código:

| Onde | O quê | Por que impede |
| --- | --- | --- |
| `next.config.mjs` | vazio, sem `output: 'export'` | o build gera app de servidor |
| `app/catalogo/[categoria]/page.jsx:6` e `[produto]/page.jsx:1` | `export const dynamic = 'force-dynamic'` | força render por requisição |
| `app/catalogo/page.jsx:8-10` e `[categoria]/page.jsx:20-22` | `searchParams` (`?q=`, `?page=`) | `searchParams` não existe em página exportada |

Também não há `generateStaticParams` em nenhuma rota dinâmica — obrigatório pra
exportar `[categoria]` e `[categoria]/[produto]`.

**O conserto é pequeno e vale a pena:**

1. Tirar os dois `force-dynamic`
2. Adicionar `generateStaticParams` nas duas rotas dinâmicas — os dados são
   locais (`lib/catalog.json`), então é enumerar 6 famílias e 72 produtos
3. Trocar `searchParams` por estado no cliente: a busca já tem componente
   client (`ProductFinder.jsx`); a paginação (18/página) pode simplesmente sair
   do v1 — Bandejas tem 26 SKUs e é a única família que sobe
4. `output: 'export'` no `next.config.mjs`

Resultado: arquivos estáticos, mesmo modelo da LP que já roda em S3 +
CloudFront. Zero servidor, zero mensalidade, nada com babá.

### 5.1c Onde o catálogo vai morar — JÁ DECIDIDO: subpasta, não subdomínio

Decisão registrada em **2026-06-22**, em
`~/claude cowork/Faro comercial/clientes/BGA/04-catalogo/NOTA_Arquitetura_LP_Catalogo.md`
— seção "Por que unificar (e não subdomínio)":

- **SEO:** catálogo em subpasta (`/catalogo`) no domínio principal concentra a
  autoridade. Subdomínio fragmenta.
- **PDF → HTML é o ganho maior:** PDF quase não ranqueia nem é citado por IA.
  Cada produto vira página indexável (long-tail local, ex.: "bandeja
  portacables galvanizada Paraguay").
- **Deploy simplifica:** um repo, um app no Amplify, um domínio.

O plano da nota: o `bga-catalogo` vira o **site inteiro**. A LP vira a home
(`app/page.jsx` → `components/LandingPage.jsx`, feito em 05/07/2026), o catálogo
fica em `/catalogo`, e os botões de "baixar catálogo" viram links internos.
O deploy do `bga-site` se aposenta.

**Consequência prática: sem `basePath` e sem `assetPrefix`.** O app serve a raiz
do domínio.

**Como fazer em etapas sem subdomínio:** o Amplify dá uma URL própria a cada app
(`*.amplifyapp.com`). Publicar lá, conferir tudo — home, catálogo, carrinho,
gravação na planilha, eventos GA4 — e só então apontar `bga.com.py` para o app
novo. Assim o lançamento é escalonado sem criar um subdomínio que depois teria
que ser desfeito com redirect.

> A nota fala em "SSR/SSG em cada página" como requisito de SEO. **SSG (export
> estático) atende inteiramente** — as páginas saem em HTML completo, crawláveis.
> A pendência da nota "confirmar compatibilidade do Next com o SSR do Amplify"
> deixa de existir com export estático.

### 5.2 Testar a gravação de ponta a ponta 🟡 quase lá

> **26/09:** o "lead real pelo site publicado" abaixo testa só a LP antiga,
> que não manda atribuição (ver seção 0). A v7, vinda do código deste repo,
> foi testada nas duas abas em 26/09. O que ainda vale conferir: o primeiro
> lead real depois que o `bga-catalogo` assumir o domínio.

Com `mode: 'no-cors'` o navegador **não vê erro nenhum**. Tudo parece funcionar
mesmo quando nada grava. O único teste válido é olhar a planilha.

- ✅ Carrinho do catálogo → aba `Cotizaciones`, em ambiente local
- ✅ Implantação nova respondendo e gravando (testada direto pela URL)
- ⬜ **Lead real pelo formulário do site publicado** → primeira aba da planilha
  da BGA. É o único que ainda falta, e é o que fecha a migração

Se algo não aparecer, checar nesta ordem: implantação está em "Quem pode
acessar: Qualquer pessoa"? foi criada **nova versão** depois da última edição do
código (editar o `Code.gs` não publica — ver runbook, Parte 5)? o
`LEAD_FORM_SECRET` bate com o `leadWebhookSecret`? E o log de **Execuções**, na
barra lateral do editor do Apps Script, diz se o pedido chegou: sem linha ali, o
problema é URL ou permissão, não código.

### 5.3 Imagens dos produtos 🟡 quase feito

> **26/09:** 166 de 172 produtos têm `images.primary` (em
> `public/images/productos/`). Faltam só 6 tapas de Bandejas — lista na
> seção 3. O texto abaixo é de 24/08.

Todos os 72 produtos estavam com `image: null`.

**As imagens já existem.** No Drive da BGA:
`Compartilhados comigo › BGA - YUKISAN › 36. Catálogo`
(`https://drive.google.com/drive/u/0/folders/1SoTNVzWVuwHUZHmELEqGNSaciiywCano`)

17 subpastas: `BGA_productos_pt1`…`pt13`, `BGA_productos_revision1`,
`BGA_Encina`, `Bandejas_frontal`, `2024 con laser`.

Não são fotos: são **renders técnicos 3D com cotas, fundo branco, um produto por
arquivo**. Para bandeja e perfilado isso é melhor que foto. **Não extrair
desenho do PDF — já está pronto e é o arquivo original do cliente.**

O que falta é o **mapeamento SKU → arquivo**. Os arquivos se chamam
`BGA_productos_pt1_page-0001.jpg` — nomeados por página, não por SKU. O
`catalog.json` tem um campo `page` por produto, mas **não está confirmado** que
as duas numerações batem (uma é página do PDF inteiro, a outra é página dentro
de cada parte). Precisa olhar.

Arquivos soltos na raiz da pasta do Drive são duplicata ("Mano Francesa" em cinco
formatos, imagens de WhatsApp). O conteúdo bom está nas subpastas.

Começar por Bandejas: 26 SKUs, não 72.

### 5.4 As 13 fichas de Bandejas sem spec 🟡

Lista na seção 3. Fonte provável: o PDF em
`public/docs/catalogo-bga-bandejas-portacables-paraguay-2025-2026.pdf`.

### 5.5 Pedido pro Akira 🟢

Só depois de 5.3 e 5.4. O princípio das duas vezes que isso apareceu:
**inverter o pedido.** Nunca "preencha a planilha" / "mande as fotos" — sempre
"confere o que eu já preenchi e me manda só o que é novo". Planilha vazia com
campo obrigatório é lição de casa; rascunho preenchido é revisão.

O catálogo está parado desde julho esperando a planilha de SKUs. A causa
provável não é desinteresse: é que o pedido chegou como um template de 6 abas
× 100 linhas em branco.

### 5.6 Planilha de catálogo — fonte viva no Drive da BGA (decidido em 01/09/2026)

**Onde estava até 01/09:** local, em
`Desktop/BGA-catalogo/4. Catálogo Sitioweb/BGA_Catalog_Template_vF_bandejas RevAkira.xlsx`
— nem no Drive. Os dados eram lidos dali e transcritos à mão pro `lib/catalog.json`;
não existe (ainda) script de importação.

**Migrado em 01/09 para o Drive da própria BGA** — mesma conta do GA4 e da
planilha de Cotizaciones, não a conta pessoal da Yuki. Segue a regra 4
(arquivos-fonte são do cliente).

- Folder: **"Catalogo digital web"**,
  `https://drive.google.com/drive/u/0/folders/141h7Hlq-kE1gl9OpmxGh46bsZ21R38Jn`
  — dono `mkt@bga.com.py`
- ✅ **Corrigido em 08/09/2026:** a planilha oficial é o Google Sheets **nativo**
  id `1h2L1QS4rBOglMtwdk472kh9kN6wdpvU1I5K0yFm6_XI`, nessa mesma pasta. **Não** é
  o `.xlsx` `13FPVH7dGC5LUdLw2-4-bWoUVhvhUvfZe` (conta `marcos@`) — esse é de uma
  geração anterior do template e ficou sem as colunas de recomendados na aba de
  perfilados. Detalhe do que a aba de bandejas cobre e não cobre:
  `docs/BRIEF-tapas-2026-09-08.md`.
- ⬜ **Não apagar o `.xlsx` local (nem os backups) ainda.** Mesmo princípio da
  seção 5.1 com a planilha de leads: só depois de confirmar uso real do Sheets
  nativo por alguns dias.

**Conflito encontrado e resolvido:** a aba `00_INSTRUCCIONES` desse template
promete "o produto desaparece do catálogo em até 10 minutos" e descreve
"o sitio lee los datos en tiempo real (cache de hasta 10 min)" — plano de
**antes** da mudança de direção pós-TripleR, quando o catálogo ainda ia ser
servido dinamicamente. Contradiz a decisão de export estático travada em 5.1b/c
(zero servidor 24/7). Confirmado com a Yuki em 01/09: o texto ficou desatualizado,
não foi decisão nova.

**Meio-termo decidido:** nada de servidor 24/7 novo — reaproveitar o que já
existe (Amplify já builda a cada `git push`; Apps Script já roda na conta da
BGA pros leads). O gatilho passa a ser a planilha, não mais só commit manual:

```
Planilha (Google Sheets)
  → Apps Script (onEdit ou de tempo — mesmo mecanismo dos leads)
  → webhook de build do Amplify
  → build (com um passo novo de prebuild que lê a planilha e regera catalog.json)
  → publica
```

Não é tempo real — é build disparado por evento, igual ao que já acontece hoje
com `git push`. Um build+deploy do Amplify fecha em poucos minutos, então dá
pra chegar perto da promessa original sem violar a regra 3.

**A construir, depois do lançamento de Bandejas** (mesmo pacote da seção 5.5,
agora com desenho definido):
1. Passo de `prebuild` que lê a Planilha (não mais o `.xlsx` local) e regera
   `lib/catalog.json`
2. Gatilho no Apps Script apontando pro webhook de build do Amplify
3. Reescrever `00_INSTRUCCIONES`: trocar "tempo real" por algo como "minutos,
   via publicação automática quando alguém edita a planilha" — mais preciso e
   ainda uma boa promessa pro Akira/Aida

---

## 6. Fase 2 — nomear, nunca construir

Fora do v1, citar como "Fase 2 com mensalidade" se o cliente pedir: login de
cliente, integração com ERP, nutrição automática, wizard "¿no sabe qué
necesita?", bot qualificador, multi-idioma (cada idioma é um projeto).

Resposta padrão pra qualquer um: **"ainda não fazemos isso."**

---

## 7. Briefs prontos para executar

Duas tarefas já escritas em `docs/`, **para rodar separadas** — se algo quebrar,
precisa dar pra saber qual mudança causou:

| Brief | O quê |
| --- | --- |
| `docs/BRIEF-export-estatico.md` | destravar o `output: 'export'` (ver 5.1b) |
| `docs/BRIEF-home-e-navegacao.md` | header unificado + paridade de SEO da home nova |

Uma correção pendente no segundo brief: ele manda deixar o `CartBadge` sempre
visível na home, junto do botão "Solicitar cotización". São **dois CTAs
concorrendo** — dois botões que dizem a mesma coisa e vão pra lugares
diferentes. A regra melhor: **o carrinho é estado, não CTA** — vazio não
renderiza; com item, aparece e passa na frente, porque aí é intenção quente e
não competição. Confirmar com a Yuki antes de mandar o Code executar.

---

## 8. Armadilhas conhecidas (aprendidas em 26/09)

Coisas que parecem erradas, ou parecem inofensivas, e não são:

- **A chave `empresa` do payload carrega o RUC.** Na /cotacao o campo se chama
  `ruc` no estado, mas vai pro Apps Script como `empresa` (coluna
  "RUC / Empresa"). Renomear a chave exige nova versão do script na conta da
  BGA — senão o RUC para de gravar, e o `no-cors` esconde.
- **Não pôr `'noopener'` no `window.open` dos dois formulários.** Com ele o
  retorno é `null` sempre, e o fallback "bloqueou → abre na própria aba" para
  de funcionar. O `win.opener = null` depois do open faz o mesmo papel.
- **Duplo envio na /cotacao é filtrado pelo conteúdo**, não por tempo
  (`lastSentRef`): mesmo payload não grava de novo, mas o WhatsApp abre igual.
  O formulário da home **não** tem esse filtro.
- **Colunas do Apps Script só no fim.** O script escreve por posição, não por
  nome de cabeçalho. `Estado` é a 12ª de `Cotizaciones` e tem validação.
- **`npm run build` com o `next dev` rodando quebra o dev** — os dois escrevem
  em `.next/`. Sintoma: 404 em `/_next/static/…` ou 500 com
  `JSON.parse`/`ENOENT … .pack.gz`. Parar o dev, buildar, subir de novo.
- **Busca: `normalize()` existe em duas cópias** — `lib/search.js` (bundle) e
  `scripts/build-search-index.mjs` (Node puro, gera `lib/search-index.json` no
  prebuild). Mudou uma, muda a outra. O índice resolve os ids de
  `finishes` pro rótulo + material via `globalSpecs`; a query tira
  -a/-o/-as/-os/-es/-s (radical ≥ 4 letras); número casa só como número
  inteiro ("200" não acha "2000"). Pra medir mudança na busca, rodar as
  mesmas queries antes e depois — "tapas", "galvanizada", "bandeja 200 mm",
  "200x50", "ct-3012" são bons casos.
- **Sitemap sem `<lastmod>` de propósito** (`scripts/build-sitemap.mjs`). Data
  do build em toda URL faz o Google ignorar o campo. Volta só se o catálogo
  tiver data real por produto.
- **`referrer` na planilha é só o hostname** (`lib/attribution.js`), e só da
  visita que originou a atribuição (último toque pago; senão a primeira
  visita, TTL 90 dias).

---

## 9. Referências

- Skill `faro-catalogo-cotizacion` — a spec completa do artefato (modelo de
  dados, carrinho, formulário, persist-first, medição, Fase 2)
- Skill `faro-posicionamento` — o porquê: o que a Faro vende e pra quem
- `~/claude cowork/Faro comercial/CLAUDE OUTPUTS/faro-estrategia-producao-sites.md`
  — stack, hospedagem, propriedade, garantia
- `~/claude cowork/Faro comercial/clientes/BGA/04-catalogo/CONTEXTO-BGA-catalogo.md`
  — histórico do projeto até 28/05
- Figma DS: https://www.figma.com/design/zBYIfeFd62zRkXhhHhe0uU/DS-BGA

**Contatos BGA:** Marcos Akira Hattori (decisor) · Aida (vendedora que recebe os
leads) · WhatsApp +595 974 733 100 · ventas@bga.com.py

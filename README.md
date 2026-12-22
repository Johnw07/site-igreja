# Ministério Boas Novas — Site da Igreja

Site oficial do **Ministério Boas Novas** (Comunidade de Bairro): uma igreja
pequena, próxima e acolhedora, onde cada pessoa é chamada pelo nome.

> “Porque, onde estiverem dois ou três reunidos em meu nome, aí estou eu no
> meio deles.” — **Mateus 18:20**

## ✨ O que o site tem

- **Início** — boas-vindas, versículo e atalhos para cultos e oração
- **Horários dos Cultos** — com destaque automático do **próximo culto**
  calculado pela data e hora de quem visita
- **Sobre Nós** — comunhão de perto, Palavra e oração, para toda a família
- **Pedidos de Oração** — formulário com nome opcional (pode ser anônimo),
  opção de visita/contato pastoral, salvamento em banco de dados e botões
  para enviar também pelo WhatsApp da tia e do tio (quando os números
  forem cadastrados)
- **Localização e Contato** — endereço, WhatsApp, redes sociais e rota no
  Google Maps (ativados quando os dados forem preenchidos)
- Visual moderno em **azul claro e branco**, responsivo (mobile-first),
  acessível (semântica, foco visível, contraste) e com SEO em português

## 🛠️ Stack

- [Next.js](https://nextjs.org) (App Router)
- [React](https://react.dev)
- [TypeScript](https://www.typescriptlang.org) (modo strict)
- [Tailwind CSS](https://tailwindcss.com)
- Fonte [Inter](https://fonts.google.com/specimen/Inter) via `next/font`

## ▶️ Como rodar localmente

Pré-requisito: [Node.js](https://nodejs.org) 20 ou mais recente.

```bash
npm install     # instala as dependências
npm run dev     # roda em http://localhost:3000
```

Outros comandos:

```bash
npm run build      # build de produção
npm run start      # roda o build de produção
npm run lint       # ESLint
npm run typecheck  # checagem de tipos do TypeScript
```

## 📁 Estrutura do projeto

```
ministerio-boas-novas-next/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # layout raiz, fonte e metadados/SEO
│   │   ├── page.tsx            # página principal (todas as seções)
│   │   ├── globals.css         # Tailwind + estilos globais
│   │   ├── icon.svg            # favicon (cruz)
│   │   └── api/oracao/route.ts # API que recebe os pedidos de oração
│   ├── components/
│   │   ├── Header.tsx          # cabeçalho fixo + menu mobile
│   │   ├── Cultos.tsx          # cards dos cultos + próximo culto
│   │   └── PrayerForm.tsx      # formulário de pedidos de oração
│   ├── lib/
│   │   └── db.ts               # banco de dados (Postgres) dos pedidos
│   └── data/
│       └── site.ts             # ⭐ TODOS os dados editáveis ficam aqui
├── .env.example                # modelo das variáveis de ambiente
└── README.md
```

## ✏️ Onde editar horários, endereço e contatos

**Edite apenas o arquivo [`src/data/site.ts`](src/data/site.ts)** — ele está
todo comentado em português. Lá você encontra:

- **Horários dos cultos** (`cultos`): dia da semana, hora e minuto de cada
  culto. O selo “Próximo Culto” se ajusta sozinho.
  > ⚠️ Os horários atuais (quarta 10h, quinta 19h, domingo 17h) vieram do
  > protótipo e ainda serão corrigidos.
- **Endereço e contatos** (`contato`): enquanto estiverem `null`, o site
  mostra “em breve” e o botão do Google Maps fica desabilitado. Ao preencher
  endereço, WhatsApp e redes sociais, os cards e o mapa são ativados
  automaticamente — sem mexer em nenhum outro arquivo.

## 🙏 Formulário de oração — como funciona

Quando um visitante envia um pedido, a rota `POST /api/oracao`:

1. **Valida** o pedido (tamanhos, tipos) e barra spam (honeypot invisível
   + limite de envios por IP).
2. **Salva no banco de dados** Postgres, se a variável `DATABASE_URL`
   estiver configurada (veja a próxima seção). Sem ela, o site funciona
   normalmente — só não salva.
3. **Encaminha para um webhook**, se `PRAYER_FORM_WEBHOOK_URL` estiver
   configurada (Formspree, Make, Zapier, n8n...).
4. Depois do envio, o visitante pode **enviar também pelo WhatsApp** da
   tia e do tio, se os números estiverem cadastrados (veja abaixo).

O log do servidor registra apenas metadados (horário, tamanho da
mensagem) — **nunca o conteúdo do pedido**, para proteger a privacidade
de quem pede oração.

## 🗄️ Banco de dados — passo a passo (grátis)

Os pedidos são salvos numa tabela chamada `prayer_requests` (criada
automaticamente no primeiro pedido). Para ativar:

### Opção A — Neon (recomendada, plano gratuito)

1. Acesse [neon.tech](https://neon.tech) e crie uma conta (pode entrar
   com o GitHub).
2. Clique em **Create project**, dê um nome (ex.: `ministerio-boas-novas`)
   e confirme.
3. Na tela do projeto, copie a **connection string** (começa com
   `postgresql://...`). Essa é a sua `DATABASE_URL`.
4. Na [Vercel](https://vercel.com), abra o projeto do site →
   **Settings → Environment Variables**, crie a variável `DATABASE_URL`,
   cole o valor e salve.
5. Faça um novo deploy (ou aguarde o próximo commit) para a variável
   entrar em vigor. Pronto: os próximos pedidos já são salvos.

### Opção B — Vercel Storage

1. Na Vercel, abra o projeto → aba **Storage** → **Create Database** →
   **Postgres** (Neon).
2. Ao conectar o banco ao projeto, a Vercel cria a variável
   `DATABASE_URL` automaticamente. Faça um novo deploy.

### Como ver os pedidos salvos

Os pedidos **não aparecem em nenhuma página pública do site** — de
propósito, por privacidade. Para lê-los, entre no painel do banco
(Neon → **Tables** → `prayer_requests`, ou o editor SQL) com a sua
conta. Só quem tem acesso à conta do banco consegue ver.

> ⚠️ **Nunca compartilhe a `DATABASE_URL` com ninguém** — ela contém a
> senha do banco. Não cole em chats, não coloque no código e não suba
> para o GitHub. Ela vive só nas variáveis de ambiente da Vercel (e no
> seu `.env.local`, que o `.gitignore` já protege).

## 💬 WhatsApp da tia e do tio — como ativar

Em [`src/data/site.ts`](src/data/site.ts), no bloco `whatsappOracao`,
preencha `whatsappTia` e `whatsappTio` só com dígitos, com DDI (55) e
DDD — exemplo fictício: `"5521999999999"`. Os rótulos dos botões também
são editáveis ali. Enquanto estiverem `null`, nenhum botão aparece.

**Como funciona:** depois de enviar o pedido pelo site, o visitante vê
botões “Enviar também pelo WhatsApp”. Ao tocar, abre o WhatsApp **do
visitante** com a mensagem já preenchida, pronta para ele apertar
“enviar”. É grátis, não precisa de API, e o pedido só vai para o
WhatsApp se o visitante clicar — nada é enviado automaticamente.

**Evolução futura:** envio 100% automático (o pedido cair no WhatsApp
da tia/do tio sem o visitante apertar nada) exigiria a **WhatsApp
Business API oficial** (Meta ou Twilio), com custo por conversa,
número comercial dedicado e aprovação da Meta. Fica como possibilidade
para o futuro; hoje o caminho gratuito acima resolve.

## 🔒 Privacidade e segurança

- **Segredos só em variáveis de ambiente**: `DATABASE_URL` e
  `PRAYER_FORM_WEBHOOK_URL` nunca ficam no código nem no repositório.
  O `.gitignore` bloqueia arquivos `.env` e o `.env.example` não tem
  nenhum valor real.
- **Banco privado**: não existe nenhuma rota ou página pública que
  liste os pedidos de oração. Eles só são acessíveis direto no painel
  do banco, pela família/Joao. A conexão com o banco é feita por
  HTTPS/SSL (driver serverless da Neon).
- **Logs sem conteúdo**: o servidor registra só metadados dos pedidos
  (horário, tamanho), nunca o texto nem o nome de quem pediu.
- **Erros genéricos**: as respostas de erro da API são mensagens
  simples em português, sem detalhes internos do servidor.
- **Anti-spam**: honeypot invisível no formulário, limite de tamanho
  do pedido e limite de envios por IP.
- **Headers de segurança**: Content-Security-Policy,
  anti-clickjacking, `nosniff`, Referrer-Policy, Permissions-Policy e
  HSTS, configurados em [`next.config.ts`](next.config.ts).
- **WhatsApp com consentimento**: o pedido só é enviado pelo WhatsApp
  se o próprio visitante clicar no botão e confirmar o envio.

## 🚀 Como publicar na Vercel

1. Suba este projeto para um repositório no **GitHub**
   (ex.: `Johnw07/ministerio-boas-novas`).
2. Na [Vercel](https://vercel.com), clique em **Add New → Project** e
   importe o repositório. O Next.js é detectado automaticamente — não precisa
   mudar nenhuma configuração de build.
3. (Opcional) Em **Settings → Environment Variables**, cadastre:
   - `NEXT_PUBLIC_SITE_URL` = URL pública do site
     (ex.: `https://ministerio-boas-novas.vercel.app`) — melhora o SEO/Open Graph
   - `DATABASE_URL` = banco de dados dos pedidos de oração (veja a seção
     “Banco de dados” acima; nunca compartilhe esse valor)
   - `PRAYER_FORM_WEBHOOK_URL` = webhook dos pedidos de oração, quando existir
4. Clique em **Deploy**. A cada novo commit na branch `main`, a Vercel
   republica o site sozinha.

## 📄 Licença

Projeto feito com carinho para o Ministério Boas Novas. © 2026.

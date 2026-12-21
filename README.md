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
- **Pedidos de Oração** — formulário com nome opcional (pode ser anônimo) e
  opção de visita/contato pastoral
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

## 🙏 Formulário de oração — estado atual e TODO

Hoje a rota `POST /api/oracao` **valida o pedido e o registra no log do
servidor** (visível em Vercel → projeto → Logs). Ela **ainda não salva em
banco de dados** nem envia e-mail/WhatsApp.

Para ligar a um destino real, a forma mais simples já está pronta: crie um
formulário no [Formspree](https://formspree.io) (ou um webhook no Make,
Zapier ou n8n) e cadastre a URL na variável de ambiente
`PRAYER_FORM_WEBHOOK_URL`. A rota passa a encaminhar cada pedido para lá
automaticamente.

Outras opções futuras: enviar por e-mail (ex.: Resend), salvar em banco
(ex.: Supabase/Neon) com área restrita para a igreja, ou integrar a API
oficial do WhatsApp Business. Veja os comentários em
[`src/app/api/oracao/route.ts`](src/app/api/oracao/route.ts) e o modelo em
[`.env.example`](.env.example).

## 🚀 Como publicar na Vercel

1. Suba este projeto para um repositório no **GitHub**
   (ex.: `Johnw07/ministerio-boas-novas`).
2. Na [Vercel](https://vercel.com), clique em **Add New → Project** e
   importe o repositório. O Next.js é detectado automaticamente — não precisa
   mudar nenhuma configuração de build.
3. (Opcional) Em **Settings → Environment Variables**, cadastre:
   - `NEXT_PUBLIC_SITE_URL` = URL pública do site
     (ex.: `https://ministerio-boas-novas.vercel.app`) — melhora o SEO/Open Graph
   - `PRAYER_FORM_WEBHOOK_URL` = webhook dos pedidos de oração, quando existir
4. Clique em **Deploy**. A cada novo commit na branch `main`, a Vercel
   republica o site sozinha.

## 📄 Licença

Projeto feito com carinho para o Ministério Boas Novas. © 2026.

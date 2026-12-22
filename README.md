# Ministério Boas Novas — Site da Igreja

Site oficial do **Ministério Boas Novas** (Comunidade de Bairro): uma igreja pequena, próxima e acolhedora, onde cada pessoa é chamada pelo nome.

> “Porque, onde estiverem dois ou três reunidos em meu nome, aí estou eu no meio deles.” — **Mateus 18:20**

## O que o site tem

- **Início** — boas-vindas, versículo e atalhos para cultos e oração
- **Horários dos Cultos** — destaque automático do próximo culto
- **Sobre Nós** — comunhão de perto, Palavra e oração, para toda a família
- **Pedidos de Oração** — nome opcional, visita pastoral, banco de dados e WhatsApp
- **Versículo do dia** — troca automaticamente sem API externa
- **Primeira Vez Aqui?** — informações acolhedoras para novos visitantes
- **Agenda de eventos** — próximas datas e calendário `.ics`
- **Mural de testemunhos** — envio com aprovação da liderança
- **Galeria** — ilustrações até que fotos reais sejam adicionadas
- **Quero Visitar** — nome, WhatsApp e culto pretendido
- **Acompanhamento do pedido** — código curto para marcar pedido atendido
- **Compartilhar no WhatsApp** — convite pronto para o próximo culto
- **Modo acessível** — botão `AA` para aumentar a fonte
- **Área da liderança** (`/lideranca`) — pedidos, visitas, testemunhos,
  eventos, fotos e configurações do site, tudo editável pelo celular
- **Localização e Contato** — mapa embutido e rotas a pé, ônibus ou carro
- **Aplicativo instalável (PWA)** — ícone na tela inicial, atalhos para cultos
  e liderança, com cache offline da página inicial sem armazenar dados privados

## Stack

- Next.js App Router
- React
- TypeScript strict
- Tailwind CSS
- Neon/Postgres e Vercel Blob para fotos

## Como rodar

Pré-requisitos: Node.js 20 ou mais recente.

```bash
npm install
npm run dev
```

Comandos:

```bash
npm run build
npm run start
npm run lint
npm run typecheck
```

## Estrutura

- `src/app/page.tsx` — página principal
- `src/app/lideranca/` — área da liderança
- `src/app/api/` — oração, visita, testemunho, acompanhamento e liderança
- `src/components/` — componentes e formulários
- `src/lib/db.ts` — banco de dados
- `src/lib/configuracoes.ts` — configurações do site
- `src/lib/validacao-painel.ts` — validação de dados do painel
- `src/lib/fotos.ts` — upload de fotos para Vercel Blob
- `src/lib/auth.ts` — senha e sessão da liderança
- `src/lib/seguranca.ts` — validação, honeypot e rate limit
- `src/data/site.ts` — dados editáveis do site
- `src/data/versiculos.ts` — versículos do dia

## Banco de dados

Crie um projeto no [Neon](https://neon.tech), copie a connection string e cadastre `DATABASE_URL` nas Environment Variables da Vercel. As tabelas `prayer_requests`, `visits`, `testimonies`, `events`, `gallery_photos` e `settings` são criadas automaticamente.

Nunca compartilhe a `DATABASE_URL`. Sem ela, o site continua funcionando, mas os dados não são persistidos.

## Área da liderança

Cadastre `ADMIN_PASSWORD` na Vercel com pelo menos 8 caracteres e faça um novo deploy. Acesse `/lideranca`, faça login e gerencie pedidos, visitas, testemunhos, eventos, fotos e configurações (incluindo horários, endereço, WhatsApps e redes sociais).

Nunca compartilhe `ADMIN_PASSWORD`. A página usa `noindex` e não entrega dados a visitantes não autenticados.

## WhatsApp

Na aba Configurações do painel, cadastre os WhatsApps da liderança, os contatos e os horários dos cultos. Sem banco de dados, as configurações padrão permanecem em `src/data/site.ts`.

## Fotos da galeria

Crie um armazenamento **Vercel Blob** no painel da Vercel e conecte-o ao projeto para disponibilizar `BLOB_READ_WRITE_TOKEN`. Depois de um novo deploy, a liderança poderá enviar fotos JPG, PNG ou WebP de até 5 MB pelo painel. Sem o token, o restante do site continua funcionando.

## Aplicativo no celular

O site pode ser instalado como aplicativo pelo navegador. No Android, use a opção “Instalar aplicativo” do Chrome; no iPhone, abra no Safari e escolha **Compartilhar → Adicionar à Tela de Início**. O service worker guarda somente a página inicial como reserva offline e arquivos estáticos. `/lideranca` e `/api/` nunca são armazenados em cache.

## Segurança

- `DATABASE_URL`, `PRAYER_FORM_WEBHOOK_URL`, `ADMIN_PASSWORD` e `BLOB_READ_WRITE_TOKEN` ficam apenas em variáveis de ambiente
- Honeypot e rate limit protegem formulários
- Logs registram metadados, não o conteúdo dos pedidos
- Testemunhos só aparecem após aprovação da liderança
- Headers de segurança e HSTS estão configurados em `next.config.ts`
- Mapa embutido permite somente iframe do Google Maps
- WhatsApp envia somente após ação explícita do visitante

## Publicar na Vercel

Importe o repositório na Vercel. Configure `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `PRAYER_FORM_WEBHOOK_URL` e `ADMIN_PASSWORD` quando aplicável. A cada push na `main`, a Vercel faz um novo deploy.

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
- **Área da liderança** (`/lideranca`) — pedidos, visitas e moderação de testemunhos
- **Localização e Contato** — mapa embutido e rotas a pé, ônibus ou carro

## Stack

- Next.js App Router
- React
- TypeScript strict
- Tailwind CSS
- Neon/Postgres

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
- `src/lib/auth.ts` — senha e sessão da liderança
- `src/lib/seguranca.ts` — validação, honeypot e rate limit
- `src/data/site.ts` — dados editáveis do site
- `src/data/versiculos.ts` — versículos do dia

## Banco de dados

Crie um projeto no [Neon](https://neon.tech), copie a connection string e cadastre `DATABASE_URL` nas Environment Variables da Vercel. Tabelas `prayer_requests`, `visits` e `testimonies` são criadas automaticamente.

Nunca compartilhe a `DATABASE_URL`. Sem ela, o site continua funcionando, mas os dados não são persistidos.

## Área da liderança

Cadastre `ADMIN_PASSWORD` na Vercel com pelo menos 8 caracteres e faça um novo deploy. Acesse `/lideranca`, faça login e modere testemunhos ou consulte pedidos e visitas.

Nunca compartilhe `ADMIN_PASSWORD`. A página usa `noindex` e não entrega dados a visitantes não autenticados.

## WhatsApp

Em `src/data/site.ts`, configure `whatsappTia` e `whatsappTio` com números contendo DDI e DDD, apenas dígitos. Enquanto forem `null`, nenhum botão aparece.

## Segurança

- `DATABASE_URL`, `PRAYER_FORM_WEBHOOK_URL` e `ADMIN_PASSWORD` ficam apenas em variáveis de ambiente
- Honeypot e rate limit protegem formulários
- Logs registram metadados, não o conteúdo dos pedidos
- Testemunhos só aparecem após aprovação da liderança
- Headers de segurança e HSTS estão configurados em `next.config.ts`
- Mapa embutido permite somente iframe do Google Maps
- WhatsApp envia somente após ação explícita do visitante

## Publicar na Vercel

Importe o repositório na Vercel. Configure `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `PRAYER_FORM_WEBHOOK_URL` e `ADMIN_PASSWORD` quando aplicável. A cada push na `main`, a Vercel faz um novo deploy.

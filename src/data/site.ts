/**
 * ============================================================
 *  DADOS EDITÁVEIS DO SITE — Ministério Boas Novas
 * ============================================================
 *  Joao: este é o ÚNICO arquivo que você precisa editar para
 *  atualizar horários dos cultos, endereço, contatos e redes
 *  sociais. Não precisa mexer nos componentes.
 *
 *  Quando tiver as informações reais da igreja, troque os
 *  valores marcados com "em breve" / null abaixo e o site
 *  inteiro se atualiza sozinho (inclusive o botão do mapa).
 * ============================================================
 */

export const site = {
  nome: "Ministério Boas Novas",
  subtitulo: "Comunidade de Bairro",
  selo: "Ministério Boas Novas • Portas Abertas",
  descricao:
    "Uma comunidade pequena, próxima e acolhedora no coração do bairro, onde cada pessoa é chamada pelo nome. Venha compartilhar a fé, a comunhão e a paz conosco.",
  versiculo: {
    texto:
      "Porque, onde estiverem dois ou três reunidos em meu nome, aí estou eu no meio deles.",
    referencia: "Mateus 18:20",
  },
} as const;

export const DIAS_SEMANA = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const;

export type Culto = {
  id: string;
  dia: string;
  diaSemana: number;
  hora: number;
  minuto: number;
  titulo: string;
  descricao: string;
  detalhe: string;
};

export const cultos: Culto[] = [
  { id: "quarta", dia: "Quarta-feira", diaSemana: 3, hora: 10, minuto: 0, titulo: "Culto da Manhã", descricao: "Um tempo de paz, oração e reflexão na Palavra para fortalecer a sua semana.", detalhe: "Encontro matinal aberto a todos" },
  { id: "quinta", dia: "Quinta-feira", diaSemana: 4, hora: 19, minuto: 0, titulo: "Culto de Quinta", descricao: "Encontro à noite para buscar a Deus, estudar a Bíblia e estar em comunhão.", detalhe: "Palavra e oração no meio da semana" },
  { id: "domingo", dia: "Domingo", diaSemana: 0, hora: 17, minuto: 0, titulo: "Culto de Domingo", descricao: "Nosso encontro semanal de celebração, louvor e gratidão em família.", detalhe: "Celebração para toda a família" },
];

export const contato: {
  endereco: string | null;
  whatsapp: string | null;
  telefoneExibicao: string | null;
  instagram: string | null;
  facebook: string | null;
} = {
  endereco: null,
  whatsapp: null,
  telefoneExibicao: null,
  instagram: null,
  facebook: null,
};

export const whatsappOracao: {
  whatsappTia: string | null;
  whatsappTio: string | null;
  rotuloTia: string;
  rotuloTio: string;
} = {
  whatsappTia: null,
  whatsappTio: null,
  rotuloTia: "Enviar também pelo WhatsApp",
  rotuloTio: "Enviar também pelo WhatsApp",
};

export const urlSite = "https://ministerio-boas-novas.vercel.app";

export type EventoAgenda = {
  id: string;
  titulo: string;
  descricao: string;
  diaSemana: number;
  semanaDoMes: number;
  hora: number;
  minuto: number;
  duracaoMinutos: number;
};

export const eventos: EventoAgenda[] = [
  { id: "santa-ceia", titulo: "Santa Ceia (exemplo)", descricao: "EXEMPLO — ajuste para a data real. Um momento de comunhão e gratidão em família.", diaSemana: 0, semanaDoMes: 1, hora: 17, minuto: 0, duracaoMinutos: 120 },
  { id: "vigilia", titulo: "Vigília de Oração (exemplo)", descricao: "EXEMPLO — ajuste para a data real. Uma noite de oração, louvor e busca a Deus.", diaSemana: 5, semanaDoMes: -1, hora: 22, minuto: 0, duracaoMinutos: 180 },
  { id: "culto-jovens", titulo: "Culto de Jovens (exemplo)", descricao: "EXEMPLO — ajuste para a data real. Encontro da juventude com louvor e Palavra.", diaSemana: 6, semanaDoMes: 2, hora: 19, minuto: 0, duracaoMinutos: 120 },
];

export type Testemunho = { nome: string; texto: string };

export const testemunhosExemplo: Testemunho[] = [
  { nome: "Exemplo — troque pelo real", texto: "Este é um texto de exemplo do mural de testemunhos. Quando a igreja tiver testemunhos reais, com autorização de quem contou, eles entram aqui." },
  { nome: "Exemplo — troque pelo real", texto: "Outro exemplo: aqui pode entrar a história de alguém que foi acolhido pela comunidade, uma oração atendida ou um agradecimento a Deus." },
  { nome: "Exemplo — troque pelo real", texto: "Terceiro exemplo do mural. Testemunhos enviados pelo site só aparecem depois que a liderança aprova na área da liderança." },
];

export type FotoGaleria = {
  src: string | null;
  legenda: string;
  tom: "ceu" | "amanhecer" | "entardecer" | "noite";
};

export const galeria: FotoGaleria[] = [
  { src: null, legenda: "Foto do culto — em breve", tom: "ceu" },
  { src: null, legenda: "Foto da comunidade — em breve", tom: "amanhecer" },
  { src: null, legenda: "Foto de evento — em breve", tom: "entardecer" },
  { src: null, legenda: "Foto de oração — em breve", tom: "noite" },
  { src: null, legenda: "Foto da família da igreja — em breve", tom: "amanhecer" },
  { src: null, legenda: "Foto do bairro — em breve", tom: "ceu" },
];

export const primeiraVez = [
  { titulo: "O que esperar?", texto: "Um encontro simples e acolhedor: louvor, oração e uma mensagem da Bíblia em linguagem clara. Você pode só observar, sem nenhuma obrigação de participar ou falar." },
  { titulo: "Quanto tempo dura?", texto: "Em geral, um culto dura cerca de uma hora e meia. Chegue alguns minutos antes para se acomodar com calma — e fique à vontade para sair quando precisar." },
  { titulo: "Posso levar crianças?", texto: "Pode e deve! Crianças são muito bem-vindas. Venha com toda a família, do jeitinho que vocês são." },
  { titulo: "Que roupa uso?", texto: "Venha como você se sente confortável. Aqui ninguém repara na roupa de ninguém — o importante é você estar aqui." },
  { titulo: "Onde eu sento?", texto: "Onde quiser. Se preferir, sente mais ao fundo nas primeiras vezes. Alguém da nossa equipe terá alegria em te receber e mostrar o lugar." },
  { titulo: "Preciso avisar que vou?", texto: "Não precisa, as portas estão abertas. Mas se quiser, use o formulário “Quero visitar” aqui do site: a gente te recebe pelo nome." },
] as const;

export const navegacao = [
  { rotulo: "Início", href: "#inicio" },
  { rotulo: "Cultos", href: "#cultos" },
  { rotulo: "Sobre Nós", href: "#sobre" },
  { rotulo: "Primeira Vez", href: "#primeira-vez" },
  { rotulo: "Agenda", href: "#agenda" },
  { rotulo: "Testemunhos", href: "#testemunhos" },
  { rotulo: "Galeria", href: "#galeria" },
  { rotulo: "Oração", href: "#oracao" },
  { rotulo: "Quero Visitar", href: "#visitar" },
  { rotulo: "Contato e Localização", href: "#contato" },
] as const;

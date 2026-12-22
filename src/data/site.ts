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

/**
 * Horários dos cultos.
 * ⚠️ ATENÇÃO: estes horários vieram do protótipo e ainda serão
 * corrigidos. Para mudar, edite `diaSemana`, `hora` e `minuto`.
 * diaSemana: 0 = domingo, 1 = segunda, 2 = terça, 3 = quarta,
 *            4 = quinta, 5 = sexta, 6 = sábado.
 * O destaque "Próximo Culto" é calculado automaticamente.
 */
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
  {
    id: "quarta",
    dia: "Quarta-feira",
    diaSemana: 3,
    hora: 10,
    minuto: 0,
    titulo: "Culto da Manhã",
    descricao:
      "Um tempo de paz, oração e reflexão na Palavra para fortalecer a sua semana.",
    detalhe: "Encontro matinal aberto a todos",
  },
  {
    id: "quinta",
    dia: "Quinta-feira",
    diaSemana: 4,
    hora: 19,
    minuto: 0,
    titulo: "Culto de Quinta",
    descricao:
      "Encontro à noite para buscar a Deus, estudar a Bíblia e estar em comunhão.",
    detalhe: "Palavra e oração no meio da semana",
  },
  {
    id: "domingo",
    dia: "Domingo",
    diaSemana: 0,
    hora: 17,
    minuto: 0,
    titulo: "Culto de Domingo",
    descricao:
      "Nosso encontro semanal de celebração, louvor e gratidão em família.",
    detalhe: "Celebração para toda a família",
  },
];

/**
 * Endereço e contatos.
 * Enquanto estiverem `null`, o site mostra "em breve" e o botão
 * do Google Maps fica desabilitado. Preencha quando tiver os dados:
 *  - endereco: "Rua Exemplo, 123 — Bairro, Cidade/UF"
 *  - whatsapp: só números com DDD, ex.: "21999999999"
 *  - telefoneExibicao: como aparece na tela, ex.: "(21) 99999-9999"
 *  - instagram / facebook: URL completa do perfil
 */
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

/**
 * WhatsApp pessoal da tia e do tio — pedidos de oração.
 *
 * Depois que o visitante envia um pedido pelo formulário, o site
 * mostra botões "Enviar também pelo WhatsApp" que abrem o
 * WhatsApp do visitante com a mensagem já preenchida, pronta
 * para ele apertar "enviar" (grátis, sem API). O pedido só vai
 * para o WhatsApp se o visitante clicar — nada é enviado
 * automaticamente. Envio 100% automático exigiria a WhatsApp
 * Business API oficial (Meta/Twilio), com custo e aprovação:
 * evolução futura, documentada no README.
 *
 * Para ativar, preencha os números SÓ com dígitos, com DDI (55)
 * e DDD. EXEMPLO FICTÍCIO (não é um número real):
 *   whatsappTia: "5521999999999"
 *
 * Enquanto estiverem `null`, nenhum botão aparece e a
 * experiência do visitante não muda. Os rótulos dos botões
 * também são editáveis aqui.
 */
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

export const navegacao = [
  { rotulo: "Início", href: "#inicio" },
  { rotulo: "Cultos", href: "#cultos" },
  { rotulo: "Sobre Nós", href: "#sobre" },
  { rotulo: "Oração", href: "#oracao" },
  { rotulo: "Contato e Localização", href: "#contato" },
] as const;

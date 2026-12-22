export type Versiculo = {
  texto: string;
  referencia: string;
};

export const versiculos: Versiculo[] = [
  { texto: "O Senhor é o meu pastor; nada me faltará.", referencia: "Salmos 23:1" },
  { texto: "Tudo posso naquele que me fortalece.", referencia: "Filipenses 4:13" },
  { texto: "Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.", referencia: "Salmos 37:5" },
  { texto: "Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus.", referencia: "Isaías 41:10" },
  { texto: "A alegria do Senhor é a vossa força.", referencia: "Neemias 8:10" },
  { texto: "Sede fortes e corajosos; não temais, nem vos espanteis diante deles, porque o Senhor, vosso Deus, é quem vai convosco.", referencia: "Deuteronômio 31:6" },
  { texto: "O choro pode durar uma noite, mas a alegria vem pela manhã.", referencia: "Salmos 30:5" },
  { texto: "Buscai primeiro o Reino de Deus e a sua justiça, e todas estas coisas vos serão acrescentadas.", referencia: "Mateus 6:33" },
  { texto: "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.", referencia: "Mateus 11:28" },
  { texto: "Eu sou o caminho, e a verdade, e a vida.", referencia: "João 14:6" },
  { texto: "O amor é paciente, o amor é bondoso.", referencia: "1 Coríntios 13:4" },
  { texto: "Deem graças em todas as circunstâncias, pois esta é a vontade de Deus para vocês em Cristo Jesus.", referencia: "1 Tessalonicenses 5:18" },
  { texto: "A fé é a certeza daquilo que esperamos e a prova das coisas que não vemos.", referencia: "Hebreus 11:1" },
  { texto: "Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.", referencia: "Salmos 119:105" },
  { texto: "Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.", referencia: "Salmos 46:1" },
  { texto: "Eis que estou convosco todos os dias, até à consumação dos séculos.", referencia: "Mateus 28:20" },
  { texto: "Se Deus é por nós, quem será contra nós?", referencia: "Romanos 8:31" },
  { texto: "Aquietai-vos e sabei que eu sou Deus.", referencia: "Salmos 46:10" },
  { texto: "O fruto do Espírito é amor, alegria, paz, longanimidade, benignidade, bondade, fidelidade, mansidão, domínio próprio.", referencia: "Gálatas 5:22-23" },
  { texto: "Confia no Senhor de todo o teu coração e não te apoies no teu próprio entendimento.", referencia: "Provérbios 3:5" },
  { texto: "Grandes coisas fez o Senhor por nós, pelas quais estamos alegres.", referencia: "Salmos 126:3" },
  { texto: "Não andeis ansiosos por coisa alguma; antes, as vossas petições sejam em tudo conhecidas diante de Deus pela oração e súplica, com ação de graças.", referencia: "Filipenses 4:6" },
  { texto: "Eu vim para que tenham vida, e a tenham com abundância.", referencia: "João 10:10" },
  { texto: "Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará.", referencia: "Salmos 91:1" },
  { texto: "Sede misericordiosos, como também vosso Pai é misericordioso.", referencia: "Lucas 6:36" },
  { texto: "O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti e tenha misericórdia de ti.", referencia: "Números 6:24-25" },
  { texto: "A esperança não confunde, porquanto o amor de Deus está derramado em nossos corações pelo Espírito Santo.", referencia: "Romanos 5:5" },
  { texto: "Perto está o Senhor dos que têm o coração quebrantado e salva os contritos de espírito.", referencia: "Salmos 34:18" },
  { texto: "Regozijai-vos sempre no Senhor; outra vez digo: regozijai-vos.", referencia: "Filipenses 4:4" },
  { texto: "Porque, onde estiverem dois ou três reunidos em meu nome, aí estou eu no meio deles.", referencia: "Mateus 18:20" },
];

export function versiculoDoDia(data: Date): Versiculo {
  const inicioAno = new Date(data.getFullYear(), 0, 0);
  const diaDoAno = Math.floor(
    (data.getTime() - inicioAno.getTime()) / 86_400_000,
  );
  const indice =
    ((data.getFullYear() * 372 + diaDoAno) % versiculos.length +
      versiculos.length) %
    versiculos.length;
  return versiculos[indice];
}

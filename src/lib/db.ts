import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * ============================================================
 *  BANCO DE DADOS — Pedidos de Oração
 * ============================================================
 *  Salva os pedidos numa tabela Postgres usando a variável de
 *  ambiente DATABASE_URL. Funciona com Neon, Vercel Postgres
 *  ou Supabase (qualquer Postgres acessível por URL).
 *
 *  Se DATABASE_URL não estiver configurada, o site continua
 *  funcionando normalmente — só não salva no banco (e avisa
 *  isso no log do servidor, sem mostrar erro ao visitante).
 *
 *  ⚠️ SEGURANÇA: a DATABASE_URL contém a senha do banco.
 *  Nunca compartilhe essa URL, nunca a coloque no código nem
 *  no GitHub. Ela vive só nas variáveis de ambiente da Vercel
 *  (Settings → Environment Variables). Veja o README.
 *
 *  A conexão usa o driver serverless da Neon, que fala com o
 *  banco por HTTPS (TLS/SSL) — nada trafega sem criptografia.
 *  E não existe nenhuma rota pública de leitura: os pedidos
 *  só são acessíveis direto no painel do banco, pela família.
 * ============================================================
 */

export type PedidoOracao = {
  nome: string | null;
  pedido: string;
  contatoPastoral: boolean;
};

/** O banco está configurado? (sem expor a URL) */
export function bancoConfigurado(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

let tabelaPronta: Promise<void> | null = null;

/**
 * Cria a tabela prayer_requests se ela ainda não existir.
 * Roda uma única vez por instância do servidor (a promessa
 * fica guardada em memória).
 */
function garantirTabela(
  sql: NeonQueryFunction<false, false>,
): Promise<void> {
  if (!tabelaPronta) {
    tabelaPronta = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS prayer_requests (
          id BIGSERIAL PRIMARY KEY,
          nome TEXT,
          mensagem TEXT NOT NULL,
          contato_pastoral BOOLEAN NOT NULL DEFAULT FALSE,
          criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
    })().catch((erro) => {
      // Se falhar, limpa o cache para tentar de novo no próximo pedido.
      tabelaPronta = null;
      throw erro;
    });
  }
  return tabelaPronta;
}

/**
 * Salva um pedido de oração no banco.
 * Retorna true se salvou, false se o banco não está configurado.
 * Erros de conexão são lançados para quem chamou decidir o que
 * fazer (a rota registra no log e não quebra a experiência).
 */
export async function salvarPedidoOracao(
  pedido: PedidoOracao,
): Promise<boolean> {
  const url = process.env.DATABASE_URL;
  if (!url) return false;

  const sql = neon(url);
  await garantirTabela(sql);
  await sql`
    INSERT INTO prayer_requests (nome, mensagem, contato_pastoral)
    VALUES (${pedido.nome}, ${pedido.pedido}, ${pedido.contatoPastoral})
  `;
  return true;
}

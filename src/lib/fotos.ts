/**
 * Upload de fotos da galeria para o Vercel Blob.
 * Precisa da variável BLOB_READ_WRITE_TOKEN (criada ao ligar
 * um Blob store gratuito ao projeto na Vercel — veja o
 * README). Sem o token, o upload fica desativado com aviso
 * claro no painel, sem quebrar nada.
 *
 * O token é segredo: nunca compartilhe, nunca coloque no
 * código nem no GitHub.
 */

export function blobConfigurado(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export const TAMANHO_MAXIMO_FOTO = 5 * 1024 * 1024;

export const TIPOS_FOTO: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/** Confere a assinatura real do arquivo pelos primeiros bytes. */
export function assinaturaDeFotoValida(
  bytes: Uint8Array,
  tipo: string,
): boolean {
  if (tipo === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (tipo === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (tipo === "image/webp") {
    const riff = String.fromCharCode(...bytes.slice(0, 4));
    const webp = String.fromCharCode(...bytes.slice(8, 12));
    return riff === "RIFF" && webp === "WEBP";
  }
  return false;
}

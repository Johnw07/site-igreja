import Image from "next/image";
import { galeria as galeriaExemplo, type FotoGaleria } from "@/data/site";
import type { FotoPainel } from "@/lib/db";

const degradês: Record<FotoGaleria["tom"], string> = {
  ceu: "from-sky-300 via-sky-400 to-sky-600",
  amanhecer: "from-amber-200 via-sky-300 to-sky-500",
  entardecer: "from-orange-300 via-rose-300 to-sky-500",
  noite: "from-sky-800 via-sky-900 to-slate-900",
};

function Ilustracao({ tom }: { tom: FotoGaleria["tom"] }) {
  return (
    <div aria-hidden="true" className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${degradês[tom]}`}>
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-16 w-16 text-white/80 drop-shadow-lg">
        <path d="M13.5 2h-3v6.5H4v3h6.5V22h3V11.5H20v-3h-6.5z" />
      </svg>
    </div>
  );
}

export default function Galeria({ fotosBanco = [] }: { fotosBanco?: FotoPainel[] }) {
  const galeria: FotoGaleria[] =
    fotosBanco.length > 0
      ? fotosBanco.map((foto) => ({
          src: foto.url,
          legenda: foto.legenda || "Foto da nossa comunidade",
          tom: "ceu",
        }))
      : galeriaExemplo;
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {galeria.map((foto, indice) => (
        <figure key={`${foto.legenda}-${indice}`} className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-sky-100 ring-1 ring-sky-100">
          <div className="relative aspect-[4/3]">
            {foto.src ? (
              <Image src={foto.src} alt={foto.legenda} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" />
            ) : (
              <Ilustracao tom={foto.tom} />
            )}
          </div>
          <figcaption className="px-4 py-3 text-center text-sm font-semibold text-slate-600">
            {foto.legenda}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

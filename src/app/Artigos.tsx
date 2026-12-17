import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Calendar, Check, Link2, Newspaper, Pause, Play } from 'lucide-react';
import radarIcone from '../imports/radar-icone.png';
import hubLogoClaro from '../imports/hub-logo-claro.png';
import capaCalendario from '../imports/artigos/calendario-capa.webp';
import topoMp4 from '../imports/artigos/calendario-topo.mp4';
import topoWebm from '../imports/artigos/calendario-topo.webm';
import topoCalendarioPoster from '../imports/artigos/calendario-topo-poster.webp';
import formacaoCalendario from '../imports/artigos/calendario-formacao.webp';
import diaMp4 from '../imports/artigos/calendario-dia.mp4';
import diaWebm from '../imports/artigos/calendario-dia.webm';
import diaPoster from '../imports/artigos/calendario-dia-poster.webp';
import mesMp4 from '../imports/artigos/calendario-mes.mp4';
import mesWebm from '../imports/artigos/calendario-mes.webm';
import mesPoster from '../imports/artigos/calendario-mes-poster.webp';
import lancamentoMp4 from '../imports/artigos/calendario-lancamento.mp4';
import lancamentoWebm from '../imports/artigos/calendario-lancamento.webm';
import lancamentoPoster from '../imports/artigos/calendario-lancamento-poster.webp';

// ── Artigos do Hub ──
// Área de artigos do Hub de IA, Produto e Experiência: lançamentos e
// experimentos contados por quem fez. É independente das edições do Radar.
// Cada artigo tem um endereço próprio (?artigo=slug) e uma chamada em
// destaque na página principal. O mais recente vai primeiro na lista.

/**
 * `true`: o artigo mais novo aparece em cartão grande logo depois do Insight.
 * `false`: ele vira a faixa discreta "Leia também", antes do Arquivo.
 * Regra: sem lançamento novo do Hub no ciclo, voltar para `false`.
 */
export const ARTIGO_EM_DESTAQUE = true;

export type Artigo = {
  slug: string;
  titulo: string;
  resumo: string;
  categoria: string;
  autor: string;
  area: string;
  data: string;
  dataISO: string;
  capa: string;
  capaAlt: string;
  /** Vídeo do topo da página do artigo (a `capa` é só a da chamada). */
  videoTopo: { mp4: string; webm: string };
  posterTopo: string;
  /** Vídeo de lançamento, com som: toca só quando a pessoa aperta o play. */
  videoLancamento?: { mp4: string; webm: string; poster: string; duracao: string; descricao: string };
};

export const ARTIGOS: Artigo[] = [
  {
    slug: 'calendario-ftd-com-voce',
    titulo: 'Calendário do FTD com Você: personalização, dados e IA a serviço do professor',
    resumo:
      'Em cerca de 40 dias, o Hub de IA colocou no ar uma ferramenta para o professor da rede pública organizar o ano letivo de 2027. O que já estava no planejamento foi antecipado com o marketing e virou uma entrega personalizada com dados e IA.',
    categoria: 'Lançamento',
    autor: 'Gabriela Gonçalves Pimenta',
    area: 'Content Designer, Hub de IA',
    data: '30 de novembro de 2026',
    dataISO: '2026-11-30',
    capa: capaCalendario,
    videoTopo: { mp4: topoMp4, webm: topoWebm },
    posterTopo: topoCalendarioPoster,
    videoLancamento: {
      mp4: lancamentoMp4,
      webm: lancamentoWebm,
      poster: lancamentoPoster,
      duracao: '46 segundos',
      descricao:
        'Vídeo de lançamento do Calendário do FTD com Você, de 46 segundos, com som. Mostra um professor num domingo à noite com a rotina espalhada em papéis e recados, e depois o calendário reunindo feriados do estado, datas temáticas e compromissos no mesmo lugar, o tema da atividade já preenchido, o ajuste antes de gerar e o calendário aparecendo no Google Agenda do celular. Termina com o endereço ftdcomvoce.com.br.',
    },
    capaAlt:
      'Tela do Calendário do FTD com Você na visão Mês de novembro de 2026, com feriados, datas temáticas e lembretes em cores diferentes.',
  },
];

export function slugDoArtigoNaUrl(): string | null {
  try {
    const slug = new URLSearchParams(window.location.search).get('artigo');
    return slug && ARTIGOS.some(a => a.slug === slug) ? slug : null;
  } catch {
    return null;
  }
}

function enderecoDoArtigo(slug: string) {
  return `${window.location.origin}${window.location.pathname}?artigo=${slug}`;
}

// ── Chamada na página principal ──

function MetaDoArtigo({ artigo, claro = false }: { artigo: Artigo; claro?: boolean }) {
  const cor = claro ? 'text-white/80' : 'text-gray-600';
  return (
    <p className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-sm md:text-xs ${cor}`}>
      <span>
        {artigo.autor} · {artigo.area}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
        <time dateTime={artigo.dataISO}>{artigo.data}</time>
      </span>
    </p>
  );
}

export function ChamadaArtigos({ onAbrir, variante }: { onAbrir: (slug: string) => void; variante: 'destaque' | 'faixa' }) {
  return variante === 'destaque' ? <DestaqueArtigo onAbrir={onAbrir} /> : <FaixaArtigos onAbrir={onAbrir} />;
}

// Cartão grande, logo depois do Insight: o artigo mais novo do Hub. Quando há vídeo
// de lançamento, ele ocupa o lugar da imagem de capa e toca só com o play.
function DestaqueArtigo({ onAbrir }: { onAbrir: (slug: string) => void }) {
  const [destaque, ...outros] = ARTIGOS;
  if (!destaque) return null;
  const href = `${window.location.pathname}?artigo=${destaque.slug}`;
  const video = destaque.videoLancamento;

  return (
    <section id="artigos" aria-labelledby="artigos-titulo" className="py-16 md:py-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 mb-4">
            <Newspaper className="w-4 h-4 text-azul-600" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-azul-600">Artigos do Hub</span>
          </div>
          <h2 id="artigos-titulo" className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
            O que o Hub está construindo
          </h2>
          <p className="text-gray-600 mb-10 text-base max-w-3xl text-pretty">
            Lançamentos e experimentos do Hub de IA, contados por quem fez.
          </p>

          <article className="bg-gradient-to-br from-azul-600 to-navy-900 rounded-3xl text-white overflow-hidden grid md:grid-cols-[1fr_1.1fr] items-center">
            <div className="p-7 md:p-12 order-2 md:order-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amarelo-400 mb-4">
                Novo · {destaque.categoria}
              </p>
              <h3 className="text-2xl md:text-3xl font-bold leading-tight tracking-tight mb-4 text-balance">{destaque.titulo}</h3>
              <p className="text-base md:text-sm text-white/85 leading-relaxed mb-6 text-pretty">{destaque.resumo}</p>
              <div className="mb-7">
                <MetaDoArtigo artigo={destaque} claro />
              </div>
              <a
                href={href}
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  onAbrir(destaque.slug);
                }}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-amarelo-400 text-navy-900 font-semibold text-sm transition-[filter,scale] duration-150 hover:brightness-95 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Ler o artigo
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                <span className="sr-only">: {destaque.titulo}</span>
              </a>
            </div>
            <div className="order-1 md:order-2 p-5 md:p-8 flex flex-col items-center justify-center bg-white/10 self-stretch">
              {video ? (
                <>
                  <VideoComControles video={video} className="shadow-[0_18px_40px_-12px_rgba(1,34,112,0.7)]" />
                  <p className="mt-3 text-xs text-white/80 text-center">Assista ao vídeo de lançamento ({video.duracao}, com som)</p>
                </>
              ) : (
                <img
                  src={destaque.capa}
                  alt={destaque.capaAlt}
                  width={480}
                  height={272}
                  className="w-full max-w-[520px] h-auto drop-shadow-[0_18px_28px_rgba(1,34,112,0.5)]"
                />
              )}
            </div>
          </article>

          {outros.length > 0 && (
            <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              {outros.map(a => (
                <li key={a.slug} className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1">{a.categoria}</p>
                  <h3 className="font-bold text-navy-900 mb-3">{a.titulo}</h3>
                  <a
                    href={`${window.location.pathname}?artigo=${a.slug}`}
                    onClick={e => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                      e.preventDefault();
                      onAbrir(a.slug);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-azul-600 hover:underline"
                  >
                    Ler o artigo
                    <span className="sr-only">: {a.titulo}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>
    </section>
  );
}

// Faixa discreta "Leia também": o Radar não tem artigo novo a cada ciclo.
function FaixaArtigos({ onAbrir }: { onAbrir: (slug: string) => void }) {
  if (ARTIGOS.length === 0) return null;

  // Faixa discreta de "leia também": o Radar não tem artigo novo a cada ciclo.
  // Quando sair um lançamento do Hub no ciclo, o artigo mais novo volta a ganhar destaque.
  return (
    <section id="artigos" aria-labelledby="artigos-titulo" className="py-12 md:py-14 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <h2 id="artigos-titulo" className="text-xs font-bold uppercase tracking-[0.14em] text-gray-500 mb-4">
          Leia também · Artigos do Hub
        </h2>
        <ul className="space-y-3">
          {ARTIGOS.map(a => (
            <li key={a.slug}>
              <a
                href={`${window.location.pathname}?artigo=${a.slug}`}
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  onAbrir(a.slug);
                }}
                className="group flex items-center gap-4 md:gap-6 p-4 md:p-5 rounded-2xl border border-gray-200 bg-white transition-colors duration-150 hover:border-azul-600 hover:bg-azul-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600"
              >
                <img
                  src={a.capa}
                  alt=""
                  width={480}
                  height={272}
                  loading="lazy"
                  className="w-24 sm:w-32 md:w-44 h-auto shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-600 mb-1">
                    {a.categoria} · <time dateTime={a.dataISO}>{a.data}</time>
                  </p>
                  <h3 className="font-bold text-navy-900 leading-snug text-base md:text-lg text-balance">{a.titulo}</h3>
                  <p className="mt-1.5 text-sm text-azul-600 font-medium inline-flex items-center gap-1.5">
                    Ler o artigo
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                  </p>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── Blocos de texto do artigo ──

const H2 = ({ children }: { children: ReactNode }) => (
  <h2 className="text-2xl md:text-3xl font-bold text-navy-900 tracking-tight mt-14 mb-4 text-balance">{children}</h2>
);

const P = ({ children }: { children: ReactNode }) => (
  <p className="text-base md:text-[17px] leading-[1.75] text-gray-700 mb-5 text-pretty">{children}</p>
);

const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold text-gray-900">{children}</strong>;

const Item = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <li className="pl-1">
    <B>{titulo}</B> {children}
  </li>
);

function Figura({ children, legenda }: { children: ReactNode; legenda: string }) {
  return (
    <figure className="my-12 md:my-14">
      {children}
      <figcaption className="mt-3 text-sm text-gray-600 text-center max-w-[60ch] mx-auto text-pretty">{legenda}</figcaption>
    </figure>
  );
}

type VideoLancamento = NonNullable<Artigo['videoLancamento']>;

// Vídeo com som: nunca toca sozinho. Fica com o poster até a pessoa apertar o play
// e só baixa o arquivo nesse momento.
function VideoComControles({ video, className = '' }: { video: VideoLancamento; className?: string }) {
  return (
    <video
      controls
      preload="none"
      playsInline
      poster={video.poster}
      width={1280}
      height={720}
      aria-label={video.descricao}
      className={`w-full h-auto rounded-lg bg-black ${className}`}
    >
      <source src={video.mp4} type="video/mp4" />
      <source src={video.webm} type="video/webm" />
    </video>
  );
}

// GIF com controle: toca sozinho, a menos que a pessoa prefira menos movimento,
// e pode ser pausado a qualquer momento. Pausado, mostra um quadro estático.
function ImagemAnimada({
  mp4,
  webm,
  poster,
  alt,
  largura,
  altura,
  noTopo = false,
}: {
  mp4: string;
  webm: string;
  poster: string;
  alt: string;
  largura: number;
  altura: number;
  /** Vídeo do topo: carrega já e fica como foi gravado, sem borda nem sombra. */
  noTopo?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const caixaRef = useRef<HTMLDivElement>(null);
  // Intenção da pessoa: começa tocando, exceto com "reduzir movimento" ativado.
  const [tocando, setTocando] = useState(() => {
    try {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return true;
    }
  });
  const [visivel, setVisivel] = useState(false);

  // Só roda enquanto está na tela: poupa bateria e dados.
  useEffect(() => {
    const caixa = caixaRef.current;
    if (!caixa || typeof IntersectionObserver === 'undefined') {
      setVisivel(true);
      return;
    }
    const obs = new IntersectionObserver(([e]) => setVisivel(e.isIntersecting), { threshold: 0.25 });
    obs.observe(caixa);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (tocando && visivel) v.play().catch(() => {});
    else v.pause();
  }, [tocando, visivel]);

  return (
    <div ref={caixaRef} className="relative mx-auto" style={{ maxWidth: 640 }}>
      <video
        ref={videoRef}
        poster={poster}
        width={largura}
        height={altura}
        muted
        loop
        playsInline
        preload={noTopo ? 'auto' : 'metadata'}
        role="img"
        aria-label={alt}
        className={noTopo ? 'w-full h-auto' : 'w-full h-auto rounded-lg border border-gray-200 bg-white'}
      >
        <source src={mp4} type="video/mp4" />
        <source src={webm} type="video/webm" />
      </video>
      <button
        type="button"
        onClick={() => setTocando(t => !t)}
        className="absolute bottom-3 right-3 inline-flex items-center gap-2 h-11 px-4 rounded-full bg-navy-900/90 text-white text-xs font-medium backdrop-blur-sm transition-[background-color,scale] duration-150 hover:bg-navy-900 active:scale-96 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600"
      >
        {tocando ? <Pause className="w-3.5 h-3.5" aria-hidden="true" /> : <Play className="w-3.5 h-3.5" aria-hidden="true" />}
        {tocando ? 'Pausar animação' : 'Reproduzir animação'}
      </button>
    </div>
  );
}

const RESUMO: [string, string][] = [
  ['O que é', 'Um calendário com feriados e datas temáticas do estado do professor, lembretes pessoais e atalhos para criar atividades e planos de aula.'],
  ['O diferencial', 'Cards com dicas pedagógicas geradas por IA para cada data temática e formulários que já chegam preenchidos.'],
  ['Conectado', 'Integração com o Google Agenda, já que boa parte das redes públicas usa o e-mail profissional do Google.'],
  ['Feito em time', 'Marketing, o parceiro de tecnologia BeSolution e todo o Hub de IA, do produto aos testes.'],
  ['Pronto para evoluir', 'A entrega já nasceu com dados de uso sendo coletados.'],
];

const QUEM_FEZ: [string, string][] = [
  ['Marketing', 'A demanda, os cartazes com QR Code para as escolas e o alinhamento com a campanha.'],
  ['BeSolution', 'Desenvolvimento junto ao Hub de IA.'],
  ['Produto (PM)', 'Visão de escala da entrega, alinhamentos de negócio e priorização.'],
  ['UX/UI Design', 'Fluxos, telas e comportamentos do calendário, dos cards e da integração com o Google Agenda.'],
  ['Content Design', 'Vocabulário, mensagens, estruturas de texto para a IA e as primeiras diretrizes de escrita do FTD com Você.'],
  ['Desenvolvimento', 'Calendário, integração com a API de datas e com o Google Agenda.'],
  ['QA e testes', 'Garantia de qualidade antes de ir para o ar.'],
  ['Engenharia de dados', 'Tagueamento para acompanhar o uso desde o primeiro dia.'],
];

// ── Página do artigo ──

export function ArtigoPagina({ artigo, onBack }: { artigo: Artigo; onBack: () => void }) {
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const anterior = document.title;
    document.title = `${artigo.titulo} · Radar`;
    return () => {
      document.title = anterior;
    };
  }, [artigo.titulo]);

  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(false), 2500);
    return () => clearTimeout(t);
  }, [copiado]);

  const copiarLink = async () => {
    try {
      await navigator.clipboard.writeText(enderecoDoArtigo(artigo.slug));
      setCopiado(true);
    } catch {
      // Sem permissão para a área de transferência: o endereço continua na barra do navegador.
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img src={radarIcone} alt="Radar" className="h-9 w-auto shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Artigos do Hub</p>
              <p className="text-sm font-bold text-azul-600 leading-tight truncate">{artigo.categoria}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={copiarLink}
              className="hidden sm:inline-flex items-center gap-1.5 h-11 px-3 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600"
            >
              {copiado ? <Check className="w-4 h-4" aria-hidden="true" /> : <Link2 className="w-4 h-4" aria-hidden="true" />}
              {copiado ? 'Link copiado' : 'Copiar link'}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 h-11 px-4 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Voltar ao Radar
            </button>
          </div>
        </div>
        <span role="status" aria-live="polite" className="sr-only">
          {copiado ? 'Link do artigo copiado' : ''}
        </span>
      </header>

      <main>
        <article>
          <section className="pt-14 md:pt-20 pb-10 px-6 bg-white">
            <div className="max-w-3xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-azul-600 mb-5">
                {artigo.categoria}
              </p>
              <h1 className="text-3xl md:text-5xl text-navy-900 font-bold leading-[1.15] tracking-tight mb-6 text-balance">
                {artigo.titulo}
              </h1>
              <MetaDoArtigo artigo={artigo} />
            </div>
            <div className="max-w-3xl mx-auto mt-10">
              <ImagemAnimada
                mp4={artigo.videoTopo.mp4}
                webm={artigo.videoTopo.webm}
                poster={artigo.posterTopo}
                alt="Animação do Calendário do FTD com Você mostrando a responsividade: a visão Mês de novembro de 2026, depois as visões Dia e Semana, e por fim a versão para celular."
                largura={1280}
                altura={725}
                noTopo
              />
            </div>
          </section>

          <div className="px-6 pb-20">
            <div className="max-w-[44rem] mx-auto">
              <P>
                Em cerca de 40 dias, o Hub de IA colocou no ar o <B>Calendário do FTD com Você</B>, uma ferramenta para o professor da
                rede pública organizar o ano letivo de 2027. O que já estava no planejamento e foi antecipado com o marketing virou uma
                entrega que usa dados, conteúdo e inteligência artificial para personalizar a experiência de cada professor.
              </P>

              {artigo.videoLancamento && (
                <Figura
                  legenda={`Vídeo de lançamento do Calendário do FTD com Você (${artigo.videoLancamento.duracao}, com som). Toca só quando você aperta o play.`}
                >
                  <VideoComControles video={artigo.videoLancamento} />
                </Figura>
              )}

              <dl className="my-10 border-t border-gray-200">
                {RESUMO.map(([rotulo, texto]) => (
                  <div key={rotulo} className="grid gap-1 py-4 border-b border-gray-200 sm:grid-cols-[9.5rem_1fr] sm:gap-8">
                    <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 sm:pt-1.5">{rotulo}</dt>
                    <dd className="text-base md:text-[17px] leading-relaxed text-gray-800 text-pretty">{texto}</dd>
                  </div>
                ))}
              </dl>

              <H2>O ponto de partida</H2>
              <P>
                O calendário já estava no nosso planejamento. Quando o marketing trouxe a demanda de oferecer ao professor da rede
                pública um calendário para o início do ano letivo, dentro do FTD com Você, antecipamos a entrega e seguimos uma
                estratégia mais personalizada. O marketing produziu cartazes para as escolas com um QR Code que leva o professor direto
                para a plataforma.
              </P>
              <P>
                O objetivo ia além da organização. O calendário deveria fortalecer o uso dos materiais FTD e agregar valor a eles. E
                também apoiar os consultores como ferramenta de conversão na próxima campanha do PNLD, mostrando o quanto a FTD é
                comprometida com a educação e com a qualidade dos seus materiais.
              </P>
              <P>
                Em vez de tratar a entrega como uma peça isolada, o time se perguntou:{' '}
                <B>como usar esse calendário para escalar e evoluir a plataforma?</B>
              </P>

              <H2>Mais que um calendário</H2>
              <P>
                O calendário virou uma porta de entrada para as ferramentas que o FTD com Você já oferece: criar atividades, planos de
                aula e atividades adaptadas a diferentes perfis de aprendizagem.
              </P>
              <ul className="list-disc space-y-3 pl-6 mb-5 text-base md:text-[17px] leading-[1.75] text-gray-700 marker:text-azul-600">
                <Item titulo="Categorias claras.">
                  Feriados, datas temáticas e lembretes convivem no mesmo lugar, cada um com sua cor e seu ícone.
                </Item>
                <Item titulo="Planejamento nos dois sentidos.">
                  Do dia no calendário, o professor cria uma atividade ou um plano de aula, ou adiciona um material que já fez. E o
                  caminho inverso também funciona: quem cria pela página Criar plano de aula pode adicionar o resultado direto ao dia.
                </Item>
                <Item titulo="Conectado ao Google Agenda.">
                  Boa parte das redes públicas usa o domínio Google no e-mail profissional fornecido pelas secretarias de educação. Com
                  o Google como parceiro, o professor conecta a conta profissional, recebe notificações e consulta o calendário pelo
                  próprio celular.
                </Item>
              </ul>

              <Figura legenda="Visão Mês: feriados, data temática, lembrete e atividades no mesmo calendário, e a conta do Google Agenda sendo conectada, com os compromissos aparecendo também lá.">
                <ImagemAnimada
                  mp4={mesMp4}
                  webm={mesWebm}
                  poster={mesPoster}
                  largura={1280}
                  altura={794}
                  alt="Animação do calendário na visão Mês de outubro de 2026, com um feriado, uma data temática, um lembrete e duas atividades. O professor conecta o Google Agenda, e os compromissos aparecem no painel do Google Agenda."
                />
              </Figura>

              <H2>O diferencial: personalização</H2>
              <P>O ponto-chave da entrega foi fazer o calendário parecer feito para cada professor. Funciona assim:</P>
              <ol className="list-decimal space-y-3 pl-6 mb-5 text-base md:text-[17px] leading-[1.75] text-gray-700 marker:font-semibold marker:text-azul-600">
                <Item titulo="Datas do estado do professor.">
                  Uma API identifica o estado informado no perfil e traz os feriados e as datas temáticas daquele estado.
                </Item>
                <Item titulo="Uma dica para cada data.">
                  Em cada data temática, um card dinâmico explica o que a data significa e sugere o que fazer com a turma. O texto é
                  gerado por IA a partir de estruturas definidas pelo time de conteúdo, para manter o tom e a qualidade.
                </Item>
                <Item titulo="Do card à criação em um clique.">
                  Ao escolher criar uma atividade ou um plano de aula sobre a data, o professor chega ao formulário com o tema e a ideia
                  já preenchidos.
                </Item>
                <Item titulo="O professor decide.">
                  Tudo pode ser editado antes de gerar. A IA dá o ponto de partida; o planejamento continua sendo do professor.
                </Item>
              </ol>

              <Figura legenda="Visão Dia: o card da data temática, com os atalhos para criar uma atividade ou um plano de aula sobre a data, e um lembrete sendo adicionado.">
                <ImagemAnimada
                  mp4={diaMp4}
                  webm={diaWebm}
                  poster={diaPoster}
                  largura={1280}
                  altura={929}
                  alt="Animação da visão Dia do calendário, quinta-feira, 15 de outubro. Um card da data temática Dia do Professor traz uma dica e dois botões, criar atividade sobre a data e criar plano de aula sobre a data. O professor adiciona um lembrete, e o material do dia aparece abaixo."
                />
              </Figura>

              <H2>Quem fez acontecer</H2>
              <P>
                Em cerca de 40 dias, o time passou por alinhamentos de negócio e técnicos, refinamentos, design, conteúdo,
                desenvolvimento e testes, com o marketing junto em cada etapa.
              </P>

              <div className="my-10 overflow-x-auto">
                <table className="w-full text-left text-[15px] leading-relaxed">
                  <caption className="sr-only">Quem participou da entrega e o que trouxe</caption>
                  <thead className="border-b border-gray-300">
                    <tr>
                      <th scope="col" className="py-3 pr-6 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 w-[34%]">
                        Quem
                      </th>
                      <th scope="col" className="py-3 text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">
                        O que trouxe para a entrega
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {QUEM_FEZ.map(([quem, trouxe]) => (
                      <tr key={quem}>
                        <th scope="row" className="py-4 pr-6 font-medium text-gray-900 align-top">
                          {quem}
                        </th>
                        <td className="py-4 text-gray-700 align-top">{trouxe}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <H2>Dados para evoluir</H2>
              <P>
                A entrega já nasceu medida. Com o tagueamento feito pela engenharia de dados, o time acompanha como os professores usam
                o calendário e decide os próximos passos a partir do uso real, e não de suposições.
              </P>

              <Figura legenda="Apresentação do calendário a um grupo de professores. Na mensagem, quem apresentou conta que um professor criou uma atividade na hora e a deixou salva para trabalhar na segunda.">
                <img
                  src={formacaoCalendario}
                  alt="Professores sentados em mesas em U numa sala de formação, sorrindo para a câmera de uma selfie, com uma tela ao fundo mostrando o calendário. Sobre a foto, uma mensagem de WhatsApp: Apresentei aqui, e está muito funcional. O professor criou uma atividade e já deixou salvo para ele trabalhar na segunda."
                  width={1200}
                  height={900}
                  loading="lazy"
                  className="w-full h-auto rounded-lg border border-gray-200"
                />
              </Figura>

              <P>
                O calendário mostra o caminho que a FTD vem construindo na educação digital:{' '}
                <B>personalização e inteligência artificial como apoio ao professor</B>, sempre a serviço dos materiais FTD e da escola
                pública.
              </P>
            </div>
          </div>
        </article>
      </main>

      <footer className="bg-navy-900 text-white">
        <div className="max-w-3xl mx-auto px-6 py-12 text-center">
          <img src={hubLogoClaro} alt="Hub de IA, Produto e Experiência" className="h-9 w-auto mx-auto mb-5 opacity-90" />
          <p className="text-white/70 text-xs mb-6">Artigos do Hub de IA</p>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white text-navy-900 text-sm font-semibold transition-[background-color,scale] duration-150 hover:bg-azul-50 active:scale-96 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Voltar ao Radar
          </button>
        </div>
      </footer>
    </div>
  );
}

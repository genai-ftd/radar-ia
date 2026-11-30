import { useState, useEffect, useRef, useLayoutEffect, Children, isValidElement, type ReactNode } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  Brain,
  GraduationCap,
  Shield,
  Users,
  TrendingUp,
  Lightbulb,
  BookOpen,
  Award,
  Target,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Calendar,
  FileText,
  Zap,
  AlertCircle,
  CheckCircle,
  TrendingDown,
  BarChart3,
  Globe,
  ArrowLeft,
  Library,
  Check,
  LayoutList,
  SlidersHorizontal
} from 'lucide-react';
import radarLogo from '../imports/radar-logo.png';
import radarLogoClaro from '../imports/radar-logo-claro.png';
import radarIcone from '../imports/radar-icone.png';
import radarIconeClaro from '../imports/radar-icone-claro.png';
import hubLogo from '../imports/hub-logo.png';
import hubLogoClaro from '../imports/hub-logo-claro.png';
import castitoExperts from '../imports/castito-experts.webp';
import { ARTIGOS, ArtigoPagina, ChamadaArtigos, slugDoArtigoNaUrl } from './Artigos';

type ModoLeitura = 'executiva' | 'completa';

// Fonte única de verdade das seções da edição.
// `executiva: true` = permanece visível na Leitura executiva.
const SECOES = [
  { id: 'insight', label: 'Insight', executiva: true },
  { id: 'artigos', label: 'Artigos', executiva: true },
  { id: 'resumo', label: 'Resumo', executiva: true },
  { id: 'movimentos', label: 'Sinais', executiva: false },
  { id: 'ausencias', label: 'Ausências', executiva: false },
  { id: 'recorrentes', label: 'Recorrentes', executiva: false },
  { id: 'concorrencia', label: 'Concorrência', executiva: false },
  { id: 'benchmarks', label: 'Benchmarks', executiva: false },
  { id: 'aceleradores', label: 'Aceleradores', executiva: false },
  { id: 'experts', label: 'Experts', executiva: false },
  { id: 'analise', label: 'Análise', executiva: false },
  { id: 'hype', label: 'Hype', executiva: false },
  { id: 'oportunidades', label: 'Oportunidades', executiva: true },
  { id: 'edicoes', label: 'Arquivo', executiva: true },
];

type View = 'main' | 'edicao-abril-2026' | 'edicao-maio-2026' | 'edicao-junho-2026' | 'edicao-junho-2026-b' | 'edicao-julho-2026' | 'edicao-agosto-2026' | 'edicao-agosto-2026-b' | 'edicao-setembro-2026' | 'edicao-setembro-2026-b' | 'edicao-outubro-2026' | 'edicao-novembro-2026';

// Cartões do arquivo, da edição mais recente para a mais antiga.
// Paginação do arquivo: seis edições por página, da mais recente à mais antiga.
const POR_PAGINA_ARQUIVO = 6;

// Números a mostrar na paginação. Com até 7 páginas, todos; acima disso, a
// primeira, a última e as vizinhas da atual, com reticências nos saltos.
function paginasVisiveis(atual: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const meio = [atual - 1, atual, atual + 1].filter(p => p > 1 && p < total);
  const lista: (number | '…')[] = [1];
  if (meio[0] > 2) lista.push('…');
  lista.push(...meio);
  if (meio[meio.length - 1] < total - 1) lista.push('…');
  lista.push(total);
  return lista;
}

const ARQUIVO: { rotulo: string; titulo: string; resumo: string; view: View }[] = [
  {
    rotulo: "Novembro de 2026 · Edição #14",
    titulo: "A IA não vai mais chegar ligada à escola: agora é a escola que decide ligar",
    resumo: "O Google anunciou a IA desligada por padrão para alunos, redes de Maryland correram para ter política de IA, e um tutor revisado por professores empatou com o humano na aula sem mudar a prova.",
    view: "edicao-novembro-2026",
  },
  {
    rotulo: "Outubro de 2026 · Edição #13",
    titulo: "A IA na escola está saindo da mão do aluno e indo para a mão do professor",
    resumo: "O MEC deve liberar a correção por IA com a nota do professor, redes e governos restringiram o uso pelo aluno, e um ensaio mediu nota menor quando o tutor foi só oferecido.",
    view: "edicao-outubro-2026",
  },
  {
    rotulo: "Setembro de 2026 · Edição #12",
    titulo: "A IA só ensina quando faz o aluno pensar em vez de dar a resposta",
    resumo: "Ensaios com tutores de IA mediram ganho pequeno, e só com o desenho certo; um modelo aberto barato empatou com a tutoria humana. A disputa passou do modelo para o desenho pedagógico.",
    view: "edicao-setembro-2026-b",
  },
  {
    rotulo: "Setembro de 2026 · Edição #11",
    titulo: "A regra saiu, e ela não proíbe a IA: proíbe delegar a decisão sobre o aluno",
    resumo: "O CNE aprovou as diretrizes em 1º de setembro e Nova York suspendeu IA generativa até o 8º ano no dia seguinte. A régua passou a ser quem assina a decisão.",
    view: "edicao-setembro-2026",
  },
  {
    rotulo: "Agosto de 2026 · Edição #10",
    titulo: "A mediação pedagógica deixou de ser reserva de valor e virou default da plataforma",
    resumo: "A evidência nomeou o comportamento que prejudica e a OpenAI embutiu o antídoto no produto. Mediar genericamente virou commodity em três semanas.",
    view: "edicao-agosto-2026-b",
  },
  {
    rotulo: "Agosto de 2026 · Edição #09",
    titulo: "A home virou o produto: a disputa saiu do conteúdo e foi para a camada que decide",
    resumo: "Classroom reconstrói a home por papel para 150M de usuários, Coursera aposta US$ 100 mi contra o próprio catálogo e o MEC institui o EducaLab.",
    view: "edicao-agosto-2026",
  },
  {
    rotulo: "Julho de 2026 · Edição #08",
    titulo: "A era dos anúncios acabou: consolidação — quem não constrói capacidade, compra",
    resumo: "Cogna vai a 90% do Educbank, Teachy faz o 1º M&A de IA em educação da AL, Khan admite 15% de uso e Anthropic lança o Claude for Teachers.",
    view: "edicao-julho-2026",
  },
  {
    rotulo: "Junho de 2026 · Edição #07",
    titulo: "O Gemini entrou direto no ENEM: a batalha é pelo estudante dentro do exame",
    resumo: "Google anuncia simulados gratuitos do ENEM com a Akira Enem, CNE encerra consulta pública e a disputa migra do produto para o canal de distribuição.",
    view: "edicao-junho-2026-b",
  },
  {
    rotulo: "Junho de 2026",
    titulo: "O Brasil no ponto de inflexão: IA virou objeto de regulação, capital e escala",
    resumo: "CNE aprova semáforo de riscos, BNDES injeta R$ 300M na Positivo e Plurall IA gera 26 mil PEIs em 3 meses.",
    view: "edicao-junho-2026",
  },
  {
    rotulo: "Maio de 2026",
    titulo: "A próxima disputa não será pela melhor funcionalidade",
    resumo: "Mercado migra de features isoladas para ecossistemas integrados. CNE regulamenta, Moderna Core e Positivo+AWS definem novo benchmark.",
    view: "edicao-maio-2026",
  },
  {
    rotulo: "Abril de 2026",
    titulo: "MEC abre sandbox para testar IA na educação",
    resumo: "Análise sobre ambiente de experimentação para avaliar soluções educacionais com IA e antecipação de critérios de validação no setor.",
    view: "edicao-abril-2026",
  },
];

// ─── Edição Abril 2026 (arquivo) ────────────────────────────────────────────
function EdicaoAbril2026({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Abril de 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Abril de 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              O MEC abre sandbox de IA para educação básica:<br />
              <span className="text-azul-600">quem molda os critérios, molda o próximo PNLD</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              O Ministério da Educação abriu um ambiente de experimentação controlado para soluções de IA, avaliando por inovação, escalabilidade e governança ética — sinalizando os critérios que guiarão contratos públicos.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Principais <span className="text-azul-600">Implicações</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "MEC abre sandbox regulatório para IA na educação básica", desc: "Players que participam ganham vantagem direta no PNLD futuro e contratos públicos. Critérios: inovação + escalabilidade + governança ética — requisitos de entrada, não diferenciais.", cor: "border-azul-600" },
                { titulo: "CNE forma comissão especial para diretrizes de IA (básica e superior)", desc: "Regulação virá no 2º semestre de 2026 — janela de 6 meses para adequação. Empresas sem governança auditável terão barreira de entrada no mercado público.", cor: "border-rosa-600" },
                { titulo: "BNCC Computação torna IA curricular em todas as escolas em 2026", desc: "Demanda estrutural criada por lei — não depende de adoção voluntária. Janela de 12–18 meses antes de commodity. Diferencial: formação docente integrada.", cor: "border-rosa-600" },
                { titulo: "Arco/Geekie consolida Teacher Assistant com OpenAI", desc: "Primeiro player BR com IA generativa integrada ao fluxo pedagógico. Cria pressão sobre concorrentes — Plurall/SOMOS precisam acelerar integração.", cor: "border-azul-600" },
                { titulo: "MEC lança curso 'IA na prática docente' e plataforma MEC Idiomas com tutor IA", desc: "Estado forma professores para IA antes que o mercado o faça. Cria expectativa docente que plataformas privadas precisam igualar ou superar.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Principais movimentos */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Principais Movimentos</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Movimentos <span className="text-azul-600">de Abril</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "MEC Sandbox de IA: ambiente regulatório aberto", desc: "O Ministério da Educação abriu inscrições para sandbox regulatório avaliando soluções de IA por inovação, escalabilidade e governança ética. Publicação do documento orientador 'IA na Educação Básica'.", impacto: "Empresas que participarem moldam os critérios que valerão nos próximos ciclos do PNLD. É uma janela que se fecha em 12–18 meses.", cor: "from-azul-600 to-azul-700" },
                { num: "02", titulo: "BNCC Computação: IA obrigatória em todas as escolas em 2026", desc: "A partir de 2026, a BNCC Computação passa a ser obrigatória em todas as escolas brasileiras, tornando o trabalho com IA parte estruturada do currículo.", impacto: "Janela de 12–18 meses para sistemas de ensino sem solução de IA curricular. Quem chegar primeiro com formação + ferramenta integradas captura o mercado.", cor: "from-azul-700 to-azul-800" },
                { num: "03", titulo: "Arco/Geekie + OpenAI: Teacher Assistant em expansão", desc: "A Arco Educação reporta avanços na parceria com OpenAI anunciada em 2024. O Teacher Assistant, que gera planos pedagógicos personalizados para alunos com deficiência, está em expansão.", impacto: "Primeiro grande player BR com IA generativa no fluxo pedagógico. Cria pressão sobre Plurall/SOMOS para acelerarem suas próprias integrações.", cor: "from-azul-500 to-azul-600" },
                { num: "04", titulo: "MEC lança curso de IA para docentes e plataforma de idiomas com IA", desc: "Curso 'IA na prática docente' disponível na Plataforma Mais Professores. Lançamento da MEC Idiomas com tutor de IA que corrige pronúncia e permite prática de conversação.", impacto: "Estado formando professores para IA cria expectativa docente que plataformas privadas precisarão igualar ou superar.", cor: "from-azul-600 to-lilas-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Impacto estratégico</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    O MEC não abriu só um sandbox — abriu o processo de definição dos critérios do próximo PNLD. Quem participa agora molda as regras que valerão para todos depois.
                  </p>
                  <p className="text-white/70 text-sm">
                    Governança ética, escalabilidade e inovação deixaram de ser diferenciais opcionais e viraram requisitos de entrada no mercado público de educação.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades de produto */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Entrar no MEC Sandbox — janela fechando", desc: "Submeter solução com foco em governança ética e escalabilidade. Critérios explícitos: inovação + escalabilidade + governança. Posicionamento privilegiado em contratos públicos e PNLD futuros.", destaque: true },
                { titulo: "Formação docente integrada à ferramenta", desc: "BNCC Computação obrigatória em 2026 cria demanda estrutural. Produto que ensina o professor enquanto ele usa — não em curso separado — tem adoção comprovada e retenção alta.", destaque: true },
                { titulo: "IA com dado longitudinal do aluno", desc: "Ferramentas genéricas não têm histórico. As soluções dos grupos educacionais têm — mas não estão usando. Conectar IA ao histórico real cria diferenciação que nenhuma big tech consegue replicar.", destaque: false },
                { titulo: "Governança auditável para compliance CNE", desc: "CNE publicará diretrizes no 2º semestre de 2026. Produto que entrega rastreabilidade + log auditável + relatório para gestor vira requisito de entrada no mercado público regulado.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Abril de 2026</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function EdicaoMaio2026({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Maio de 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Maio de 2026
            </div>

            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>

            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              A próxima disputa da IA na educação não será pela melhor{" "}
              <span className="text-azul-600">funcionalidade</span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              O mercado migra de features isoladas para ecossistemas operacionais integrados —
              CNE regulamenta, Moderna Core e Positivo+AWS definem o novo benchmark.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Principais <span className="text-azul-600">Implicações</span>
            </h2>

            <div className="space-y-4">
              {[
                {
                  titulo: "CNE regulamenta uso de IA na educação",
                  desc: "Nova regulamentação institucionaliza a IA como parte da operação escolar — governança, rastreabilidade e transparência tornam-se diferenciais competitivos.",
                  cor: "border-rosa-600"
                },
                {
                  titulo: "Ecossistemas integrados definem o novo benchmark",
                  desc: "Moderna Core e Positivo+AWS sinalizam: a competição migrou de features isoladas para jornadas completas — conteúdo + analytics + IA + acompanhamento.",
                  cor: "border-azul-600"
                },
                {
                  titulo: "Analytics operacional ganha força",
                  desc: "Plurall 2026 e outros players apostam em dados que viram ação pedagógica — IA prescritiva supera IA descritiva.",
                  cor: "border-rosa-600"
                },
                {
                  titulo: "Consolidação via M&A acelera",
                  desc: "Árvore adquire Typper — mercado entra em fase de concentração e fortalecimento de ecossistemas. Integração e interoperabilidade tornam-se críticas.",
                  cor: "border-azul-600"
                }
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Principais movimentos */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Principais Movimentos</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Movimentos <span className="text-azul-600">de Maio</span>
            </h2>

            <div className="grid md:grid-cols-2 gap-5">
              {[
                {
                  num: "01",
                  titulo: "Moderna Core: ecossistema integrado",
                  desc: "Plataforma completa combinando conteúdo, IA, analytics e acompanhamento — novo benchmark do setor educacional.",
                  cor: "from-azul-600 to-azul-700"
                },
                {
                  num: "02",
                  titulo: "Positivo + AWS: IA generativa em escala",
                  desc: "Parceria traz infraestrutura enterprise e capacidade técnica robusta para IA generativa no ambiente educacional.",
                  cor: "from-ambar-500 to-ambar-600"
                },
                {
                  num: "03",
                  titulo: "Plurall 2026: analytics operacional",
                  desc: "SOMOS Educação aposta em inteligência pedagógica acionável — dados virando recomendações práticas para professores.",
                  cor: "from-lilas-500 to-lilas-600"
                },
                {
                  num: "04",
                  titulo: "Árvore adquire Typper",
                  desc: "Primeira grande aquisição EdTech do ciclo — mercado entra em fase de consolidação e fortalecimento de plataformas proprietárias.",
                  cor: "from-azul-700 to-azul-800"
                }
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    A vantagem competitiva migrou de "ter IA" para "ter IA operacional integrada
                    ao ecossistema educacional" — features isoladas perdem valor,
                    plataformas completas ganham mercado.
                  </p>
                  <p className="text-white/70 text-sm">
                    Quem conectar conteúdo + analytics + IA + formação docente numa jornada única define o padrão.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades de produto */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              {[
                {
                  titulo: "Copiloto docente integrado",
                  desc: "IA que assiste o professor em planejamento, adaptação de conteúdo e acompanhamento, conectada ao ecossistema.",
                  destaque: true
                },
                {
                  titulo: "Analytics pedagógico acionável",
                  desc: "Transformar dados em recomendações práticas para intervenção pedagógica — sair do dashboard para a ação.",
                  destaque: true
                },
                {
                  titulo: "Telemetria de aprendizagem",
                  desc: "Rastrear jornada do aluno com granularidade para personalização real e evidências de impacto.",
                  destaque: false
                },
                {
                  titulo: "Integração de jornada completa",
                  desc: "IA que conecta diagnóstico → intervenção → acompanhamento → avaliação numa experiência unificada.",
                  destaque: false
                }
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Maio de 2026</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Edição Junho 2026 (arquivo) ────────────────────────────────────────────
function EdicaoJunho2026({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Junho de 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Junho de 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              O Brasil chegou ao ponto de inflexão:<br />
              <span className="text-azul-600">IA na educação virou objeto de regulação, capital e escala</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              CNE aprovou diretrizes com semáforo de riscos, BNDES injetou R$ 300M na Positivo e Plurall IA gerou 26 mil PEIs em 3 meses. O mercado não discute mais se — disputa quem chega primeiro.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Principais <span className="text-azul-600">Implicações</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "CNE aprova semáforo de riscos para IA (mai/2026)", desc: "Compliance vira requisito de entrada — não diferencial opcional. Produtos sem governança auditável perdem acesso ao mercado público regulado.", cor: "border-azul-600" },
                { titulo: "BNDES injeta R$ 300M na Positivo para IA + plataforma MARIA com GPT", desc: "Capital institucional valida o setor — modelo replicável por outros grupos. Vertical integrada (hardware + software + IA própria) cria vantagem estrutural.", cor: "border-rosa-600" },
                { titulo: "Moderna relança Aprova Brasil com IA para 800k alunos e SAEB (mai/2026)", desc: "Defesa de base instalada com upgrade tecnológico — produto com 15 anos ganha nova vida. Integrar conteúdo + avaliação SAEB + IA + analytics num único produto é o novo benchmark público.", cor: "border-rosa-600" },
                { titulo: "Google + UNICEF entram no mercado público BR com Gemini e NotebookLM (mai/2026)", desc: "Big tech contorna ausência de conteúdo BR via parceria institucional multilateral. Resposta não é produto melhor — é relacionamento mais profundo com redes e secretarias.", cor: "border-azul-600" },
                { titulo: "Plurall IA: 26 mil PEIs gerados, 2 mil escolas ativas em 3 meses", desc: "Primeira prova de escala real de IA no ensino formal brasileiro. PEI automatizado deixou de ser hipótese — é demanda comprovada e mercado aberto.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Principais movimentos */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Principais Movimentos</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Movimentos <span className="text-azul-600">de Junho</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "CNE aprova diretrizes com semáforo de riscos para IA", desc: "CNE aprovou parecer que classifica tecnologias por risco: proibiu vigilância emocional e perfilização psicológica; exige supervisão humana em correção automatizada.", impacto: "Compliance vira requisito de entrada no mercado público. Produto sem governança auditável perde acesso a contratos regulados.", cor: "from-azul-600 to-azul-700" },
                { num: "02", titulo: "BNDES injeta R$ 300M na Positivo — plataforma MARIA integra GPT", desc: "Positivo fechou financiamento de até R$ 300M com BNDES para Plano de Inovação 2026–2028, incluindo MARIA, assistente de IA que monta planos de estudo personalizados.", impacto: "Vertical integrada (hardware + software + IA própria) cria vantagem estrutural difícil de replicar por players apenas de software.", cor: "from-azul-700 to-azul-800" },
                { num: "03", titulo: "Moderna relança Aprova Brasil com IA para 800k alunos", desc: "Soluções Moderna lançou nova versão do Aprova Brasil com monitoramento em tempo real, análise de performance no SAEB e intervenção pedagógica baseada em IA.", impacto: "Produto de 15 anos ganhou nova vida com IA integrada. Benchmark: conteúdo + SAEB + analytics em plataforma única.", cor: "from-azul-500 to-azul-600" },
                { num: "04", titulo: "Google + UNICEF parceria 3 anos no Brasil", desc: "Parceria trienal anuncia uso de Gemini e NotebookLM em escolas públicas brasileiras. Google.org destina R$ 5M para expandir programa Experience AI no Brasil.", impacto: "Big tech contorna ausência de conteúdo brasileiro via parceria institucional multilateral — canal de distribuição diferente dos players privados.", cor: "from-azul-600 to-lilas-600" },
                { num: "05", titulo: "Plurall IA: 26 mil PEIs gerados em 3 meses", desc: "Em 3 meses de uso, mais de 2 mil escolas criaram pelo menos um PEI na plataforma Plurall IA, com 26 mil conteúdos adaptados gerados. Predição por IA prevista para 2026.", impacto: "Primeira prova de escala real de IA no ensino formal brasileiro. PEI automatizado saiu de hipótese para demanda comprovada.", cor: "from-azul-600 to-azul-700" },
                { num: "06", titulo: "Bett Brasil 2026: 65 mil visitantes, +40% vs 2025", desc: "Maior edição da história do evento com lançamentos de Somos, Moderna, Super Professor, SoftBank Robotics (Léia) e relatório OCDE em português.", impacto: "Mercado saiu do discurso para o produto. Volume de lançamentos indica corrida por posicionamento antes da regulação final do CNE.", cor: "from-azul-700 to-azul-800" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Impacto estratégico</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    O Brasil saiu do "se" e entrou no "quem chega primeiro". Regulação aprovada, capital institucional injetado, escala comprovada — o mercado entrou em fase de corrida por posicionamento.
                  </p>
                  <p className="text-white/70 text-sm">
                    Quem conectar compliance + dado longitudinal + IA prescritiva numa jornada única define o padrão do próximo ciclo educacional.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades de produto */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "PEI automatizado com IA para inclusão", desc: "Plurall IA provou a escala — 26 mil PEIs em 3 meses. Com 5,1M de alunos com deficiência no Brasil e menos de 30% com PEI adequado, a oportunidade é enorme e urgente.", destaque: true },
                { titulo: "Governança auditável para compliance CNE", desc: "CNE definiu o semáforo. Produto que entrega rastreabilidade de decisões de IA + log auditável + relatório para gestor vira requisito de entrada no mercado público regulado.", destaque: true },
                { titulo: "Analytics prescritivo com dado SAEB", desc: "Moderna Aprova Brasil mostrou o modelo: SAEB + recomendação pedagógica + IA. Oportunidade para plataformas com dado de desempenho conectar performance com intervenção.", destaque: false },
                { titulo: "Produto de formação docente integrada à ferramenta", desc: "79% dos professores não sabem ensinar com IA. Produto que treina o professor enquanto ele usa — não em curso separado — tem retenção comprovada e diferenciação durável.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Junho de 2026</p>
          </div>
        </div>
      </footer>
    </div>
  );
}


// ─── Edição Junho 2026 · #07 — 2ª quinzena (arquivo) ────────────────────────
function EdicaoJunho2026B({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Junho de 2026 · Ed. #07</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Edição #07 · 08 – 19 Jun 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              O Gemini entrou direto no ENEM:<br />
              <span className="text-azul-600">a batalha agora é pelo estudante brasileiro dentro do exame mais disputado do país</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              O Google anunciou simulados gratuitos do ENEM no Gemini, desenvolvidos com a Akira Enem, enquanto o CNE encerrava a consulta pública sobre IA na educação. O campo de batalha migrou do produto para o canal de distribuição.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Principais <span className="text-azul-600">Implicações</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "Big techs passaram a competir diretamente pela distribuição educacional", desc: "Simulado ENEM gratuito no Gemini (parceria com Akira Enem) é o primeiro produto de IA do Google desenhado para o contexto brasileiro — canal direto a 10M+ de vestibulandos, sem passar pela escola.", cor: "border-azul-600" },
                { titulo: "Regulação de IA entrou em fase prática", desc: "CNE encerrou consulta pública sobre as diretrizes: proibição de vigilância emocional e supervisão humana obrigatória em correção automatizada. Compliance virou requisito de entrada.", cor: "border-rosa-600" },
                { titulo: "Gratuidade virou estratégia de aquisição em escala", desc: "Google Summit gratuito para professores, MEC Idiomas gratuito (212k usuários em dias), Khan Academy gratuito até 2027 — zero cost como canal de adoção antes de monetizar.", cor: "border-rosa-600" },
                { titulo: "O diferencial migrou do conteúdo para o dado de aprendizagem", desc: "Gemini tem alcance, mas não tem histórico do aluno. Quem tem o dado longitudinal tem o ativo que a big tech não copia.", cor: "border-azul-600" },
                { titulo: "Coordenador pedagógico emergiu como buyer estratégico", desc: "Geekie lançou a Ultravisão da Coordenação — dado consolidado de turma em tempo real. Coordenador renova contrato e influencia a compra do próximo ciclo.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Principais movimentos */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Principais Movimentos</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Movimentos da <span className="text-azul-600">Quinzena</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "Gemini lança simulados gratuitos do ENEM com a Akira Enem", desc: "Anunciado no Google for Brasil (10/jun): testes completos ou por área, diagnóstico detalhado e plano de estudos personalizado, gratuitos no app Gemini.", impacto: "Canal direto a 10M+ vestibulandos sem passar por escola ou sistema de ensino. Ameaça específica a preparatórios.", cor: "from-azul-600 to-azul-700" },
                { num: "02", titulo: "CNE encerra consulta pública sobre IA na Educação", desc: "Consulta via Brasil Participativo (18/mai–14/jun) colheu contribuições sobre as diretrizes de IA na educação básica e superior antes da fase final.", impacto: "Quem participou tem argumento técnico de alinhamento regulatório. Compliance virou moat, não custo.", cor: "from-azul-700 to-azul-800" },
                { num: "03", titulo: "MEC Idiomas: 212 mil usuários em dias com tutor de IA gratuito", desc: "Plataforma pública de inglês e espanhol (A1–C2) com agente de IA para dúvidas e conversação, em app e web.", impacto: "Estado entregando IA de qualidade gratuita cria benchmark público difícil de bater por preço. Diferencial privado: personalização e dado longitudinal.", cor: "from-azul-500 to-azul-600" },
                { num: "04", titulo: "Geekie One lança Ultravisão da Coordenação", desc: "Tela de gestão com dados consolidados de alunos, turmas e professores em tempo real, específica para coordenadores pedagógicos.", impacto: "Coordenador como buyer estratégico: produto que o serve cria retenção que ferramenta de aluno não cria.", cor: "from-azul-600 to-lilas-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Impacto estratégico</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    O Google não entrou na educação pela porta da escola — entrou pela porta do vestibulando. Quem tem canal direto ao aluno não precisa convencer a escola.
                  </p>
                  <p className="text-white/70 text-sm">
                    Para players BR, o diferencial deixou de ser funcionalidade — é o dado do aluno que a big tech não tem.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades de produto */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Simulado adaptativo com histórico longitudinal", desc: "Big tech tem alcance; plataforma que combina banco ENEM + histórico real de 3+ anos + diagnóstico por escola tem diferencial que o Google não copia.", destaque: true },
                { titulo: "Produto de IA auditável e alinhado ao CNE", desc: "Supervisão humana e proibição de vigilância emocional viram critério de licitação. Quem chegar adequado primeiro tem argumento técnico único.", destaque: true },
                { titulo: "Formação docente integrada à própria plataforma", desc: "Professor formado pelo Google usa Gemini. Resposta: formação dentro da ferramenta, não fora — retenção que curso externo não tem.", destaque: false },
                { titulo: "Analytics prescritivo para coordenador pedagógico", desc: "Coordenador renova contrato e apresenta resultado para direção. Visão consolidada de turma e professor cria retenção estrutural.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Junho de 2026 · Edição #07</p>
          </div>
        </div>
      </footer>
    </div>
  );
}


// ─── Edição Julho 2026 · #08 (arquivo) ──────────────────────────────────────
function EdicaoJulho2026({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Julho de 2026 · Ed. #08</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Edição #08 · 20 Jun – 17 Jul 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              A era dos anúncios acabou:<br />
              <span className="text-azul-600">a IA na educação entrou na fase de consolidação — quem não constrói capacidade, compra</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Cogna foi a 90% do Educbank, Teachy fez o primeiro M&A de IA em educação da América Latina, a Khan Academy admitiu que só 15% usam o Khanmigo e a Anthropic lançou o Claude for Teachers com privacidade negociada com o sindicato. O mercado passou a comprar talento, base instalada e uso real medido.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Principais <span className="text-azul-600">Implicações</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "O M&A virou o atalho para capacidade de IA", desc: "Teachy comprou a Nero.AI (acquihiring de sete dígitos). Construir capacidade interna ficou mais lento que a janela competitiva — comprar talento pronto virou estratégia.", cor: "border-azul-600" },
                { titulo: "O ecossistema se expandiu para além do pedagógico", desc: "Cogna elevou a Somos a 90% do Educbank (R$ 46,3M): dado financeiro + dado pedagógico no mesmo grupo cria retenção que feature não cria.", cor: "border-rosa-600" },
                { titulo: "Uso real virou a métrica que define produto", desc: "Khan Academy admitiu 15% de engajamento no Khanmigo e refez o produto embutido na prática, medindo 'acerto no item seguinte'. IA como app separado falhou no maior case do mundo.", cor: "border-rosa-600" },
                { titulo: "A big tech encontrou seu novo canal: o professor", desc: "Claude for Teachers (14/jul): premium gratuito para docentes K-12 dos EUA, padrões dos 50 estados e privacidade validada pelo sindicato AFT. Compliance virou arma de aquisição de mercado.", cor: "border-azul-600" },
                { titulo: "Compliance ganhou data no Brasil", desc: "Consulta encerrada, seminário nacional e homologação do MEC no horizonte — adequação às diretrizes do CNE virou cronograma do 2º semestre de 2026.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Principais movimentos */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Principais Movimentos</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Movimentos da <span className="text-azul-600">Edição</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "Cogna eleva participação no Educbank para 90%", desc: "Compra de mais 47% por R$ 46,3 milhões (26/jun). O Educbank é a camada financeira da escola privada: cobrança, mensalidades e crédito.", impacto: "O grupo dono do Plurall passa a controlar dado financeiro + pedagógico no mesmo ecossistema — retenção estrutural.", cor: "from-azul-600 to-azul-700" },
                { num: "02", titulo: "Teachy compra Nero.AI — 1º M&A de IA em educação da AL", desc: "Acquihiring de sete dígitos (2/jul): time de desenvolvimento e propriedade intelectual incorporados.", impacto: "Talento de IA virou ativo comprável. Abre o ciclo de consolidação — edtechs com capacidade técnica viram alvo.", cor: "from-azul-700 to-azul-800" },
                { num: "03", titulo: "Khan Academy admite 15% de uso e relança o Khanmigo", desc: "108 milhões de interações, mas só 15% dos alunos usam. Versão reconstruída: IA embutida na prática e métrica de 'acerto no item seguinte'.", impacto: "O tutor como app separado morreu. IA embutida no fluxo, medida por aprendizagem transferida, é o novo benchmark.", cor: "from-azul-500 to-azul-600" },
                { num: "04", titulo: "Anthropic lança Claude for Teachers (14/jul)", desc: "Premium gratuito para professores K-12 verificados dos EUA, padrões dos 50 estados, piloto em Detroit e privacidade em parceria com o sindicato AFT.", impacto: "A disputa chegou ao professor como canal. Confiança institucional e compliance viraram arma competitiva.", cor: "from-azul-600 to-lilas-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Impacto estratégico</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    O mercado saiu da fase de prometer e entrou na fase de provar e consolidar: quem mede aprendizagem de verdade, controla camadas da operação escolar e sela confiança com o professor define o próximo ciclo.
                  </p>
                  <p className="text-white/70 text-sm">
                    Feature não é mais notícia — consolidação, evidência e confiança institucional são.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades de produto */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Auditoria de uso real + IA embutida no fluxo", desc: "Medir engajamento real (não licenças) e mover a IA para os pontos de fricção do estudo. Métrica de aprendizagem transferida como argumento comercial inédito no BR.", destaque: true },
                { titulo: "Assistente docente BNCC com pacto público de privacidade", desc: "Replicar o modelo Claude for Teachers no contexto BR: alinhado à BNCC e ao CNE, com compromisso de privacidade validado por entidades docentes.", destaque: true },
                { titulo: "Tese de build vs buy para capacidade de IA", desc: "Mapear boutiques e squads de IA com tração antes da próxima janela de consolidação — o caso Teachy tende a inflacionar os alvos.", destaque: false },
                { titulo: "Preparatório conectado ao histórico e ao currículo", desc: "Responder à distribuição gratuita do Gemini com dado longitudinal, vínculo pedagógico e acompanhamento docente.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Julho de 2026 · Edição #08</p>
          </div>
        </div>
      </footer>
    </div>
  );
}


// ─── Edição Agosto 2026 · Ed. #09 (arquivo) ─────────────────────────────────
function EdicaoAgosto2026({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Agosto de 2026 · Ed. #09</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Edição #09 · 08 Jul – 03 Ago 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              A home virou o produto:<br />
              <span className="text-azul-600">a disputa saiu do conteúdo e foi para a camada que decide o que cada pessoa vê</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              O Google reconstruiu a home do Classroom por papel para 150 milhões de usuários, a Coursera colocou US$ 100 milhões numa empresa que monta jornada por lacuna e os modelos pequenos derrubaram o custo de personalizar. Personalização deixou de ser funcionalidade e virou arquitetura de produto.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Principais <span className="text-azul-600">Implicações</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "A home por papel virou padrão — e o piso subiu para 150 milhões de usuários", desc: "O Classroom trocou a lista de turmas por painéis distintos para professor, aluno e gestor. Entregar a mesma tela para todos os perfis virou atraso competitivo visível.", cor: "border-azul-600" },
                { titulo: "A economia de modelos pequenos mudou a conta do custo por aluno", desc: "Gemini Flash e Flash-Lite a 350 tokens/s e 17% menos tokens, com o topo de linha atrasado. Roteamento entre modelos especializados virou decisão de arquitetura que define margem.", cor: "border-rosa-600" },
                { titulo: "Segurança de agentes virou infraestrutura aberta de indústria", desc: "Mais de 70 empresas — NVIDIA, Microsoft, IBM, Red Hat, Hugging Face, Linux Foundation — criaram aliança para padronizar identidade, permissão, log e auditoria. Sem OpenAI, Google e Anthropic.", cor: "border-azul-600" },
                { titulo: "O MEC ganhou estrutura permanente de IA com o EducaLab", desc: "Laboratório de dados, serviços digitais e IA instituído por portaria, com ambiente controlado e previsão de parcerias. Estruturas assim precedem diretrizes, chamadas e financiamento.", cor: "border-azul-600" },
                { titulo: "O capital apostou em jornada adaptativa, não em catálogo", desc: "Coursera investiu US$ 100 milhões na LearnVector, de Andrew Ng, por um terço da empresa — um voto de quem tem o maior catálogo do mundo contra o próprio modelo de prateleira.", cor: "border-rosa-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Principais movimentos */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Principais Movimentos</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Movimentos da <span className="text-azul-600">Edição</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "Classroom troca a lista de turmas por home que muda conforme o papel", desc: "Rollout mundial para mais de 150 milhões de usuários: professor vê fila de correção e insights; aluno vê entregas dos próximos 7 dias; gestor vê analytics da rede.", impacto: "A tela inicial deixou de ser índice e virou camada de decisão. O espaço aberto é personalizar além do cargo.", cor: "from-azul-600 to-azul-700" },
                { num: "02", titulo: "Google lança três modelos pequenos e adia o topo de linha", desc: "Gemini 3.6 Flash, 3.5 Flash-Lite (350 tokens/s) e Flash Cyber, todos com janela de 1 milhão de tokens. O Pro segue atrasado.", impacto: "Confirma a economia de modelos pequenos: roteamento entre modelos especializados define o custo por aluno.", cor: "from-azul-700 to-azul-800" },
                { num: "03", titulo: "MEC institui o EducaLab, laboratório permanente de dados e IA", desc: "Portaria nº 526 cria o laboratório com quatro eixos, ambiente digital controlado sob a LGPD e parcerias com universidades e empresas.", impacto: "Pela primeira vez o MEC tem estrutura fixa olhando IA — e uma porta de entrada para quem chegar com governança madura.", cor: "from-azul-500 to-azul-600" },
                { num: "04", titulo: "Coursera investe US$ 100 milhões na LearnVector, de Andrew Ng", desc: "IA agêntica que planeja a trilha individual, adapta ao modo de aprender e acompanha até o domínio. Coursera fica com um terço do negócio.", impacto: "A próxima geração de plataformas organiza a experiência por lacuna e objetivo — não por grade de cursos.", cor: "from-azul-600 to-lilas-600" },
                { num: "05", titulo: "Mais de 70 empresas criam aliança aberta para segurança de agentes", desc: "NVIDIA, Microsoft, IBM, Red Hat, Hugging Face, Mozilla e Linux Foundation vão construir em código aberto identidade, permissões, guardrails e auditoria.", impacto: "Governança de agentes virou padrão técnico aberto — vocabulário que rede e mantenedor podem exigir em contrato.", cor: "from-azul-700 to-azul-800" },
                { num: "06", titulo: "Brasil entra como fundador do bloco de governança de IA da China", desc: "A WAICO foi formalizada em Xangai com 29 países fundadores do Sul Global, sem G7 ou União Europeia.", impacto: "Soberania de dados e capacitação tendem a ganhar peso nos critérios de compra pública brasileira.", cor: "from-azul-600 to-azul-700" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Impacto estratégico</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    O valor migrou do que a plataforma guarda para o que ela decide mostrar. A volta às aulas não vai premiar quem anunciar mais uma funcionalidade, e sim quem chegar com camada de decisão personalizada por perfil, evidência de aprendizagem e governança escrita.
                  </p>
                  <p className="text-white/70 text-sm">
                    O acervo virou insumo. A camada de decisão virou o produto.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades de produto */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Home personalizada por perfil, um nível acima do padrão", desc: "Personalizar por disciplina, série, histórico, objetivo e material em uso — dado que só quem opera a jornada completa possui.", destaque: true },
                { titulo: "Arquitetura de roteamento entre modelos por tarefa", desc: "Modelo econômico para alto volume, modelo nacional para contexto brasileiro e modelo de ponta só para raciocínio complexo.", destaque: true },
                { titulo: "Aproximação estruturada com o EducaLab", desc: "Levar caso de uso com governança madura ao eixo de IA aplicada do laboratório enquanto os critérios estão sendo escritos.", destaque: false },
                { titulo: "Camada de governança sobre padrão aberto", desc: "Adotar os frameworks da aliança em vez de construir do zero e transformar isso em anexo técnico comercial.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Agosto de 2026 · Edição #09</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ─── Edição #10 · 04–24 ago 2026 (arquivo) ──────────────────────────────────
function EdicaoAgosto2026B({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Agosto de 2026 · Ed. #10</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Edição #10 · 04 – 24 Ago 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              A mediação pedagógica deixou de ser a nossa reserva de valor<br />
              <span className="text-azul-600">e virou default da plataforma</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              A evidência nomeou o comportamento que faz mal — terceirizar a tarefa. Semanas depois, a OpenAI embutiu no ChatGPT for Teens a detecção de atalho e o redirecionamento para modo de estudo. O remédio que a escola deveria aplicar passou a vir de fábrica.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que mudou de <span className="text-azul-600">direção</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "A tese da edição anterior caiu em três semanas", desc: "Mediar o uso era a resposta que sobrava para quem está dentro da escola quando o acesso virou grátis. O ChatGPT for Teens tornou a trava de atalho nativa, gratuita e ligada por padrão.", cor: "border-azul-600" },
                { titulo: "Duas linhas de receita viraram produto gratuito de terceiro", desc: "Acesso a IA de ponta e formação docente genérica em IA passaram a existir de graça e com qualidade na mesma quinzena, vindos de fora do setor educacional.", cor: "border-rosa-600" },
                { titulo: "A conversa saiu de quantos usam para que efeito produz", desc: "Estudo longitudinal com 26.811 alunos por 30 meses: a IA subiu a nota da tarefa em 18% e derrubou a da prova em cerca de 20% em seis meses. Cerca de 80% da perda se concentra em quem terceiriza a tarefa.", cor: "border-azul-600" },
                { titulo: "O vácuo de governança ganhou tamanho comparável entre países", desc: "Maior base já reunida sobre IA no ensino superior: 88% dos estudantes e 77% dos docentes usando, com a América Latina em 92% e 79%. Só 31% dos docentes participam da política de IA da própria instituição.", cor: "border-rosa-600" },
                { titulo: "Esperar a norma brasileira deixou de ser estratégia viável", desc: "Terceira edição consecutiva sem homologação do parecer de IA, agora com as câmaras do CNE em recomposição. A indefinição virou variável de planejamento.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sinais */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Sinais da Edição</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Cinco <span className="text-azul-600">sinais</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "A plataforma passou a mediar o uso sozinha e por padrão", desc: "ChatGPT for Teens aplicado automaticamente de 13 a 17 anos, com Study Mode padrão, detecção de atalho na tarefa e Study Hours definidas por pais. Junto vieram os plugins educacionais da OpenAI e o hub de estudo do Gemini.", impacto: "As três maiores empresas de IA chegaram ao mesmo desenho: chat aberto não é formato de estudo. Mediar genericamente deixou de diferenciar.", cor: "from-azul-700 to-azul-800" },
                { num: "02", titulo: "A evidência nomeou qual comportamento prejudica", desc: "Working paper do CEPR com 26.811 estudantes por 30 meses. Cerca de 80% da perda se concentra em quem entrega rápido demais com nota alta — marcador observável de terceirização.", impacto: "Não existe efeito da IA em geral: existe efeito de um padrão específico, que pode ser detectado e interrompido.", cor: "from-azul-600 to-azul-700" },
                { num: "03", titulo: "O vácuo de governança ganhou recorte latino-americano", desc: "45.398 respostas em 35 países. Adoção quase universal convivendo com avaliação sem orientação adequada e docentes fora da construção da política institucional.", impacto: "Política escrita sem o professor não muda prática de sala. O problema é de processo, não de texto.", cor: "from-azul-600 to-lilas-600" },
                { num: "04", titulo: "Os sistemas de ensino brasileiros convergiram no mesmo desenho", desc: "Bernoulli Reload com portfólio segmentado por público, Cosmos do Poliedro restrito ao acervo autoral, Meu Arco integrando camadas e Moderna Core com IA nos bastidores.", impacto: "Convergência dessa ordem não é tendência, é padrão consolidado — e portanto custo de entrada.", cor: "from-azul-500 to-azul-600" },
                { num: "05", titulo: "A regulação travou de novo, com o colegiado se reorganizando", desc: "Portaria MEC nº 664 abriu a recomposição das câmaras do CNE enquanto o parecer de IA seguia aguardando homologação.", impacto: "Deixou de ser lentidão de trâmite e passou a ser instabilidade institucional. Produto precisa de governança configurável.", cor: "from-azul-700 to-azul-800" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Leitura estratégica</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    A disputa deixou de ser sobre se o produto media — isso a big tech já entrega de graça. Passou a ser sobre mediar com o contexto que ela não tem: o capítulo, o enunciado, se vale nota e o histórico do aluno.
                  </p>
                  <p className="text-white/70 text-sm">
                    Mediação genérica virou commodity. Mediação curricular ainda não tinha dono no Brasil.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Mediação curricular: a trava que sabe o que foi pedido", desc: "Mesmo mecanismo de contenção da plataforma, com o que ela não tem: qual capítulo a turma estuda, se a atividade vale nota e o que o aluno errou antes.", destaque: true },
                { titulo: "Evidência de percurso como artefato de avaliação", desc: "Versões, tentativas, tempo e revisões dentro do editor. Se a entrega deixou de provar aprendizagem, a prova migra para o processo.", destaque: true },
                { titulo: "Política de uso configurável no produto", desc: "Regra por atividade, série e disciplina, versionada e auditável, construída no mesmo fluxo em que o professor cria a tarefa.", destaque: false },
                { titulo: "Fechar o ciclo entre uso de IA e resultado", desc: "Devolver ao professor o que aconteceu antes da entrega, cruzado com desempenho posterior — camada indisponível para quem opera de fora da escola.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Agosto de 2026 · Edição #10</p>
          </div>
        </div>
      </footer>
    </div>
  );
}


function EdicaoSetembro2026({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Setembro de 2026 · Ed. #11</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Edição #11 · 25 Ago – 10 Set 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              A regra saiu — e ela não proíbe a IA.<br />
              <span className="text-azul-600">Proíbe delegar a decisão sobre a vida escolar do aluno</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Depois de quatro edições travado na última milha, o parecer do CNE foi aprovado em 1º de setembro. O objeto da vedação não é a ferramenta: é quem assina o resultado. No dia seguinte, a maior rede escolar dos Estados Unidos suspendeu IA generativa até o 8º ano. Dois sistemas, duas jurisdições, a mesma conclusão.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que mudou de <span className="text-azul-600">direção</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "A mediação saiu do campo competitivo e entrou no campo legal — com o eixo deslocado", desc: "Decisão: Reclassificar o roadmap por quem assina cada decisão que o produto toma sobre o aluno — não por funcionalidade.", cor: "border-azul-600" },
                { titulo: "O setor ganhou o primeiro prazo regulatório concreto: doze meses após a homologação", desc: "Decisão: Definir agora o que precisa mudar no produto e no contrato, para não descobrir isso no mês onze.", cor: "border-rosa-600" },
                { titulo: "Correção automática de texto autoral virou produto proibido, e detector de IA perdeu força probatória", desc: "Decisão: Auditar onde o produto decide sozinho e inserir validação humana registrável antes de a norma entrar em vigor.", cor: "border-azul-600" },
                { titulo: "A faixa dos anos iniciais deixou de ser mercado endereçável para IA autônoma", desc: "Decisão: Reposicionar produto infantil de autônomo para instrumento do professor, e tratar desligamento remoto de função como requisito técnico.", cor: "border-rosa-600" },
                { titulo: "Conformidade documentada virou argumento comercial antes de virar exigência de contrato", desc: "Decisão: Transformar o rastro que já existe em peça de proposta comercial, e onde não existe, priorizá-lo acima de nova funcionalidade.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sinais */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Sinais da Edição</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Cinco <span className="text-azul-600">sinais</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "O CNE aprovou as diretrizes e definiu o que a máquina não pode decidir", desc: "O Conselho Nacional de Educação aprovou em 1º de setembro as diretrizes nacionais para uso de IA em todos os níveis, etapas e modalidades.", impacto: "O objeto da regulação não é a ferramenta, é a delegação.", cor: "from-azul-700 to-azul-800" },
                { num: "02", titulo: "A maior rede escolar dos Estados Unidos suspendeu IA generativa até o 8º ano", desc: "Um dia depois da decisão brasileira, o prefeito Zohran Mamdani e o chanceler de educação Kamar Samuels anunciaram a moratória mais ampla dos Estados Unidos para IA generativa voltada ao estudante: um ano de suspensão, válido no ano letivo 2026-2027, para alunos do 2-K ao 8º ano.", impacto: "Duas das maiores jurisdições educacionais das Américas chegaram à mesma restrição por faixa etária em 48 horas, por caminhos independentes — e isso transforma o que parecia posição pedagógica em consenso regulatório emergente.", cor: "from-azul-600 to-azul-700" },
                { num: "03", titulo: "A FTD assumiu o controle da Estuda.com e comprou capacidade de avaliação por IA", desc: "A FTD Educação anunciou a aquisição do controle acionário total da Estuda.com, consolidando uma parceria firmada em 2020; o valor não foi divulgado.", impacto: "Um grupo editorial comprou capacidade de avaliação por IA no mesmo mês em que avaliação por IA passou a ser regulada — e é aí que a leitura fica interessante.", cor: "from-azul-600 to-lilas-600" },
                { num: "04", titulo: "O Poliedro foi premiado por um projeto de IA que mantém a autoria humana no centro", desc: "O Poliedro conquistou o terceiro lugar na categoria Escala da Premiação Impacto Brasil 2026, realizada pelo Agile Trends, com a Supernova — iniciativa que combina práticas ágeis, inteligência artificial e curadoria especializada na produção de conteúdo didático.", impacto: "É o caso brasileiro que já operava a arquitetura que a norma acabou de exigir, e com número para mostrar.", cor: "from-azul-500 to-azul-600" },
                { num: "05", titulo: "A formação docente virou obrigação curricular — e a oferta já tem dono", desc: "Além das vedações, a norma do CNE cria dever de formação: os cursos de licenciatura passam a incluir uso pedagógico das novas tecnologias, análise de dados escolares e avaliação ética de ferramentas, e as instituições ficam obrigadas a promover formação continuada dos profissionais de educação.", impacto: "A norma criou uma demanda obrigatória de formação sem criar a oferta correspondente, e o vácuo já está sendo preenchido por quem tem escala e distribuição gratuita.", cor: "from-azul-700 to-azul-800" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Leitura estratégica</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    A régua deixou de ser usa ou não usa IA e passou a ser quem assina a decisão. Assinatura humana com rastro deixou de ser boa prática e virou requisito de conformidade — com relógio rodando a partir da homologação.
                  </p>
                  <p className="text-white/70 text-sm">
                    Conformidade com rastro é o único tipo que não se improvisa em doze meses.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Registro de decisão pedagógica como infraestrutura", desc: "Definir esquema de evento antes da próxima feature; retrofit é impossível, não apenas caro.", destaque: true },
                { titulo: "Mapa próprio de conformidade, publicado antes dos pares", desc: "Exercício conjunto de produto, pedagógico e jurídico nesta janela; independe da homologação.", destaque: true },
                { titulo: "Desligamento de função por série, turma e rede", desc: "Flags com escopo hierárquico e integração confiável ao cadastro do aluno; testar a matriz de estados.", destaque: false },
                { titulo: "Fluxo de validação humana que não devolve o trabalho ao professor", desc: "Calibrar confiança por item antes de desenhar a amostragem; sem isso a revisão vira aleatória.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Setembro de 2026 · Edição #11</p>
          </div>
        </div>
      </footer>
    </div>
  );
}


function EdicaoNovembro2026({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Novembro de 2026 · Ed. #14</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Edição #14 · 16 Out – 6 Nov 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              A IA não vai mais chegar ligada à escola<br />
              <span className="text-azul-600">Agora é a escola que decide ligar, e ela vai pedir prova</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              O Google anunciou que o Gemini e a Busca vão vir desligados para alunos até a escola ligar, redes de Maryland correram para cumprir a lei que exige política de IA, e um tutor de IA revisado por professores empatou com o humano na aula, sem vantagem clara na prova padronizada. A decisão de ligar a IA passou para a escola, e ela vai pedir controle e resultado.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que mudou de <span className="text-azul-600">direção</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "O Google vai entregar a IA desligada para alunos nas escolas", desc: "Decisão: tratar a ativação pela escola como o caminho normal, com o recurso voltado ao aluno chegando desligado.", cor: "border-azul-600" },
                { titulo: "O tutor de IA revisado por professores empatou com o humano na aula, mas não mudou a prova", desc: "Decisão: prometer ajuda no momento do erro, e não salto de nota, até ter medida em avaliação externa.", cor: "border-rosa-600" },
                { titulo: "Política de IA virou obrigação das redes, e parte delas perdeu o prazo", desc: "Decisão: levar à rede a documentação que a política dela vai pedir: o que cada recurso faz, para que idade e com que evidência.", cor: "border-azul-600" },
                { titulo: "A regra brasileira anunciada para outubro não saiu na janela", desc: "Decisão: desenhar para o caso mais exigente, com a nota do professor e o registro, sem esperar a data.", cor: "border-rosa-600" },
                { titulo: "A edição anterior previu que a escola pediria controle, e o Google confirmou", desc: "Decisão: subir o controle da escola de requisito técnico para argumento de venda.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sinais */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Sinais da Edição</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Três <span className="text-azul-600">sinais</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "O Google vai entregar a IA desligada para alunos, e a OpenAI apertou as travas para adolescentes", desc: "Em 3 de novembro, o Google anunciou que o Gemini, o Gemini Notebook, o Gemini no Classroom e a Busca vão vir desligados nas contas de alunos até a escola ligar, a partir do início de 2027. A escola pode ligar cada serviço separadamente, mas a Busca não se separa das respostas de IA. A OpenAI anunciou travas novas no ChatGPT para adolescentes.", impacto: "A IA deixa de entrar pela atualização do fornecedor e passa a entrar pela decisão da rede.", cor: "from-azul-700 to-azul-800" },
                { num: "02", titulo: "Um tutor de IA revisado por professores empatou com o humano na aula, mas não mudou a prova", desc: "No ensaio da Eedi com o Google DeepMind, com 1.179 alunos em 10 escolas públicas do Reino Unido, o tutor de IA ajudou tanto quanto tutores humanos nas medidas da plataforma. Na prova padronizada Star Maths, nenhum dos dois teve vantagem clara sobre o conteúdo padrão.", impacto: "Bem desenhada, a IA ajuda na aula; o ganho fora do produto ainda não apareceu.", cor: "from-azul-600 to-azul-700" },
                { num: "03", titulo: "Política de IA virou obrigação das redes de Maryland, e parte delas perdeu o prazo", desc: "Uma lei estadual deu às redes até 22 de outubro para aprovar política de IA, e quatro redes aprovariam com atraso, segundo o Baltimore Sun. Howard County aprovou a sua cerca de uma semana depois do prazo: toda tarefa passa a ser sem IA, a menos que o professor permita.", impacto: "A primeira coisa que as políticas pedem é prova de valor educacional e controle sobre cada ferramenta.", cor: "from-rosa-600 to-rosa-700" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Leitura estratégica</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    Quem liga a IA passou a ser a escola. O fornecedor que entregar recursos separados, controle por série e turma e resultado medido fora do produto vai ser ligado primeiro.
                  </p>
                  <p className="text-white/70 text-sm">
                    Recurso que só vem em pacote vira o próximo caso de tudo ou nada.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Recursos de IA separados, com ativação pela escola", desc: "Separar no código cada recurso que fala com o aluno e garantir que nenhum dependa de outro estar ligado.", destaque: true },
                { titulo: "Ficha de cada recurso de IA para a política da rede", desc: "Começar pelo catálogo de recursos voltados ao aluno, com o que cada um faz, para que idade e com que evidência.", destaque: true },
                { titulo: "Medida de efeito em avaliação externa ao produto", desc: "Fechar com uma rede parceira o acesso à avaliação externa e o sorteio por turma do próximo recurso para o aluno.", destaque: true },
                { titulo: "Resposta da IA aprovada pelo professor, como degrau de entrada", desc: "Prototipar a fila de revisão numa turma e medir quanto tempo do professor ela consome.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Novembro de 2026 · Edição #14</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function EdicaoOutubro2026({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Outubro de 2026 · Ed. #13</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Edição #13 · 1 – 15 Out 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              A IA na escola está saindo da mão do aluno<br />
              <span className="text-azul-600">e indo para a mão do professor</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              O MEC sinalizou que vai liberar a IA para corrigir redação desde que a nota fique com o professor, um distrito americano proibiu a IA para todos os alunos, Austrália e Portugal propuseram afastá-la das crianças pequenas, e um ensaio universitário mediu notas mais baixas nas turmas que ganharam um tutor de IA. O recurso que trabalha com o professor ganhou espaço; o que depende do aluno sozinho ficou exposto.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que mudou de <span className="text-azul-600">direção</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "A regra brasileira deve liberar a IA na correção, com a nota sempre do professor", desc: "Decisão: desenhar a correção assistida para o professor revisar e assinar a nota, com registro.", cor: "border-azul-600" },
                { titulo: "A restrição ao uso de IA pelo aluno chegou a todas as séries numa rede americana e às crianças pequenas em dois países", desc: "Decisão: garantir que a escola consiga desligar cada recurso voltado ao aluno, por série e por turma.", cor: "border-rosa-600" },
                { titulo: "Oferecer um tutor de IA à turma, sem desenho, pode baixar a nota", desc: "Decisão: não ampliar recurso de conversa para o aluno sem trilha, medida de uso e plano de avaliação.", cor: "border-azul-600" },
                { titulo: "Google e OpenAI vão direto ao aluno, e a segurança virou a objeção", desc: "Decisão: usar controle da escola, segurança verificável e registro como argumento contra a ferramenta gratuita.", cor: "border-rosa-600" },
                { titulo: "Caiu a leitura de que a correção de redação por IA seria proibida", desc: "Decisão: rever o que foi despriorizado pela vedação, mantendo a separação entre devolutiva e nota.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sinais */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Sinais da Edição</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Quatro <span className="text-azul-600">sinais</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "O MEC deve homologar a regra de IA liberando a correção de redação, com a nota nas mãos do professor", desc: "Reportagens de 13 de outubro disseram que o MEC vai homologar o parecer do CNE com mudanças: a IA pode corrigir redação como primeiro filtro, a nota fica com o professor e a IA fica proibida na educação infantil. Paraná, São Paulo e Espírito Santo já usam IA na correção de redação.", impacto: "A regra passa a separar quem faz o quê no mesmo fluxo: a IA lê primeiro, e o professor decide.", cor: "from-azul-700 to-azul-800" },
                { num: "02", titulo: "Um distrito americano proibiu a IA para todos os alunos, e Austrália e Portugal querem afastá-la das crianças pequenas", desc: "Frederick County, em Maryland, restringiu o uso de IA pelos alunos do pré ao 12º ano semanas depois de liberar o Gemini. A AERO, na Austrália, recomendou evitar a IA nos três primeiros anos do fundamental, e Portugal pôs em consulta orientações que deixam a IA do pré-escolar só com o educador.", impacto: "O professor continua com a ferramenta; quem perde o acesso direto é o aluno, sobretudo o mais novo.", cor: "from-rosa-600 to-rosa-700" },
                { num: "03", titulo: "Dar acesso a um tutor de IA baixou a nota dos alunos num ensaio com 2.379 universitários", desc: "Num ensaio na Universidade de Maryland, as turmas que receberam um assistente de estudo com GPT-4o tiveram nota final 0,37 desvio-padrão menor e usaram menos o material do curso, mesmo com só cerca de 15% dos alunos usando o assistente.", impacto: "Pôr a IA ao alcance do aluno não é neutro: sem desenho, pode atrapalhar.", cor: "from-azul-600 to-azul-700" },
                { num: "04", titulo: "Google e OpenAI levaram a IA de estudo a alunos mais novos, e a segurança virou a objeção", desc: "O Google abriu o hub de estudo do Gemini a alunos de todas as idades nas contas escolares, e a OpenAI anunciou ferramentas de estudo no ChatGPT para adolescentes. No mesmo dia, a Common Sense Media classificou o ChatGPT for Teens como risco inaceitável.", impacto: "Avaliação independente de segurança vira critério de compra para qualquer recurso voltado ao aluno.", cor: "from-azul-600 to-lilas-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Leitura estratégica</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    O comprador vai separar o que a IA faz com o professor do que ela faz com o aluno sozinho. A correção com a nota assinada pelo professor ficou do lado da regra; o recurso voltado ao aluno vai precisar mostrar desenho, controle da escola e evidência.
                  </p>
                  <p className="text-white/70 text-sm">
                    Quem não der à escola o interruptor de cada recurso vai ver a rede desligar tudo.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Correção de redação em dois turnos, com assinatura do professor", desc: "Separar no modelo de dados a sugestão da IA e a nota do professor e versionar as duas.", destaque: true },
                { titulo: "Controle da escola por série, turma e recurso", desc: "Começar pelo catálogo de recursos que falam com o aluno e pelas flags com escopo de rede, escola e turma.", destaque: true },
                { titulo: "Lançamento por turma, com grupo de comparação", desc: "Liberar o próximo recurso para o aluno em metade das turmas de uma rede parceira e comparar.", destaque: true },
                { titulo: "Bateria de segurança documentada para recursos voltados ao aluno", desc: "Montar a bateria com a área pedagógica e jurídica e ligá-la ao processo de lançamento.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Outubro de 2026 · Edição #13</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function EdicaoSetembro2026B({
  onBack,
  onBackToEdicoes,
  mascote,
  mascoteInverso,
}: {
  onBack: () => void;
  onBackToEdicoes: () => void;
  mascote: string;
  mascoteInverso: string;
}) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Mini header */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={mascote} alt="Radar" className="h-9 w-auto" />
            <div>
              <p className="text-[11px] text-gray-600 uppercase tracking-widest leading-none mb-0.5">Edição Anterior</p>
              <p className="text-sm font-bold text-azul-600 leading-tight">Setembro de 2026 · Ed. #12</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToEdicoes}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-azul-600 hover:bg-azul-50 rounded-lg transition-all"
            >
              <Library className="w-4 h-4" />
              Edições anteriores
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-4 py-2 bg-azul-600 text-white text-sm font-medium rounded-lg hover:bg-azul-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Edição atual
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 md:py-28 px-6 bg-gradient-to-br from-white via-azul-50/40 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
              <Calendar className="w-3 h-3" />
              Edição #12 · 11 – 30 Set 2026
            </div>
            <div className="flex items-center justify-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-rosa-600 to-rosa-500 text-white rounded-full">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">INSIGHT DA EDIÇÃO</span>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl text-navy-900 font-bold mb-6 leading-tight">
              A IA só ensina quando<br />
              <span className="text-azul-600">faz o aluno pensar em vez de dar a resposta</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
              Os ensaios controlados com tutores de IA publicados em agosto e setembro mediram ganho pequeno, e só quando o tutor guiava o aluno por perguntas e exigia domínio antes de avançar. Ao mesmo tempo, a maioria dos americanos passou a dizer que a IA faz mais mal que bem na escola, sem separar um uso do outro. Cabe ao produto tornar essa diferença visível.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Resumo executivo */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo Executivo</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que mudou de <span className="text-azul-600">direção</span>
            </h2>
            <div className="space-y-4">
              {[
                { titulo: "A IA que faz o aluno trabalhar ensina, mas pouco, e o resultado depende do desenho", desc: "Decisão: trocar a promessa de transformação por uma meta de ganho mensurável e o desenho que a sustenta.", cor: "border-azul-600" },
                { titulo: "O modelo deixou de diferenciar: o aberto mais barato empatou com o tutor humano", desc: "Decisão: posicionar o produto pelo desenho pedagógico, e não pelo modelo.", cor: "border-rosa-600" },
                { titulo: "O público americano virou contra a IA na escola, e Los Angeles tirou a IA de todos os alunos", desc: "Decisão: ter evidência de aprendizagem pronta antes que a objeção chegue ao comprador brasileiro.", cor: "border-azul-600" },
                { titulo: "As big techs passaram a formar o professor para decidir com a IA", desc: "Decisão: incluir a formação do professor no próprio produto, em vez de tratá-la como material de apoio separado.", cor: "border-rosa-600" },
                { titulo: "Nenhum sistema de ensino publicou evidência de impacto da própria IA", desc: "Decisão: montar uma linha de base de aprendizagem com uma rede parceira, para não depender de números de terceiros.", cor: "border-azul-600" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className={`bg-white p-6 rounded-xl border-l-4 ${item.cor} shadow-sm hover:shadow-md transition-shadow`}
                >
                  <p className="font-semibold text-gray-900 mb-1">{item.titulo}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sinais */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Sinais da Edição</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              Cinco <span className="text-azul-600">sinais</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { num: "01", titulo: "Dois ensaios grandes com tutor de IA saíram, e o ganho é pequeno", desc: "No ensaio de dois anos com o Khanmigo em modo coach, em Hamilton County (Tennessee), o ganho foi de cerca de 1,3 ponto percentil por período, parecido com o da prática no Khan Academy sem IA. Outro estudo, com mais de 6 mil alunos, mediu cerca de 3 pontos a mais com IA e domínio obrigatório, uma semana depois e só no conteúdo praticado.", impacto: "O ganho existe, é pequeno e depende do desenho: modo coach, domínio antes de avançar e retomada do erro.", cor: "from-azul-700 to-azul-800" },
                { num: "02", titulo: "Um modelo aberto barato empatou com o tutor humano, a um custo 918 vezes menor", desc: "O StudentBench, pré-print da Handshake AI Research, comparou tutores de IA e tutoria humana com 2.383 pessoas estudando para o GRE. A IA teve ganho estatisticamente equivalente ao humano, a US$ 0,0052 por ponto percentual contra US$ 4,81.", impacto: "Escolher modelo virou decisão de custo; a disputa vai para quem desenha a experiência em volta dele.", cor: "from-azul-600 to-azul-700" },
                { num: "03", titulo: "O público americano virou contra a IA na escola, e Los Angeles tirou a IA de todos os alunos", desc: "Na pesquisa da NBC News, 53% dos adultos disseram que a IA faz mais mal que bem na educação básica, contra 27%. Educadores ouvidos pelo Washington Post falaram em ilusão de aprendizagem, e Los Angeles bloqueou a IA generativa para todos os alunos nos equipamentos da escola.", impacto: "A objeção não separa a IA que responde da que faz o aluno trabalhar. O produto precisa separar.", cor: "from-rosa-600 to-rosa-700" },
                { num: "04", titulo: "As big techs passaram a formar o professor para decidir com a IA", desc: "A OpenAI ampliou a OpenAI Academy com uma trilha para educadores e anunciou um programa de formadores. A Anthropic abriu o Claude for Teachers para escolas e redes e começou a trabalhar com fundações brasileiras em ferramentas para a rede pública.", impacto: "A formação genérica virou oferta gratuita; o que segue aberto é formar o professor no material que a escola adotou.", cor: "from-azul-600 to-lilas-600" },
                { num: "05", titulo: "No Brasil, a correção de redação por IA continua em rede pública enquanto a regra espera assinatura", desc: "O Espírito Santo seguiu com a correção de redação por IA na plataforma Letrus, avaliada por ensaio randomizado do J-PAL. O parecer do CNE que veda IA para dar nota a redação continuou sem homologação.", impacto: "A devolutiva formativa tem resultado medido; a nota dada pela máquina, não. A fronteira entre as duas virou a questão.", cor: "from-azul-700 to-azul-800" },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 hover:shadow-lg hover:border-azul-600 transition-all"
                >
                  <div className={`bg-gradient-to-r ${item.cor} px-6 py-4`}>
                    <span className="text-white/50 text-xs font-bold tracking-widest">{item.num}</span>
                    <p className="text-white font-bold mt-1 leading-snug">{item.titulo}</p>
                  </div>
                  <div className="px-6 py-4">
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.desc}</p>
                    <div className="border-l-2 border-lilas-500 pl-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Leitura estratégica</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.impacto}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Implicação estratégica */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-rosa-600" />
              <span className="text-sm text-rosa-600 font-medium">Implicação Estratégica</span>
            </div>
            <div className="bg-gradient-to-r from-azul-600 to-navy-900 p-8 md:p-10 rounded-2xl text-white">
              <div className="flex items-start gap-4">
                <img src={mascoteInverso} alt="" className="h-14 w-auto flex-shrink-0 opacity-90" />
                <div>
                  <p className="text-lg md:text-xl font-semibold leading-relaxed mb-3">
                    O modelo de IA ficou barato e deixou de diferenciar os produtos. O que diferencia agora é o desenho pedagógico, que decide se a IA ensina ou só responde, e a prova de que o aluno aprende com ela.
                  </p>
                  <p className="text-white/70 text-sm">
                    A pergunta do cliente vai deixar de ser se o produto tem IA e passar a ser se há prova de que o aluno aprende com ela.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Oportunidades */}
      <section className="py-20 px-6 bg-azul-50/30">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Oportunidades de Produto</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-navy-900 mb-8">
              O que construir <span className="text-azul-600">a partir disso</span>
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { titulo: "Painel de uso produtivo para o professor", desc: "Classificar cada interação do aluno com a IA e mostrar o resultado por turma e período; registrar as conversas com política de retenção desde já.", destaque: true },
                { titulo: "Tutor que entra no erro, dentro de uma trilha com domínio obrigatório", desc: "Começar pelo banco de itens: calibrar dificuldade e mapear pré-requisitos por habilidade da BNCC.", destaque: true },
                { titulo: "Linha de base de aprendizagem com uma rede parceira", desc: "Fechar a rede parceira e o desenho do estudo, com o recurso ligado e desligado por turma.", destaque: true },
                { titulo: "Devolutiva formativa separada da atribuição de nota", desc: "Separar devolutiva e nota no modelo de dados e exigir validação humana registrada para nota em texto autoral.", destaque: false },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    item.destaque
                      ? 'bg-gradient-to-br from-azul-600 to-navy-900 text-white border-transparent shadow-lg'
                      : 'bg-white border-azul-200 hover:border-rosa-600 hover:shadow-md'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${item.destaque ? 'bg-white/20' : 'bg-azul-100'}`}>
                    <Lightbulb className={`w-4 h-4 ${item.destaque ? 'text-white' : 'text-azul-600'}`} />
                  </div>
                  <h3 className={`font-bold mb-2 ${item.destaque ? 'text-white' : 'text-gray-900'}`}>{item.titulo}</h3>
                  <p className={`text-sm leading-relaxed ${item.destaque ? 'text-white/90' : 'text-gray-600'}`}>{item.desc}</p>
                  {item.destaque && <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-white">Prioritário</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Navegação inferior */}
      <section className="py-12 px-6 bg-azul-50/40 border-t border-gray-100">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={onBackToEdicoes}
            className="flex items-center gap-2 px-5 py-3 border border-azul-600 text-azul-600 rounded-xl font-medium hover:bg-azul-50 transition-colors text-sm"
          >
            <Library className="w-4 h-4" />
            Voltar para edições anteriores
          </button>
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-3 bg-azul-600 text-white rounded-xl font-medium hover:bg-azul-700 transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para edição atual
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gradient-to-br from-navy-900 to-navy-950 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <img src={mascoteInverso} alt="Radar" className="h-16 w-auto mx-auto mb-4 drop-shadow-lg" />
          <p className="text-white/70 text-sm font-medium mb-1">RADAR — Inteligência Estratégica de IA na Educação</p>
          <div className="pt-5 border-t border-white/15 mt-5 space-y-1">
            <p className="text-white/60 text-xs">Curadoria e análise: <span className="text-white/80 font-medium">Silvana Helena</span></p>
            <p className="text-white/40 text-xs">Hub de IA, Produto e Experiência · Setembro de 2026 · Edição #12</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

const MESES_ABREV: Record<string, string> = { Abr: 'Abril', Mai: 'Maio', Jun: 'Junho' };

// Trilha no formato "#11 texto → #12 texto"; aceita "#08 a #10" e, para as
// edições sem número, o mês ("Mai/26 texto").
function LinhaDoTempo({ trilha, rotulo, className = '' }: { trilha: string; rotulo: string; className?: string }) {
  const passos = trilha.split(' → ');
  return (
    <ol aria-label={rotulo} className={`space-y-2.5 ${className}`}>
      {passos.map((passo, j) => {
        const num = passo.match(/^#(\d+)(?: a #(\d+))?\s+(.*)$/);
        const mes = passo.match(/^(Abr|Mai|Jun)\/(\d{2})\s+(.*)$/);
        const edicao = num
          ? num[2] ? `Edições #${num[1]}–${num[2]}` : `Edição #${num[1]}`
          : mes ? `${MESES_ABREV[mes[1]]} de 20${mes[2]}` : '';
        const texto = num ? num[3] : mes ? mes[3] : passo;
        const atual = j === passos.length - 1;
        return (
          <li key={j} className="relative flex flex-col sm:flex-row sm:gap-3 pl-5">
            {!atual && <span aria-hidden="true" className="absolute left-[5px] top-3.5 -bottom-3 w-px bg-gray-300" />}
            <span
              aria-hidden="true"
              className={`absolute left-0 top-[5px] size-[11px] rounded-full border-2 ${
                atual ? 'bg-azul-600 border-azul-600 ring-4 ring-azul-100' : 'bg-white border-gray-300'
              }`}
            />
            <span className={`shrink-0 sm:min-w-[6.25rem] whitespace-nowrap text-[11px] font-bold tabular-nums leading-5 ${atual ? 'text-azul-700' : 'text-gray-500'}`}>
              {edicao}
            </span>
            <span className={`text-sm md:text-xs leading-5 ${atual ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>
              {texto}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

type Plataforma = {
  player: string;
  produto: string;
  mercado: 'Plataforma privada' | 'Plataforma pública';
  publicos: string[];
  entregue: string;
  leitura: string;
  fonte: string;
  fonteLabel: string;
  historico: string;
};

type LinhaConcorrencia = {
  player: string;
  grupo: string;
  movimento: string;
  estrategia: string;
  exposicao: string;
  impacto: string;
};

type OpcaoTipo = { valor: string; rotulo: string; curto: string };

function useFiltros<T extends { player: string }>(itens: T[], tipoDe: (item: T) => string) {
  const [tipo, setTipo] = useState('todas');
  const [empresas, setEmpresas] = useState<string[]>([]);
  const doTipo = itens.filter(f => tipo === 'todas' || tipoDe(f) === tipo);
  const visiveis = doTipo.filter(f => empresas.length === 0 || empresas.includes(f.player));
  return {
    itens,
    tipoDe,
    tipo,
    empresas,
    doTipo,
    visiveis,
    trocarTipo: (valor: string) => {
      setTipo(valor);
      setEmpresas(sel => sel.filter(p => valor === 'todas' || itens.some(f => f.player === p && tipoDe(f) === valor)));
    },
    alternarEmpresa: (player: string) =>
      setEmpresas(sel => (sel.includes(player) ? sel.filter(p => p !== player) : [...sel, player])),
    desmarcarEmpresas: () => setEmpresas([]),
    limpar: () => {
      setTipo('todas');
      setEmpresas([]);
    },
  };
}

const chipFiltro = (ativo: boolean) =>
  `inline-flex items-center gap-1.5 h-11 sm:h-9 px-4 rounded-full border text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,scale] duration-150 active:scale-96 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600 ${
    ativo ? 'bg-navy-900 border-navy-900 text-white' : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
  }`;

function BarraFiltros<T extends { player: string }>({
  id,
  rotulo,
  unidade,
  opcoes,
  filtro,
}: {
  id: string;
  rotulo: string;
  unidade: string;
  opcoes: OpcaoTipo[];
  filtro: ReturnType<typeof useFiltros<T>>;
}) {
  const { itens, tipoDe, tipo, empresas, doTipo, visiveis } = filtro;
  const [aberto, setAberto] = useState(false);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const painelRef = useRef<HTMLDivElement>(null);
  const filtrando = tipo !== 'todas' || empresas.length > 0;

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      const alvo = e.target as Node;
      if (!painelRef.current?.contains(alvo) && !botaoRef.current?.contains(alvo)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAberto(false);
        botaoRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', esc);
    };
  }, [aberto]);

  return (
    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
      {filtrando && (
        <button
          type="button"
          onClick={filtro.limpar}
          className="h-11 sm:h-9 px-3 rounded-full text-sm font-medium text-azul-600 hover:bg-azul-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600"
        >
          Limpar filtros
        </button>
      )}
      <div role="group" aria-label={rotulo} className="flex flex-wrap gap-2">
        {opcoes.map(t => {
          const ativo = tipo === t.valor;
          const total = t.valor === 'todas' ? itens.length : itens.filter(f => tipoDe(f) === t.valor).length;
          return (
            <button key={t.valor} type="button" aria-pressed={ativo} onClick={() => filtro.trocarTipo(t.valor)} className={chipFiltro(ativo)}>
              {ativo && <Check className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />}
              {t.rotulo}
              <span className={`text-xs tabular-nums ${ativo ? 'text-white/70' : 'text-gray-500'}`}>{total}</span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <button
          ref={botaoRef}
          type="button"
          aria-expanded={aberto}
          aria-controls={id}
          onClick={() => setAberto(v => !v)}
          className={chipFiltro(empresas.length > 0)}
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          Mais filtros
          {empresas.length > 0 && (
            <span className="min-w-5 h-5 px-1.5 rounded-full bg-white text-navy-900 text-xs font-semibold tabular-nums inline-flex items-center justify-center">
              <span className="sr-only">empresas marcadas: </span>
              {empresas.length}
            </span>
          )}
          <ChevronDown className={`w-4 h-4 transition-[rotate] duration-150 ${aberto ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>

        {aberto && (
          <div
            ref={painelRef}
            id={id}
            className="absolute start-0 sm:start-auto sm:end-0 top-full mt-2 z-20 w-64 max-w-[calc(100vw-3rem)] rounded-2xl bg-white p-2 shadow-lg ring-1 ring-black/5"
          >
            <fieldset>
              <legend className="px-2 pt-1 pb-2 text-xs font-semibold text-gray-600 uppercase tracking-wider">Empresas</legend>
              {doTipo.map(f => (
                <label
                  key={f.player}
                  className="flex items-center gap-3 min-h-11 sm:min-h-9 px-2 rounded-lg text-sm text-gray-800 cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={empresas.includes(f.player)}
                    onChange={() => filtro.alternarEmpresa(f.player)}
                    className="w-4 h-4 accent-azul-600"
                  />
                  <span className="flex-1">{f.player}</span>
                  {tipo === 'todas' && (
                    <span className="text-xs text-gray-500">{opcoes.find(o => o.valor === tipoDe(f))?.curto}</span>
                  )}
                </label>
              ))}
            </fieldset>
            {empresas.length > 0 && (
              <button
                type="button"
                onClick={filtro.desmarcarEmpresas}
                className="w-full min-h-11 sm:min-h-9 mt-1 px-2 rounded-lg text-start text-sm font-medium text-azul-600 hover:bg-azul-50"
              >
                Desmarcar empresas
              </button>
            )}
          </div>
        )}
      </div>
      <p role="status" className="sr-only">
        Mostrando {visiveis.length} de {itens.length} {unidade}
      </p>
    </div>
  );
}

const TIPOS_PLATAFORMA: OpcaoTipo[] = [
  { valor: 'todas', rotulo: 'Todas', curto: '' },
  { valor: 'Plataforma privada', rotulo: 'Privadas', curto: 'Privada' },
  { valor: 'Plataforma pública', rotulo: 'Públicas', curto: 'Pública' },
];

// ── Grade bento ──
// Para seções de vários cards cujo conteúdo varia muito de um para outro.
// 'denso' (cards longos): duas colunas; o card que sobra sozinho na última
//   linha ocupa a linha inteira e, por container query (@container), reorganiza
//   o próprio conteúdo na horizontal.
// 'leve' (cards curtos): linhas de até três no desktop, distribuídas por igual
//   (5 = 3 + 2, 4 = 2 + 2, 7 = 3 + 2 + 2); numa linha de dois, o card com
//   bem mais texto fica mais largo (4/6 contra 2/6).
// A ordem editorial dos cards nunca muda.
const SPAN_LG_BENTO: Record<number, string> = { 2: 'lg:col-span-2', 3: 'lg:col-span-3', 4: 'lg:col-span-4', 6: 'lg:col-span-6' };

function linhasBento(n: number) {
  const linhas = Math.ceil(n / 3);
  const base = Math.floor(n / linhas);
  const extra = n % linhas;
  return Array.from({ length: linhas }, (_, i) => base + (i < extra ? 1 : 0));
}

function spansBento(tipo: 'denso' | 'leve', n: number, pesos: number[], desde: 'md' | 'lg') {
  const sozinho = n % 2 === 1;
  const larguraTotal = desde === 'md' ? 'md:col-span-2' : 'lg:col-span-2';
  if (tipo === 'denso') return Array.from({ length: n }, (_, i) => (sozinho && i === n - 1 ? larguraTotal : ''));
  const spans: string[] = [];
  let k = 0;
  for (const tamanho of linhasBento(n)) {
    if (tamanho === 2) {
      const a = pesos[k] || 1, b = pesos[k + 1] || 1;
      const [sa, sb] = a / b >= 1.4 ? [4, 2] : b / a >= 1.4 ? [2, 4] : [3, 3];
      spans.push(SPAN_LG_BENTO[sa], SPAN_LG_BENTO[sb]);
    } else {
      for (let j = 0; j < tamanho; j++) spans.push(SPAN_LG_BENTO[6 / tamanho]);
    }
    k += tamanho;
  }
  // No tablet (duas colunas), o card que sobra ocupa a linha inteira.
  return spans.map((s, i) => (sozinho && i === n - 1 ? `md:col-span-2 ${s}` : s));
}

function BentoGrid({ tipo, desde = 'md', className = '', children }: { tipo: 'denso' | 'leve'; desde?: 'md' | 'lg'; className?: string; children: ReactNode }) {
  const itens = Children.toArray(children);
  const ref = useRef<HTMLDivElement>(null);
  const [pesos, setPesos] = useState<number[]>([]);

  // O peso de cada card é o tamanho do texto dele, medido antes da pintura.
  useLayoutEffect(() => {
    if (tipo !== 'leve' || !ref.current) return;
    const filhos = ref.current.children;
    const novos: number[] = [];
    for (let i = 0; i < filhos.length; i++) novos.push((filhos[i].textContent ?? '').length);
    setPesos(p => (p.length === novos.length && p.every((v, i) => v === novos[i]) ? p : novos));
  });

  const spans = spansBento(tipo, itens.length, pesos, desde);
  const colunas = tipo === 'leve' ? 'md:grid-cols-2 lg:grid-cols-6' : desde === 'md' ? 'md:grid-cols-2' : 'lg:grid-cols-2';
  return (
    <div ref={ref} className={`grid ${colunas} ${className}`}>
      {itens.map((item, i) => (
        <div key={isValidElement(item) && item.key != null ? item.key : i} className={`@container flex flex-col *:flex-1 ${spans[i]}`}>
          {item}
        </div>
      ))}
    </div>
  );
}

function RadarFuncionalidades({ itens }: { itens: Plataforma[] }) {
  const filtro = useFiltros(itens, f => f.mercado);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mb-5">
        <div className="flex items-center gap-2">
          <img src={radarIcone} alt="" width={234} height={229} className="h-6 w-auto" />
          <h3 className="text-xl font-bold text-navy-900">Radar de funcionalidades</h3>
        </div>
        <BarraFiltros id="radar-filtro-empresas" rotulo="Filtrar plataformas por tipo" unidade="plataformas" opcoes={TIPOS_PLATAFORMA} filtro={filtro} />
      </div>

      <BentoGrid tipo="denso" className="gap-5 mb-8">
        {filtro.visiveis.map((f, i) => (
          <motion.div
            key={f.player}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col @3xl:grid @3xl:grid-cols-2 @3xl:gap-x-10 @3xl:content-start"
          >
            <div>
            <div className="flex items-start justify-between gap-3 mb-1 flex-wrap">
              <h4 className="font-bold text-gray-900 text-lg leading-snug">{f.player}</h4>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                  f.mercado === 'Plataforma pública' ? 'bg-ambar-100 text-ambar-700' : 'bg-azul-100 text-azul-700'
                }`}
              >
                {f.mercado}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-4">{f.produto}</p>

            <div className="flex flex-wrap gap-1.5 mb-4">
              {f.publicos.map(p => (
                <span key={p} className="px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-600">
                  {p}
                </span>
              ))}
            </div>

            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">O que está no produto</p>
            <p className="text-sm md:text-xs text-gray-700 leading-relaxed mb-4">{f.entregue}</p>

            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">O que isso significa</p>
            <p className="text-sm md:text-xs text-gray-700 leading-relaxed mb-5">{f.leitura}</p>
            </div>
            <div className="flex flex-col">

            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">Histórico no Radar</p>
            <LinhaDoTempo trilha={f.historico} rotulo={`Histórico de ${f.player} por edição`} className="bg-gray-50 rounded-xl px-4 py-3.5 mb-5" />

            <a
              href={f.fonte}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-azul-600 hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {f.fonteLabel}
            </a>
            </div>
          </motion.div>
        ))}
      </BentoGrid>
    </>
  );
}

const TIPOS_MERCADO: OpcaoTipo[] = [
  { valor: 'todas', rotulo: 'Todos', curto: '' },
  { valor: 'privado', rotulo: 'Privado', curto: 'Privado' },
  { valor: 'publico', rotulo: 'Público', curto: 'Público' },
];

const TOM_TABELA = {
  privado: { barra: 'bg-azul-600', thead: 'bg-azul-50', th: 'text-azul-700', par: 'bg-white hover:bg-azul-50/30', impar: 'bg-azul-50/20 hover:bg-azul-50/40' },
  publico: { barra: 'bg-rosa-600', thead: 'bg-ambar-50', th: 'text-ambar-700', par: 'bg-white hover:bg-ambar-50/30', impar: 'bg-ambar-50/20 hover:bg-ambar-50/40' },
};

function ConcorrenciaDireta({ privado, publico }: { privado: LinhaConcorrencia[]; publico: LinhaConcorrencia[] }) {
  const todas = [...privado.map(l => ({ ...l, mercado: 'privado' })), ...publico.map(l => ({ ...l, mercado: 'publico' }))];
  const filtro = useFiltros(todas, l => l.mercado);
  const tabelas = (['privado', 'publico'] as const)
    .map(m => ({ mercado: m, linhas: filtro.visiveis.filter(l => l.mercado === m) }))
    .filter(t => t.linhas.length > 0);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mb-5">
        <h3 className="text-xl font-bold text-navy-900">Concorrência direta</h3>
        <BarraFiltros id="concorrencia-filtro-empresas" rotulo="Filtrar concorrentes por mercado" unidade="concorrentes" opcoes={TIPOS_MERCADO} filtro={filtro} />
      </div>

      {tabelas.map(({ mercado, linhas }) => {
        const tom = TOM_TABELA[mercado];
        return (
          <div key={mercado} className="mb-12">
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-1.5 h-5 rounded-full ${tom.barra}`} />
              <h4 className="text-base font-bold text-navy-900">{mercado === 'privado' ? 'Mercado privado' : 'Mercado público'}</h4>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className={tom.thead}>
                    {['Player', 'Grupo / Soluções', 'Movimento observado', 'Posição diante da evidência', 'Exposição', 'Impacto'].map(h => (
                      <th key={h} className={`px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider ${tom.th}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {linhas.map((row, i) => (
                    <tr key={row.player} className={`${i % 2 === 0 ? tom.par : tom.impar} transition-colors`}>
                      <td className="px-5 py-4 font-semibold text-gray-900 whitespace-nowrap">{row.player}</td>
                      <td className="px-5 py-4 text-gray-600 text-sm md:text-xs leading-relaxed">{row.grupo}</td>
                      <td className="px-5 py-4 text-gray-600 text-sm md:text-xs leading-relaxed">{row.movimento}</td>
                      <td className="px-5 py-4 text-gray-600 text-sm md:text-xs leading-relaxed">{row.estrategia}</td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${row.exposicao === 'Baixa' ? 'bg-green-100 text-green-700' : 'bg-amarelo-100 text-amarelo-800'}`}>
                          {row.exposicao}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${row.impacto === 'Alto' ? 'bg-red-100 text-red-700' : 'bg-azul-100 text-azul-700'}`}>
                          {row.impacto}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState('insight');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [currentView, setCurrentView] = useState<View>('main');
  const [modoLeitura, setModoLeitura] = useState<ModoLeitura>('completa');
  const [paginaArquivo, setPaginaArquivo] = useState(1);
  const [artigoAberto, setArtigoAberto] = useState<string | null>(slugDoArtigoNaUrl);
  const gradeArquivoRef = useRef<HTMLDivElement>(null);
  const totalPaginasArquivo = Math.ceil(ARQUIVO.length / POR_PAGINA_ARQUIVO);
  const inicioArquivo = (paginaArquivo - 1) * POR_PAGINA_ARQUIVO;
  const edicoesDaPagina = ARQUIVO.slice(inicioArquivo, inicioArquivo + POR_PAGINA_ARQUIVO);

  // Troca a página do arquivo e leva o leitor ao início da grade: rola só se
  // o topo da grade estiver fora da tela e move o foco para ela, para quem
  // navega por teclado ou leitor de tela continuar da primeira edição.
  const irParaPaginaArquivo = (pagina: number) => {
    setPaginaArquivo(pagina);
    const grade = gradeArquivoRef.current;
    if (!grade) return;
    if (grade.getBoundingClientRect().top < 96) {
      const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      grade.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth', block: 'start' });
    }
    grade.focus({ preventScroll: true });
  };
  const modoExecutivo = modoLeitura === 'executiva';
  const secoesVisiveis = SECOES.filter(s => !modoExecutivo || s.executiva);

  useEffect(() => {
    const handleScroll = () => {
      const current = secoesVisiveis.map(s => s.id).find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 100 && rect.bottom >= 100;
        }
        return false;
      });
      if (current) setActiveSection(current);
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [modoLeitura]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Artigos do Hub: cada um tem endereço próprio (?artigo=slug), então o link
  // pode ser compartilhado e o botão Voltar do navegador funciona.
  useEffect(() => {
    const aoNavegar = () => setArtigoAberto(slugDoArtigoNaUrl());
    window.addEventListener('popstate', aoNavegar);
    return () => window.removeEventListener('popstate', aoNavegar);
  }, []);

  const abrirArtigo = (slug: string) => {
    window.history.pushState(null, '', `${window.location.pathname}?artigo=${slug}`);
    setArtigoAberto(slug);
    window.scrollTo({ top: 0 });
  };

  const fecharArtigo = () => {
    window.history.pushState(null, '', window.location.pathname);
    setArtigoAberto(null);
    setTimeout(() => document.getElementById('artigos')?.scrollIntoView({ block: 'start' }), 80);
  };

  const goToEdicao = (view: View) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const artigoDaUrl = ARTIGOS.find(a => a.slug === artigoAberto);
  if (artigoDaUrl) {
    return <ArtigoPagina artigo={artigoDaUrl} onBack={fecharArtigo} />;
  }

  if (currentView === 'edicao-novembro-2026') {
    return (
      <EdicaoNovembro2026
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-outubro-2026') {
    return (
      <EdicaoOutubro2026
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-setembro-2026-b') {
    return (
      <EdicaoSetembro2026B
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-setembro-2026') {
    return (
      <EdicaoSetembro2026
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-agosto-2026-b') {
    return (
      <EdicaoAgosto2026B
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-agosto-2026') {
    return (
      <EdicaoAgosto2026
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-julho-2026') {
    return (
      <EdicaoJulho2026
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-junho-2026-b') {
    return (
      <EdicaoJunho2026B
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-junho-2026') {
    return (
      <EdicaoJunho2026
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-maio-2026') {
    return (
      <EdicaoMaio2026
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  if (currentView === 'edicao-abril-2026') {
    return (
      <EdicaoAbril2026
        onBack={() => goToEdicao('main')}
        onBackToEdicoes={() => {
          setCurrentView('main');
          setTimeout(() => {
            const el = document.getElementById('edicoes');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
        }}
        mascote={radarIcone}
        mascoteInverso={radarIconeClaro}
      />
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-white">
      <a
        href="#insight"
        onClick={e => { e.preventDefault(); scrollToSection('insight'); }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-azul-600 focus:text-white focus:rounded-lg focus:text-sm focus:font-medium"
      >
        Pular para o conteúdo
      </a>
      {/* Header Fixo */}
      <header className="fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-xl z-50 border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-5 md:px-8">

          {/* Masthead — identidade à esquerda, procedência à direita */}
          <div className="flex items-center justify-between gap-4 h-14 md:h-[60px]">

            <div className="flex items-center gap-3.5 min-w-0">
              <img src={radarLogo} alt="Radar" className="h-7 md:h-8 w-auto shrink-0" />
              <span aria-hidden="true" className="hidden lg:block w-px h-7 bg-gray-200" />
              <span className="hidden lg:block text-[11px] leading-snug text-gray-500 max-w-[10.5rem]">Inteligência Estratégica de IA na Educação</span>
            </div>

            <div className="hidden sm:flex items-center gap-5 shrink-0">
              <div className="text-right leading-none">
                <span className="block text-[11px] font-bold text-azul-600 uppercase tracking-[0.16em]">Edição #15</span>
                <span className="block text-[11px] text-gray-500 mt-1.5 tabular-nums">7–25 nov 2026</span>
              </div>
              <div className="w-px h-9 bg-gray-200" />
              <img src={hubLogo} alt="Hub de IA, Produto e Experiência" className="h-9 w-auto" />
            </div>
          </div>

          {/* Sumário da edição — indicador de seção em vez de pílula */}
          <nav aria-label="Seções desta edição" className="flex items-center justify-start md:justify-center gap-0.5 border-t border-gray-100 overflow-x-auto flex-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {secoesVisiveis.map(item => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                aria-current={activeSection === item.id ? 'true' : undefined}
                className={`relative px-3 py-2.5 text-xs whitespace-nowrap transition-colors ${
                  activeSection === item.id
                    ? 'text-azul-600 font-semibold'
                    : 'text-gray-500 font-medium hover:text-navy-900'
                }`}
              >
                {item.label}
                {activeSection === item.id && (
                  <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-[2px] bg-azul-600 rounded-full" />
                )}
              </button>
            ))}
          </nav>

        </div>
      </header>

      {/* ── INSIGHT DA QUINZENA ── */}
      <section id="insight" className="relative pt-[97px] md:pt-[101px] bg-white">
        {/* Faixa navy com as formas orgânicas da identidade do Hub */}
        <div className="relative overflow-hidden bg-navy-900 text-white">
          <svg
            aria-hidden="true"
            viewBox="0 0 400 600"
            preserveAspectRatio="xMaxYMid slice"
            className="pointer-events-none absolute inset-y-0 right-0 h-full w-full md:w-[40vw] opacity-25 md:opacity-100"
          >
            <path d="M400 0H118c-40 92 32 172 132 192 80 16 120 60 150 90z" className="fill-azul-600" />
            <path d="M400 330c-100-10-160 50-190 120-30 70-90 120-170 150h360z" className="fill-lilas-500" />
            <path d="M20 592c100-30 150-90 180-162 35-80 100-130 200-130v45c-80 0-128 40-156 105-34 80-94 135-174 150z" className="fill-amarelo-400" />
            <g className="fill-white" opacity="0.6">
              {[0, 1, 2, 3].map(l => [0, 1, 2, 3, 4].map(c => (
                <circle key={`${l}-${c}`} cx={300 + c * 18} cy={470 + l * 18} r="2.4" />
              )))}
            </g>
          </svg>

          <div className="relative max-w-6xl mx-auto px-6 pt-14 md:pt-24 pb-44 md:pb-52">
            <motion.div
              initial="oculto"
              animate="visivel"
              variants={{ visivel: { transition: { staggerChildren: 0.1 } } }}
              className="md:max-w-[56%]"
            >
              <motion.div
                variants={{ oculto: { opacity: 0, y: 16 }, visivel: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
                className="flex items-center gap-2.5 mb-6"
              >
                <Sparkles className="w-4 h-4 text-amarelo-400" strokeWidth={2} />
                <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/75">Insight da quinzena</span>
              </motion.div>

              <motion.h1
                variants={{ oculto: { opacity: 0, y: 16 }, visivel: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
                className="text-[clamp(2rem,3.8vw,3.25rem)] text-white font-extrabold mb-7 leading-[1.08] tracking-[-0.025em] text-balance"
              >
                A regra saiu e põe a IA na mão do professor. <span className="text-amarelo-400">Quem não der à escola o controle de cada recurso corre o risco de ser trocado.</span>
              </motion.h1>

              <motion.p
                variants={{ oculto: { opacity: 0, y: 16 }, visivel: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } } }}
                className="text-base md:text-[17px] text-white/80 leading-[1.7]"
              >
                Em 10 de novembro, o MEC homologou as diretrizes do CNE para a IA na educação, e a resolução saiu no Diário Oficial dois dias depois: a pré-correção de redação por IA só vale como apoio à correção do professor, as crianças da educação infantil não usam IA nem com mediação, e dados de alunos não podem treinar modelos de terceiros. A varredura das outras frentes trouxe três modelos novos em dez dias, uma proposta inglesa de certificar produtos de IA para escolas e, nos EUA, três das quatro maiores redes públicas avaliando trocar a Busca do Google porque não conseguem desligar as respostas de IA. E uma revisão de Stanford encontrou resultados mais promissores nas ferramentas que apoiam o professor do que nas que falam com o aluno. <strong className="font-semibold text-white">A IA entra na escola pelo professor, e a escola quer decidir cada recurso que chega ao aluno</strong>.
              </motion.p>
            </motion.div>
          </div>
        </div>

        {/* Bloco de tensão sobreposto à borda da faixa */}
        <div className="relative max-w-6xl mx-auto px-6 -mt-28 md:-mt-32 pb-16">
          <div className="bg-white rounded-3xl p-6 md:p-9 shadow-[0_1px_2px_rgba(1,34,112,0.06),0_16px_40px_-16px_rgba(1,34,112,0.28)]">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-gray-500 mb-6">A tensão que organiza esta edição</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="border-l-2 border-green-500 pl-4">
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <p className="text-xs font-bold text-green-700 uppercase tracking-wide">O que a evidência sustenta</p>
                    </div>
                    <p className="text-sm md:text-xs text-gray-700 leading-relaxed">
                      A IA que trabalha com o professor: a regra brasileira admite a pré-correção como apoio à correção do professor, que lê a produção inteira e decide a nota, e a revisão de Stanford viu resultados mais promissores nas ferramentas para ele.
                    </p>
                  </div>
                  <div className="border-l-2 border-red-400 pl-4">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertCircle className="w-4 h-4 text-red-500" />
                      <p className="text-xs font-bold text-red-700 uppercase tracking-wide">O que ela derruba</p>
                    </div>
                    <p className="text-sm md:text-xs text-gray-700 leading-relaxed">
                      A ideia de que o tamanho do fornecedor garante o lugar na escola: grandes redes americanas avaliam trocar a Busca do Google por buscadores que deixam desligar a IA. E a ideia de que dá para vender IA conversacional aos alunos dos anos iniciais: a regra brasileira a afasta dessa etapa.
                    </p>
                  </div>
                </div>
                <div className="mt-7 pt-6 border-t border-gray-100">
                  <p className="text-sm md:text-xs text-gray-800 leading-relaxed">
                    <span className="font-bold text-azul-600">A conclusão:</span> a regra deu o desenho, e as redes americanas mostraram o risco de ignorá-lo. O fornecedor que entregar <em>a IA com o professor no fluxo, o controle por recurso e por etapa e o cuidado com os dados do aluno</em> usa os 12 meses de adequação a seu favor.
                  </p>
                </div>
          </div>
        </div>
      </section>

      {/* ── SELETOR DE MODO DE LEITURA ── */}
      <section className="py-10 px-6 bg-white border-y border-gray-100">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-6">
            <h2 className="text-sm font-bold text-navy-900 mb-1">Como você quer ler esta edição?</h2>
            <p className="text-xs text-gray-600">Você pode trocar a qualquer momento.</p>
          </div>

          <div role="radiogroup" aria-label="Modo de leitura" className="grid sm:grid-cols-2 gap-4">
            {[
              {
                valor: 'executiva' as ModoLeitura,
                icone: <Target className="w-4 h-4" />,
                titulo: 'Leitura executiva',
                tempo: '3 min · 3 seções',
                desc: 'A mudança da quinzena e o que fazer com ela.',
              },
              {
                valor: 'completa' as ModoLeitura,
                icone: <LayoutList className="w-4 h-4" />,
                titulo: 'Leitura aprofundada',
                tempo: '15 min · edição completa',
                desc: 'Inclui evidências, concorrência, casos de fora e o que entra no roadmap.',
              },
            ].map(opcao => {
              const selecionado = modoLeitura === opcao.valor;
              return (
                <button
                  key={opcao.valor}
                  role="radio"
                  aria-checked={selecionado}
                  onClick={() => setModoLeitura(opcao.valor)}
                  className={`text-left rounded-2xl border-2 p-5 transition-all ${
                    selecionado
                      ? 'border-azul-600 bg-azul-50/50 shadow-sm'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span className={selecionado ? 'text-azul-600' : 'text-gray-600'}>{opcao.icone}</span>
                      <span className={`font-bold text-sm ${selecionado ? 'text-azul-600' : 'text-gray-900'}`}>
                        {opcao.titulo}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-colors ${
                        selecionado ? 'bg-azul-600 border-azul-600' : 'border-gray-300 bg-white'
                      }`}
                    >
                      {selecionado && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                    </span>
                  </div>
                  <p className={`text-xs font-semibold mb-2 ${selecionado ? 'text-rosa-600' : 'text-gray-600'}`}>
                    {opcao.tempo}
                  </p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{opcao.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── ARTIGOS DO HUB ── */}
      <ChamadaArtigos onAbrir={abrirArtigo} />

      {/* ── RESUMO EXECUTIVO ── */}
      <section id="resumo" className="py-16 md:py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <FileText className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Resumo executivo</span>
            </div>

            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              O que mudou e <span className="text-azul-600">o que decidir</span>
            </h2>
            <p className="text-gray-600 mb-10 text-base max-w-3xl text-pretty">
              Sete pontos para a liderança, cada um com a decisão que exige.
            </p>

            <BentoGrid tipo="leve" className="gap-5">
              {[
                {
                  tag: "Regra em vigor",
                  tagCor: "bg-azul-100 text-azul-700",
                  conclusao: "A regra brasileira de IA na educação está valendo: vedações imediatas, 12 meses para adequar e IA conversacional fora do alcance dos anos iniciais",
                  raciocinio: "O MEC homologou o parecer do CNE em 10 de novembro, e a Resolução CNE/CP nº 1/2026 saiu no Diário Oficial em 12 de novembro. As vedações valem desde a publicação; redes e instituições, públicas e privadas, têm 12 meses para adequar políticas, práticas e contratos. A norma proíbe o uso de IA pelas crianças da educação infantil, mesmo com mediação, e afasta a IA generativa e conversacional dos alunos dos anos iniciais.",
                  decisao: "Fazer agora o mapa do que cada recurso já cumpre, por etapa, começando pelas vedações e pelo que conversa com o aluno até o 5º ano."
                },
                {
                  tag: "Hipótese confirmada",
                  tagCor: "bg-green-100 text-green-700",
                  conclusao: "A correção em dois turnos, recomendada desde a edição #13, é o que a regra exige",
                  raciocinio: "A resolução admite a pré-correção de redações e provas dissertativas por IA exclusivamente como apoio preparatório da correção do professor. Segundo guias de entidades do setor, o professor lê a produção inteira e decide, sem aprovar em bloco a sugestão do sistema.",
                  decisao: "Tratar a correção em dois turnos como requisito de conformidade, com a leitura do professor registrada, e não como diferencial opcional."
                },
                {
                  tag: "Mudança de padrão",
                  tagCor: "bg-azul-100 text-azul-700",
                  conclusao: "Três das quatro maiores redes americanas avaliam trocar a Busca do Google porque não conseguem desligar a IA",
                  raciocinio: "Nova York, Los Angeles e Chicago avaliam buscadores que deixam desligar as respostas de IA, como Bing e DuckDuckGo, segundo o New York Times. Mais de 500 funcionários e terceirizados do Google assinaram uma petição pedindo a Busca sem IA para as escolas.",
                  decisao: "Garantir que cada recurso de IA do produto possa ser desligado sem levar junto a função em que está embutido."
                },
                {
                  tag: "Tese revista",
                  tagCor: "bg-ambar-100 text-ambar-700",
                  conclusao: "As ferramentas para o professor mostram mais resultado do que as que falam com o aluno",
                  raciocinio: "Uma revisão do centro SCALE, da Universidade de Stanford, encontrou resultados mais promissores nas ferramentas que apoiam o professor e evidência fraca e mista nas voltadas ao aluno, cujos ganhos podem sumir quando ele é avaliado sem a IA.",
                  decisao: "Priorizar os recursos para o professor e exigir avaliação sem IA dos recursos para o aluno."
                },
                {
                  tag: "Tecnologia",
                  tagCor: "bg-azul-100 text-azul-700",
                  conclusao: "Três modelos de fronteira saíram em dez dias, e escolher o modelo do primeiro turno da correção passa a ser questão de custo",
                  raciocinio: "A Anthropic lançou o Claude Fable 5.2 em 9 de novembro, a OpenAI lançou o GPT-6.2 Astra e Sol em 17 de novembro, e o Google lançou o Gemini 4 Neon em 18 de novembro. Segundo a cobertura, o Fable 5.2 custa cerca de 20% menos que o 5.1, e o Neon custa US$ 3 por milhão de tokens de entrada e US$ 15 de saída. Desempenho e preço são declarações das empresas; o desempenho em manuscrito em português não foi verificado.",
                  decisao: "Testar os modelos numa amostra de redações manuscritas reais antes de fixar o do primeiro turno, com contrato que impeça o uso de dados de alunos para treinar modelos de terceiros."
                },
                {
                  tag: "Referência externa",
                  tagCor: "bg-gray-200 text-gray-700",
                  conclusao: "A Inglaterra propõe certificar produtos de IA para escolas, e autoridades de privacidade pedem avaliação de impacto antes do uso",
                  raciocinio: "Em 10 de novembro, o Departamento de Educação da Inglaterra abriu consulta, até 4 de fevereiro de 2027, sobre um selo de segurança para ferramentas de IA generativa e de aprendizagem personalizada voltadas ao aluno, entre outras. O selo seria voluntário e levaria ao menos 18 meses para sair. Em meados de novembro, a Assembleia Global de Privacidade adotou, sem efeito vinculante, uma resolução sobre IA na educação.",
                  decisao: "Usar os critérios dessas propostas e o rubric de Maryland como base da ficha de cada recurso de IA e acompanhar a consulta inglesa."
                },
                {
                  tag: "Mercado público",
                  tagCor: "bg-gray-200 text-gray-700",
                  conclusao: "A educação básica da Cogna perdeu 18,6% da receita no 3º trimestre, com menos PNLD e vendas a governos mais lentas",
                  raciocinio: "No resultado do 3º trimestre, divulgado em novembro, a Cogna informou receita líquida de R$ 315,5 milhões na educação básica, queda de 18,6%, com EBITDA recorrente negativo. A empresa atribuiu o resultado à sazonalidade, à menor receita do PNLD e à lentidão das vendas a governos num ano eleitoral. Não localizamos menção a IA na cobertura do resultado.",
                  decisao: "Levantar com Finanças qual parte da nossa receita acompanha o ciclo do PNLD e as compras de governo."
                },
].map((item, i) => (
                <div key={i} className="bg-white p-6 rounded-xl border-l-4 border-rosa-600 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${item.tagCor}`}>{item.tag}</span>
                  </div>
                  <p className="font-bold text-gray-900 mb-2 text-base">{item.conclusao}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.raciocinio}</p>
                  <div className="bg-azul-50 rounded-lg px-4 py-2.5">
                    <p className="text-sm md:text-xs text-gray-700 leading-relaxed">
                      <span className="font-semibold text-azul-600">Decisão:</span> {item.decisao}
                    </p>
                  </div>
                </div>
              ))}
            </BentoGrid>

          </motion.div>
        </div>
      </section>

      {/* Seções da leitura aprofundada — ocultas na leitura executiva */}
      {!modoExecutivo && (
        <>
      {/* ── SINAIS DA QUINZENA ── */}
      <section id="movimentos" className="py-16 md:py-20 px-6 bg-fundo-azul/70">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Zap className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Sinais da quinzena</span>
            </div>
            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              Uma manchete, <span className="text-azul-600">cinco outros movimentos</span>
            </h2>
            <p className="text-gray-600 mb-10 text-base max-w-3xl text-pretty">
              O primeiro sinal é a manchete da quinzena, a regra brasileira. Os outros cinco saíram de uma varredura independente de produto, concorrência, tecnologia, regulação, pedagogia e mercado, e nem todos se ligam à manchete. Os fatos centrais são de 7 a 25 de novembro; o contexto anterior vem datado no cartão.
            </p>

            <BentoGrid tipo="denso" className="gap-6">
              {[
                {
                  titulo: "A regra brasileira de IA na educação entrou em vigor, com a nota nas mãos do professor",
                  empresa: "MEC · CNE",
                  data: "10–12 nov/2026",
                  consolida: "Homologação do Parecer CNE/CP nº 15/2026 · Resolução CNE/CP nº 1/2026 no Diário Oficial · regras por etapa, para avaliação e para dados",
                  resumo: "Em 10 de novembro, o ministro Leonardo Barchini homologou o parecer do CNE com as diretrizes para o uso de IA em toda a educação brasileira, pública e privada, e a Resolução CNE/CP nº 1/2026 saiu no Diário Oficial em 12 de novembro. As vedações valem desde a publicação, e redes e instituições têm 12 meses para adequar políticas, práticas e contratos. Na avaliação, a resolução admite a pré-correção de redações e provas dissertativas por IA exclusivamente como apoio preparatório da correção do professor; segundo guias de entidades do setor, o professor lê a produção inteira e não pode aprovar em bloco a sugestão do sistema, e resultados com efeito sobre a vida escolar exigem validação humana prévia e documentada. Por etapa, a norma proíbe o uso de IA pelas crianças da educação infantil, mesmo com mediação, e afasta a IA generativa e conversacional dos alunos dos anos iniciais; nos anos finais, segundo a Agência Brasil, o uso depende da mediação do professor. Ficam vedados ainda o reconhecimento automatizado de emoções, a vigilância biométrica contínua, o uso de dados de estudantes para publicidade direcionada e o uso de dados de crianças e adolescentes para treinar modelos de terceiros. Adotar IA é facultativo, mas quem adotar segue as regras. Para a Unesco, que participou da elaboração, o letramento digital dos alunos tem de vir antes do uso.",
                  impacto: "Com força de regra nacional, ela descreve o fluxo que as edições #13 e #14 recomendaram: a IA lê primeiro, o professor lê tudo e decide. Ao mesmo tempo, fecha a porta para a IA que conversa com o aluno até o 5º ano e põe os contratos com fornecedores sob exigência de governança e de cuidado com os dados. Quem já separa sugestão e nota, controla recurso por série e não usa dado de aluno para treinar modelo sai na frente; quem oferece conversa com os alunos dos anos iniciais tem de mudar o produto.",
                  professor: "Ganha respaldo para usar a IA na pré-correção, desde que leia cada produção inteira e decida a nota.",
                  aluno: "Até o 5º ano, deixa de conversar com IA na escola; nos anos finais, usa com a mediação do professor.",
                  gestor: "Tem 12 meses para adequar políticas e contratos, e as vedações já valem.",
                  roadmap: "Mapear cada recurso por etapa, separar sugestão e nota com registro da leitura do professor e revisar o uso de dados de alunos em contratos e modelos.",
                  fonte: "https://agenciabrasil.ebc.com.br/educacao/noticia/2026-11/mec-aprova-diretrizes-para-uso-de-ia-em-cada-etapa-da-educacao",
                  color: "from-azul-700 to-azul-800"
                },
                {
                  titulo: "Três das quatro maiores redes americanas avaliam trocar a Busca do Google porque não conseguem desligar a IA",
                  empresa: "Google · Nova York, Los Angeles e Chicago",
                  data: "9–18 nov/2026",
                  consolida: "Protesto em Chicago · petição de funcionários do Google · três das quatro maiores redes avaliam outros buscadores",
                  resumo: "O padrão anunciado pelo Google em 3 de novembro deixa a escola ligar a Busca sem o Gemini, mas a Busca continua com as respostas de IA. Em Chicago, pais e professores protestaram, e a rede disse que pode procurar outras soluções de busca se não houver uma Busca sem IA. Mais de 500 funcionários e terceirizados do Google assinaram uma petição pedindo que as escolas possam usar a Busca sem os recursos de IA, segundo a Bloomberg e o Engadget. Em 18 de novembro, o New York Times informou que Nova York, Los Angeles e Chicago, três das quatro maiores redes públicas do país, avaliam buscadores como Bing e DuckDuckGo, que permitem desligar as respostas de IA. Nova York disse que segue conversando com o Google e não decidiu.",
                  impacto: "Na edição #14, o Google pôs nas mãos da escola a decisão de ligar a IA, mas deixou de fora o recurso mais usado. Duas semanas depois, três das maiores redes do país mostram que, sem interruptor, a escola considera trocar de fornecedor, mesmo um com o peso do Google. É o mesmo recado da regra brasileira: a escola quer decidir recurso por recurso.",
                  professor: "Pode ter de trocar o buscador que usa com a turma.",
                  aluno: "Pode passar a pesquisar num buscador sem respostas de IA.",
                  gestor: "Ganha poder de negociação: a troca de fornecedor passa a ser ameaça crível.",
                  roadmap: "Nenhum recurso de IA embutido sem interruptor próprio, inclusive dentro das funções que a escola considera essenciais.",
                  fonte: "https://gizmodo.com/nyc-la-and-chicago-school-districts-all-discussing-alternatives-to-ai-pilled-google-2000842174",
                  color: "from-rosa-600 to-rosa-700"
                },
                {
                  titulo: "Uma revisão de Stanford encontrou mais resultado nas ferramentas para o professor do que nas que falam com o aluno",
                  empresa: "Stanford SCALE",
                  data: "13 nov/2026",
                  consolida: "Atualização da revisão de evidências sobre IA na educação básica · poucos estudos causais · ganho do aluno que pode sumir sem a IA",
                  resumo: "Em novembro, o SCALE, centro de pesquisa da Universidade de Stanford, atualizou a revisão das evidências sobre IA na educação básica, publicada pela primeira vez em março. Segundo a Chalkbeat e a Education Week, entre as centenas de pesquisas reunidas, poucas são estudos causais, que medem se a ferramenta mudou o resultado. As ferramentas que apoiam o professor mostram resultados mais promissores; as voltadas ao aluno têm evidência fraca e mista, um pouco melhor quando o aluno usa a IA para estudar e praticar. E os ganhos podem diminuir ou sumir quando o aluno é avaliado sem a IA. A pesquisadora Susanna Loeb disse que vai levar tempo até que se possa afirmar quais são os efeitos da IA sobre os alunos.",
                  impacto: "Junta as peças das últimas edições: o tutor que empatou com o humano na aula sem mudar a prova (#14) e o assistente que baixou a nota quando só foi oferecido (#13). O que tem evidência mais favorável hoje é a IA que apoia o professor, que é também o que a regra brasileira privilegia. Para os recursos do aluno, o que conta é o resultado medido sem a IA.",
                  professor: "Os recursos que apoiam o trabalho dele são os que têm evidência mais favorável.",
                  aluno: "Pode ir bem com a IA e pior sem ela, se o recurso fizer o trabalho por ele.",
                  gestor: "Ganha critério: pedir resultado medido sem a IA para qualquer recurso voltado ao aluno.",
                  roadmap: "Medir os recursos do aluno numa avaliação feita sem IA e priorizar os recursos para o professor.",
                  fonte: "https://www.chalkbeat.org/2026/11/13/ai-research-review-shows-tools-help-teachers-more-than-students/",
                  color: "from-azul-600 to-azul-700"
                },
                {
                  titulo: "Três modelos de fronteira saíram em dez dias, e o custo de testar a pré-correção de redação cai",
                  empresa: "Anthropic · OpenAI · Google",
                  data: "9–18 nov/2026",
                  consolida: "Claude Fable 5.2 · GPT-6.2 Astra e Sol · Gemini 4 Neon · melhorias de visão e de preço declaradas pelas empresas",
                  resumo: "Em 9 de novembro, a Anthropic lançou o Claude Fable 5.2, na API e nos planos pagos, com melhorias em programação, raciocínio e visão e, segundo a cobertura, preço de API cerca de 20% menor que o do Fable 5.1. Em 17 de novembro, a OpenAI lançou o GPT-6.2 Astra, para trabalho profissional exigente, e o GPT-6.2 Sol, para uso cotidiano, disponíveis nos planos Plus, Pro, Enterprise e Edu. Em 18 de novembro, o Google lançou o Gemini 4 Neon, a US$ 3 por milhão de tokens de entrada e US$ 15 de saída, que a empresa diz rivalizar com o Claude Opus 5.5 e o GPT-6.2 Sol por menos, segundo o Digital Trends. Os números de desempenho e de preço são das empresas e de sites de preços, e não foram verificados de forma independente. Nas fontes que lemos, nenhum dos três anúncios traz recurso específico para alunos ou escolas.",
                  impacto: "Para os produtos educacionais, o que muda é o custo e a capacidade do primeiro turno de tarefas como a leitura de redação manuscrita e a geração de material, que a regra brasileira admite como apoio ao professor. Com três provedores em faixas de preço próximas, a escolha do modelo é decisão de custo, como já era desde a edição #12, e o diferencial está no fluxo do professor. Não verificamos o desempenho em manuscrito em português: é teste interno, não conclusão.",
                  professor: "Pode ganhar pré-correção mais rápida e barata, desde que leia cada produção inteira.",
                  aluno: "Efeito indireto: devolutiva mais rápida, com a nota decidida pelo professor.",
                  gestor: "O custo de IA por correção tende a cair; vale pedir ao fornecedor essa conta.",
                  roadmap: "Comparar os modelos numa amostra de redações manuscritas reais, medindo qualidade da leitura, custo e tempo, com contrato que impeça o uso de dados de alunos para treinar modelos de terceiros.",
                  fonte: "https://sdtimes.com/ai/anthropic-introduces-claude-fable-5-2-mythos-5-2/",
                  color: "from-azul-600 to-lilas-600"
                },
                {
                  titulo: "A Inglaterra propõe certificar produtos de IA para escolas, e autoridades de privacidade pedem avaliação de impacto antes do uso",
                  empresa: "Departamento de Educação da Inglaterra · Assembleia Global de Privacidade",
                  data: "10–18 nov/2026",
                  consolida: "Consulta pública até 4 de fevereiro de 2027 · quatro categorias de produto · resolução não vinculante com 11 princípios",
                  resumo: "Em 10 de novembro, o Departamento de Educação da Inglaterra abriu consulta sobre um esquema de certificação de segurança para produtos de tecnologia educacional e de IA. Seriam certificados filtros de conteúdo, produtos que tratam dados de crianças com alto risco, ferramentas de IA generativa voltadas ao aluno e ferramentas de aprendizagem personalizada voltadas ao aluno; ferramentas criadas por uma escola ou professor para uso só ali ficariam de fora. A certificação seria voluntária, o governo diz não ter hoje poder para exigi-la, e levaria pelo menos 18 meses para sair. A consulta convida fornecedores internacionais e vai até 4 de fevereiro de 2027. Na mesma quinzena, a 48ª Assembleia Global de Privacidade, em Bruxelas, adotou uma resolução sobre IA na educação, conduzida pela autoridade francesa, a CNIL, e sem efeito vinculante: 11 princípios e seis compromissos, entre eles avaliação de impacto à proteção de dados antes de adotar ferramentas de IA e coleta limitada ao necessário. Segundo uma reportagem, recursos que prolongam o engajamento do aluno devem vir desligados por padrão.",
                  impacto: "Mostra como outros reguladores tratam o problema que a Resolução CNE/CP nº 1/2026 trata no Brasil. O Brasil optou por vedações e exigências de contrato; a Inglaterra propõe um selo de produto. O ponto comum é a lista do que a escola vai querer ver antes de adotar: segurança, dados de crianças e controle. As ferramentas de aprendizagem personalizada voltadas ao aluno, como as plataformas adaptativas, entram na proposta inglesa.",
                  professor: "Tende a receber ferramentas com mais documentação de segurança.",
                  aluno: "Pode ter menos coleta de dados e menos recursos que prolongam o uso, se as propostas virarem prática.",
                  gestor: "Ganha uma lista de critérios para pedir ao fornecedor, mesmo sem selo.",
                  roadmap: "Usar os critérios da consulta inglesa, da resolução internacional e do rubric de Maryland como base da ficha de cada recurso de IA; acompanhar o resultado da consulta.",
                  fonte: "https://www.gov.uk/government/consultations/introducing-an-edtech-and-ai-product-safety-certification-scheme",
                  color: "from-rosa-600 to-rosa-700"
                },
                {
                  titulo: "A educação básica da Cogna perdeu 18,6% da receita no 3º trimestre, com menos PNLD e vendas a governos mais lentas",
                  empresa: "Cogna",
                  data: "11–12 nov/2026",
                  consolida: "Resultado do 3T26 · educação básica com EBITDA recorrente negativo · menos receita do PNLD · ano eleitoral",
                  resumo: "No resultado do 3º trimestre, divulgado em novembro, a Cogna informou prejuízo líquido de R$ 37,3 milhões, contra lucro de R$ 191,6 milhões um ano antes. A receita líquida do grupo caiu 5,2%, para R$ 1,44 bilhão. A educação básica foi o segmento mais fraco: receita líquida de R$ 315,5 milhões, queda de 18,6%, e EBITDA recorrente negativo; as fontes divergem no valor. A empresa atribuiu a reversão à sazonalidade desfavorável e à queda das receitas de programas governamentais. O CEO, Roberto Valério, citou a menor receita do PNLD, que teria recuado 75,6% na comparação anual, e a lentidão das vendas a governos num ano eleitoral. Não localizamos menção a IA na cobertura do resultado.",
                  impacto: "É o movimento de mercado mais claro da janela no lado público. A empresa atribui o resultado à sazonalidade, ao momento das compras do PNLD e ao ritmo das compras de governo em ano eleitoral, e por isso a queda não mostra, por si, perda estrutural. Também não dá para ligar o resultado à IA. O que cabe é uma pergunta interna: quanto da nossa receita acompanha o mesmo ciclo.",
                  professor: "Sem efeito direto no uso em sala.",
                  aluno: "Sem efeito direto.",
                  gestor: "O ritmo de compras de governo em ano eleitoral aparece como fator de receita para os fornecedores.",
                  roadmap: "Levantar com Finanças a exposição da nossa receita ao ciclo do PNLD e às compras de governo, e comparar com os concorrentes que divulgam resultado.",
                  fonte: "https://www.infomoney.com.br/mercados/cogna-cogn3-resultados-terceiro-trimestre-2026/",
                  color: "from-azul-700 to-azul-800"
                },
].map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all group overflow-hidden"
                >
                  <div className={`h-1.5 bg-gradient-to-r ${m.color}`} />
                  <div className="p-6 @3xl:grid @3xl:grid-cols-2 @3xl:gap-x-10">
                    <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 text-xs bg-azul-50 text-azul-700 px-2 py-1 rounded-full font-medium">
                          <Users className="w-3 h-3" /> {m.empresa}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-full">
                          <Calendar className="w-3 h-3" /> {m.data}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[11px] font-bold text-azul-600 bg-azul-50 px-2 py-0.5 rounded-full uppercase tracking-wider">Sinal {i + 1}</span>
                    </div>
                    <h3 className="font-bold text-navy-900 mb-2 leading-snug">{m.titulo}</h3>
                    <div className="flex items-start gap-1.5 mb-4 border-l-2 border-gray-200 pl-3">
                      <Library className="w-3 h-3 text-gray-600 mt-0.5 flex-shrink-0" />
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        <span className="font-semibold text-gray-600">Consolida:</span> {m.consolida}
                      </p>
                    </div>
                    <p className="text-sm md:text-xs text-gray-600 mb-4 leading-relaxed">{m.resumo}</p>
                    </div>
                    <div>
                    <div className="border-l-2 border-lilas-500 pl-4 mb-5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Leitura estratégica</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{m.impacto}</p>
                    </div>
                    <div className="border-l-2 border-rosa-600 pl-4 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-rosa-600">Consequência prática</p>
                      {[
                        { label: 'Professor', valor: m.professor },
                        { label: 'Aluno', valor: m.aluno },
                        { label: 'Gestor', valor: m.gestor },
                        { label: 'Roadmap', valor: m.roadmap },
                      ].map(linha => (
                        <p key={linha.label} className="text-sm md:text-xs text-gray-700 leading-relaxed">
                          <span className="font-semibold text-gray-900">{linha.label}:</span> {linha.valor}
                        </p>
                      ))}
                    </div>
                    <a href={m.fonte} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-5 pt-4 border-t border-gray-100 w-full text-azul-600 hover:text-azul-700 transition-colors font-medium text-sm">
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      Ver fonte<span className="sr-only">: {m.titulo} (abre em nova aba)</span>
                    </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </BentoGrid>
          </motion.div>
        </div>
      </section>

      {/* ── SINAIS DE AUSÊNCIA ── */}
      <section id="ausencias" className="pb-16 md:pb-20 px-6 bg-fundo-azul/70">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl border border-gray-200 p-6 md:p-10"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full mb-6">
              <AlertCircle className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600 font-medium">Sinais de ausência</span>
            </div>
            <h2 className="text-2xl md:text-3xl text-navy-900 font-bold mb-3 tracking-tight text-balance">
              O espaço que <span className="text-azul-600">ninguém ocupou</span>
            </h2>
            <p className="text-gray-600 mb-8 max-w-3xl">
              O que era razoável esperar nesta janela e não aconteceu. Continua disponível para quem chegar primeiro.
            </p>
            <div className="grid md:grid-cols-2 gap-6 items-start">
              {[
                {
                  cat: "Não localizamos posição pública de sistemas de ensino sobre a resolução",
                  nota: "Até 25 de novembro, não localizamos, entre os sistemas de ensino e grupos editoriais acompanhados, anúncio de adequação à Resolução CNE/CP nº 1/2026 ou de mudança de produto por causa dela.",
                  leitura: "Com vedações que já valem e 12 meses para o resto, a primeira empresa a mostrar à escola o que o produto já cumpre ocupa o espaço de referência. Por enquanto, ele está vago.",
                  janela: "Custo de atraso alto"
                },
                {
                  cat: "Não localizamos orientação sobre como documentar a validação humana",
                  nota: "A resolução exige validação humana prévia e documentada de resultados com efeito sobre a vida escolar, mas não localizamos orientação do MEC ou do CNE sobre o formato desse registro.",
                  leitura: "Enquanto o formato não vem, cada fornecedor define o seu. Quem propuser um registro simples e auditável pode virar a referência das redes.",
                  janela: "Monitorar"
                },
                {
                  cat: "Não localizamos estudo de impacto de sistema de ensino sobre a própria IA",
                  nota: "Sexta edição seguida sem que localizemos estudo com grupo de comparação de sistema de ensino ou grupo editorial. O único ensaio randomizado brasileiro de IA pedagógica que localizamos segue sendo o da Letrus, avaliado pelo J-PAL no Espírito Santo.",
                  leitura: "Com a revisão de Stanford, a pergunta que as redes vão fazer ficou clara: o ganho continua quando a IA sai? Quem responder com dado próprio sai da comparação por métricas de uso.",
                  janela: "Custo de atraso alto"
                },
                {
                  cat: "O Google não ofereceu Busca sem IA para escolas",
                  nota: "Até 25 de novembro, não localizamos anúncio do Google de uma Busca sem respostas de IA para escolas, nem informação sobre o padrão desligado fora dos EUA.",
                  leitura: "Se o Google ceder, o interruptor por recurso se firma como padrão de mercado; se não ceder e alguma grande rede trocar de buscador, ele serve de argumento de venda contra fornecedores dominantes. Os dois caminhos favorecem quem já separa os recursos.",
                  janela: "Monitorar"
                },
                {
                  cat: "Não localizamos lançamento de concorrente direto nem novidade do PNLD na janela",
                  nota: "Entre os concorrentes diretos acompanhados e nos canais do PNLD que a busca alcança, não localizamos lançamento ou mudança de produto entre 7 e 25 de novembro. A busca cobre imprensa e páginas indexadas; não alcança centrais de ajuda, demonstrações fechadas, webinars nem comunicados internos de redes.",
                  leitura: "Ausência na busca não é ausência de movimento. O lançamento que surpreende costuma aparecer primeiro em página de produto, webinar ou rede piloto, e esses canais pedem monitoramento direto a cada ciclo.",
                  janela: "Monitorar"
                },
].map((item, i) => (
                <div key={i} className="border-l-2 border-gray-200 pl-5 hover:border-rosa-600 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${
                      item.janela === 'Janela curta' ? 'bg-red-100 text-red-700'
                      : item.janela === 'Janela aberta' ? 'bg-ambar-100 text-ambar-700'
                      : item.janela === 'Custo de atraso alto' ? 'bg-azul-100 text-azul-700'
                      : 'bg-gray-100 text-gray-600'
                    }`}>{item.janela}</span>
                  </div>
                  <p className="font-bold text-gray-900 text-sm mb-2">{item.cat}</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-3">{item.nota}</p>
                  <div className="bg-ambar-50/60 rounded-lg px-3 py-2">
                    <p className="text-[11px] text-gray-700 leading-relaxed">
                      <span className="font-semibold text-rosa-600">Por que a vaga importa:</span> {item.leitura}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── TEMAS RECORRENTES ENTRE EDIÇÕES ── */}
      <section id="recorrentes" className="py-16 md:py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <TrendingUp className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Temas recorrentes</span>
            </div>
            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              Estrutural, emergente ou <span className="text-azul-600">pontual?</span>
            </h2>
            <p className="text-gray-600 mb-8 text-base max-w-3xl text-pretty">
              Tema que volta a cada ciclo entra no roadmap; tema que apareceu uma vez fica em observação. Nesta edição, a regra brasileira saiu, e os cinco temas acompanhados passam a estruturais.
            </p>

            <div className="flex items-center gap-5 mb-10 flex-wrap">
              {[
                { t: 'Estrutural', d: 'em 3 ou mais edições: entra no roadmap', c: 'bg-red-100 text-red-700' },
                { t: 'Emergente', d: '2 edições ou aceleração recente: posicionar', c: 'bg-ambar-100 text-ambar-700' },
                { t: 'Pontual', d: 'aparição isolada: monitorar', c: 'bg-gray-200 text-gray-700' },
              ].map(l => (
                <div key={l.t} className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${l.c}`}>{l.t}</span>
                  <span className="text-xs text-gray-600">{l.d}</span>
                </div>
              ))}
            </div>

            <BentoGrid tipo="denso" className="gap-5">
              {[
                {
                  tema: "Restrição ao uso de IA pelo aluno",
                  tipo: "Estrutural",
                  trilha: "#12 Los Angeles bloqueia a IA generativa para todos os alunos → #13 Frederick County proíbe do pré ao 12º ano; Austrália e Portugal propõem afastar a IA das crianças pequenas → #14 o Google anuncia a IA desligada para alunos até a escola ligar → #15 a regra brasileira proíbe a IA para as crianças da educação infantil e a afasta dos anos iniciais",
                  leitura: "Sexta edição seguida. Começou em redes isoladas, passou por governos e pelo próprio fornecedor e virou regra nacional no Brasil, com corte por etapa. Agora é requisito.",
                  cor: "bg-red-50 border-red-200",
                  badge: "bg-red-100 text-red-700"
                },
                {
                  tema: "Evidência de aprendizagem como campo de disputa",
                  tipo: "Estrutural",
                  trilha: "#12 ensaios randomizados de tutor de IA em escala, com ganho modesto → #13 ensaio mede nota menor em turmas que só receberam acesso ao tutor → #14 tutor de IA revisado por professores empata com o humano na aula, sem vantagem clara na prova externa → #15 revisão de Stanford vê mais resultado nas ferramentas para o professor do que nas do aluno",
                  leitura: "Em quatro edições, a evidência foi na mesma direção: com desenho, a IA ajuda na aula; só oferecida, pode atrapalhar; e o ganho do aluno pode sumir sem a IA. A evidência mais favorável hoje está nos recursos que apoiam o professor.",
                  cor: "bg-red-50 border-red-200",
                  badge: "bg-red-100 text-red-700"
                },
                {
                  tema: "A regulação brasileira da IA na educação",
                  tipo: "Estrutural",
                  trilha: "#11 aprovado em plenário com prazo de doze meses → #13 súmula no Diário Oficial e homologação anunciada com mudanças → #14 mais de três semanas depois do anúncio, ainda sem homologação → #15 homologada em 10 de novembro, com resolução em vigor desde 12 de novembro",
                  leitura: "Em pauta desde a edição #07, a regra saiu. O tema continua no Radar, agora sobre o cumprimento: as vedações já valem, e o resto tem 12 meses.",
                  cor: "bg-red-50 border-red-200",
                  badge: "bg-red-100 text-red-700"
                },
                {
                  tema: "Big tech direto ao aluno",
                  tipo: "Estrutural",
                  trilha: "#12 big techs se voltam à formação do professor → #13 Gemini aberto a alunos de todas as idades e ferramentas de estudo no ChatGPT para adolescentes → #14 o Google recua e anuncia a IA desligada para alunos → #15 o Google acrescenta livros didáticos abertos ao Gemini Notebook (29–30 out) e três das quatro maiores redes americanas avaliam trocar a Busca do Google",
                  leitura: "Em quatro edições, a big tech foi direto ao aluno, recuou, passou a oferecer conteúdo ancorado de graça e agora enfrenta a ameaça de troca em grandes redes americanas. O tamanho não garante o lugar: a escola quer decidir recurso por recurso.",
                  cor: "bg-red-50 border-red-200",
                  badge: "bg-red-100 text-red-700"
                },
                {
                  tema: "O que vira commodity",
                  tipo: "Estrutural",
                  trilha: "#12 o modelo em si vira insumo barato → #13 a correção automática de redação vira prática de rede pública → #14 o Google leva ao Classroom um modo guiado que conduz o aluno em vez de dar a resposta → #15 três modelos de fronteira em dez dias, pré-correção por IA admitida pela regra e livros abertos ancorados de graça no Gemini Notebook",
                  leitura: "Com a regra, a pré-correção de redação por IA vira prática que qualquer escola pode adotar, com modelos mais baratos para rodá-la. O conteúdo didático ancorado com citação, antes diferencial de quem tem o livro, também passa a ser oferecido de graça pelo Google, com livros abertos dos EUA e da Índia. A diferença passa a estar no fluxo do professor e na obra adotada: leitura integral, nota decidida por ele, registro e citação do trecho.",
                  cor: "bg-red-50 border-red-200",
                  badge: "bg-red-100 text-red-700"
                },
].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                  className={`rounded-2xl border-2 ${item.cor} p-6 @3xl:grid @3xl:grid-cols-2 @3xl:gap-x-8 @3xl:content-start`}
                >
                  <div className="flex items-start justify-between gap-4 mb-3 flex-wrap @3xl:col-span-2">
                    <h3 className="font-bold text-navy-900 text-lg leading-snug">{item.tema}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${item.badge}`}>
                      {item.tipo}
                    </span>
                  </div>
                  <LinhaDoTempo trilha={item.trilha} rotulo="Evolução do tema por edição" className="bg-white/80 rounded-xl px-4 py-3.5 mb-4" />
                  <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.leitura}</p>
                </motion.div>
              ))}
            </BentoGrid>
          </motion.div>
        </div>
      </section>

      {/* ── CONCORRÊNCIA ── */}
      <section id="concorrencia" className="py-16 md:py-20 px-6 bg-fundo-azul/70">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <BarChart3 className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Concorrência</span>
            </div>
            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              Quem está do lado <span className="text-azul-600">certo da evidência</span>
            </h2>
            <p className="text-gray-600 mb-8 text-base max-w-3xl text-pretty">
              Concorrência direta é quem disputa a mesma escola, rede e orçamento. Não localizamos, entre os players acompanhados, lançamento de IA na janela nem anúncio de adequação à resolução. A busca não alcança centrais de ajuda nem demonstrações fechadas, então a ausência vale só para o que é público. A análise parte do que cada um já tem diante da regra que entrou em vigor: a IA com o professor no fluxo está admitida; a IA que conversa com o aluno até o 5º ano, não.
            </p>

            <ConcorrenciaDireta
              privado={[
                {
                  player: "Poliedro",
                  grupo: "Cosmos · Polígono · Conviver · Sabiá",
                  movimento: "Sem lançamento na janela. O Cosmos segue restrito ao acervo próprio, para professor e gestor",
                  estrategia: "A IA só do lado do professor é o desenho que a regra privilegia. O próximo passo é documentar a revisão do professor e o uso de dados para a adequação dos contratos",
                  exposicao: "Baixa",
                  impacto: "Médio-Alto"
                },
                {
                  player: "Santillana",
                  grupo: "Moderna Core",
                  movimento: "Sem lançamento na janela. IA de acompanhamento de desempenho, sem geração voltada ao aluno",
                  estrategia: "Não conversa com o aluno nem decide nota, então pouco muda. A atenção vai para os dados de desempenho, que a regra proíbe usar para publicidade ou exploração comercial",
                  exposicao: "Baixa",
                  impacto: "Médio-Alto"
                },
                {
                  player: "Bernoulli",
                  grupo: "Co-crIA · TutorIA · PraticAI · Radar Enem",
                  movimento: "Sem lançamento na janela. Co-crIA para o professor e TutorIA e PraticAI para o aluno",
                  estrategia: "O PraticAI, que corrige redação e estima a nota para o aluno treinar, precisa deixar claro que a nota que vale é do professor. Os recursos para o aluno vão precisar de corte por etapa",
                  exposicao: "Média",
                  impacto: "Alto"
                },
                {
                  player: "Arco Educação",
                  grupo: "SAS, SAE Digital, Geekie",
                  movimento: "Sem lançamento na janela. Plataforma adaptativa e literacia em IA no programa de competências",
                  estrategia: "A plataforma adaptativa fala com o aluno e vai precisar de corte por etapa. A literacia em IA vai na direção do letramento digital que a regra e a Unesco põem antes do uso",
                  exposicao: "Média",
                  impacto: "Alto"
                },
                {
                  player: "Somos Educação",
                  grupo: "Anglo, pH, Amplia, Fibonati · Plurall",
                  movimento: "Sem lançamento na janela. O Plu oferece ao aluno resumo, exercício e tira-dúvidas ancorados ao capítulo",
                  estrategia: "Segue o mais exposto: a conversa com o aluno é o que a regra afasta até o 5º ano. Se o Plu estiver disponível nos anos iniciais, vai precisar mudar",
                  exposicao: "Alta",
                  impacto: "Alto"
                },
              ]}
              publico={[
                {
                  player: "Saber",
                  grupo: "eDocente",
                  movimento: "Sem lançamento na janela. Correção de microtestes por câmera no celular do professor",
                  estrategia: "Trabalha com o professor e não conversa com o aluno. Fica do lado da regra, desde que o professor continue revisando o que a ferramenta corrige",
                  exposicao: "Baixa",
                  impacto: "Alto"
                },
                {
                  player: "Moderna",
                  grupo: "Moderna Amigos",
                  movimento: "Sem lançamento na janela. Presença em redes municipais e estaduais",
                  estrategia: "As redes vão rever contratos em 12 meses. A proximidade com as secretarias ajuda quem chegar primeiro com a documentação de conformidade",
                  exposicao: "Baixa",
                  impacto: "Médio-Alto"
                },
              ]}
            />

            {/* Radar de funcionalidades */}
            <RadarFuncionalidades
              itens={[
                {
                  player: "Somos Educação",
                  produto: "Plu, dentro do Plurall",
                  mercado: "Plataforma privada",
                  publicos: ["Professor", "Aluno"],
                  entregue: "Para o professor: plano de aula, questões, provas e apresentações a partir do capítulo do material. Para o aluno: resumo, glossário, plano de estudo, exercício e tirar dúvida dentro do próprio conteúdo.",
                  leitura: "Para o professor, gera material, e isso ninguém questiona. Para o aluno, resumo e tira-dúvidas são o formato que mais se presta a atalho. O acervo ancorado ao capítulo poderia servir para perguntar ao aluno em vez de responder por ele.",
                  fonte: "https://www.plurall.net/ia.html",
                  fonteLabel: "Plurall IA",
                  historico: "Mai/26 Plurall aposta em dados que viram recomendação para o professor → Jun/26 em três meses, mais de 2 mil escolas criam PEI com o Plurall IA → #11 o Plu leva resumo e tira-dúvidas ao aluno, ancorados ao capítulo → #12 sem lançamento; o formato para o aluno fica exposto à crítica da ilusão de aprendizagem → #13 sem lançamento; conversa com o aluno é o que as redes passam a restringir → #14 sem lançamento; a conversa com o aluno é o recurso que a escola agora decide se liga → #15 sem lançamento; a conversa com o aluno é o que a regra afasta até o 5º ano"
                },
                {
                  player: "Poliedro",
                  produto: "Cosmos, camada de IA do P+",
                  mercado: "Plataforma privada",
                  publicos: ["Professor", "Gestor"],
                  entregue: "Interação com IA generativa restrita ao conteúdo proprietário, somada a modelos preditivos: sugestão de estratégia didática, adaptação de conteúdo, criação de avaliação e leitura de desempenho. Disponível na web e no app P+.",
                  leitura: "A IA não fala com o aluno, então quem decide é o professor. É o desenho que a norma e as big techs defendem, e ele depende da formação do professor para virar aprendizagem.",
                  fonte: "https://brasil.bettshow.com/releases-expositores-2026/poliedro-apresenta-cosmos-hub-de-inteligencia-artificial-na-bett-brasil-2026",
                  fonteLabel: "Release Bett Brasil 2026",
                  historico: "#10 Cosmos restrito ao acervo autoral → #11 Cosmos no P+ para professor e gestor; prêmio pela Supernova, com autoria humana no centro → #12 sem lançamento; a IA fica fora do alcance do aluno → #13 sem lançamento; já está no desenho que a regra deve consagrar → #14 sem lançamento → #15 sem lançamento; a IA só do professor é o desenho que a regra privilegia"
                },
                {
                  player: "Santillana",
                  produto: "Moderna Core",
                  mercado: "Plataforma privada",
                  publicos: ["Professor", "Gestor"],
                  entregue: "Ecossistema que junta conteúdo, dados e IA: ampliação de repertório de estratégias para o professor e leitura contínua de desempenho para apoiar decisão do gestor.",
                  leitura: "O recurso acompanha o desempenho do aluno e não responde por ele, então não cria atalho. É o tipo de recurso mais útil para medir o efeito do produto, embora chame menos atenção numa demonstração de venda; com a evidência virando argumento de compra, essa desvantagem diminui.",
                  fonte: "https://revistaeducacao.com.br/2026/05/05/moderna-core-bett/",
                  fonteLabel: "Revista Educação",
                  historico: "Mai/26 Moderna Core junta conteúdo, IA e acompanhamento → #10 IA nos bastidores do Moderna Core → #11 leitura contínua de desempenho, sem geração para o aluno → #12 sem lançamento → #13 sem lançamento; segue fora das restrições ao uso pelo aluno → #14 sem lançamento → #15 sem lançamento"
                },
                {
                  player: "Bernoulli",
                  produto: "Co-crIA, TutorIA, PraticAI e Radar Enem",
                  mercado: "Plataforma privada",
                  publicos: ["Professor", "Aluno", "Gestor"],
                  entregue: "Para o professor: o Co-crIA, assistente integrado ao material didático e desenvolvido com a Teachy, que gera planos de aula, listas, avaliações, apresentações e materiais adaptados. Para o aluno: o TutorIA e o PraticAI, apresentados no Bernoulli Reload, em agosto; o PraticAI corrige redação e, segundo a página da empresa, estima a nota por competência. Para o gestor: o Radar Enem, que lê os microdados do exame com um chat de IA. Não houve lançamento entre 7 e 25 de novembro.",
                  leitura: "O corretor de redação é o recurso mais sensível à regra nova: estimar nota para o aluno treinar é devolutiva; virar nota da escola sem o professor, não. A parceria com a Teachy mostra que o entrante já está dentro de um sistema de ensino acompanhado.",
                  fonte: "https://www.bernoulli.com.br/blog/co-cria-como-a-inteligencia-artificial-esta-transformando-o-dia-a-dia-dos-professores/",
                  fonteLabel: "Blog do Bernoulli",
                  historico: "#10 Bernoulli Reload com portfólio segmentado por público → #11 entra no Radar pelo assistente do professor, de planejamento e diagnóstico → #12 sem lançamento → #13 o card passa a incluir o TutorIA e o PraticAI para o aluno e a parceria com a Teachy no Co-crIA → #14 sem lançamento → #15 sem lançamento; o corretor de redação para o aluno precisa deixar a nota com o professor"
                },
                {
                  player: "PNLD Digital",
                  produto: "Leitor oficial do MEC/FNDE",
                  mercado: "Plataforma pública",
                  publicos: ["Aluno", "Professor"],
                  entregue: "Leitor interativo das obras do programa, com audiodescrição, narração, mapas e infográficos clicáveis, vídeos legendados e compatibilidade com leitor de tela. Traz agente de IA para esclarecer dúvidas e apoiar o uso do sistema.",
                  leitura: "O agente responde sobre o sistema, e não sobre o conteúdo, por isso não entrega resposta de exercício. Como o leitor oficial já oferece audiodescrição e leitura de tela para todas as obras, esses recursos deixam de diferenciar qualquer fornecedor.",
                  fonte: "https://www.gov.br/mec/pt-br/assuntos/noticias/2026/junho/pnld-digital-amplia-inclusao-aos-livros-da-educacao-basica",
                  fonteLabel: "MEC",
                  historico: "#11 entra no Radar: leitor oficial com acessibilidade e agente de IA que responde sobre o uso do sistema → #12 sem mudança → #13 sem mudança → #14 sem mudança → #15 sem mudança; vale verificar como o agente de IA do leitor se enquadra nas regras por etapa"
                },
                {
                  player: "Teachy",
                  produto: "Assistente do professor e Teachy Studio",
                  mercado: "Plataforma privada",
                  publicos: ["Professor", "Escola"],
                  entregue: "Para o professor: plano de aula, sequência didática, slides, listas de exercícios, provas e correção de exercícios com IA, alinhados à BNCC. Para a escola: o Teachy Studio, em que a instituição cria livros, apostilas e sequências próprias com IA, impressos e digitais. Desde a Bett Brasil 2026, a escola também pode adotar pelo Studio o material do Descomplica, com as videoaulas, como base curricular. A Teachy também é parceira do Bernoulli no Co-crIA. Não houve lançamento entre 7 e 25 de novembro.",
                  leitura: "Vem de fora dos sistemas de ensino e entra pelo material didático, onde está a receita das editoras: a empresa promete apostila própria por uma fração do custo de produção editorial, e a parceria com o Descomplica entrega uma base curricular pronta. A IA serve sobretudo a quem produz o material. O que ela ainda não mostra é o que qualquer material precisa mostrar agora: que o aluno aprende com ele.",
                  fonte: "https://educador21.com/ia-na-educacao-teachy-descomplica-escolas/",
                  fonteLabel: "Educador21",
                  historico: "#08 compra a Nero.AI, em acquihiring de sete dígitos → #12 entra no Radar com o assistente do professor, o Teachy Studio e o material do Descomplica → #13 aparece como parceira do Bernoulli no Co-crIA → #14 sem novidade → #15 sem novidade"
                },
                {
                  player: "AI4School",
                  produto: "Plataforma de IA da Conexia Educação (Grupo SEB)",
                  mercado: "Plataforma privada",
                  publicos: ["Aluno", "Professor", "Família"],
                  entregue: "Na versão gratuita, o ChatEdu, assistente para tarefas escolares e preparação para o ENEM e vestibulares, e, para o educador, geração de plano de aula e ferramentas adaptadas a perfis de aprendizagem. Na premium, tutores virtuais por disciplina e trilhas de letramento em IA para alunos, professores e famílias, seguindo a BNCC. Tem controle parental, linguagem ajustada à faixa etária e alerta de conteúdo impróprio. A plataforma ganhou um summit próprio na Bett Brasil 2026 e não teve novidade entre 7 e 25 de novembro.",
                  leitura: "Põe a IA para conversar direto com o aluno, com apoio à tarefa e tutor por disciplina, e aposta na segurança para ganhar a confiança da família, a mesma objeção que a avaliação da Common Sense Media levantou contra o ChatGPT para adolescentes. Não localizamos informação pública sobre se o ChatEdu e os tutores evitam entregar a resposta, e é isso que define de que lado da evidência o produto fica. Como a Conexia atende escolas parceiras, está mais perto da concorrência direta do que de uma startup de fora.",
                  fonte: "https://www.uai.com.br/app/noticia/mundo-corporativo/2025/10/06/noticia-mundo-corporativo,370556/ai4school-conexia-apresenta-solucao-de-ia-para-educacao.shtml",
                  fonteLabel: "Portal UAI",
                  historico: "#12 entra no Radar com o ChatEdu, tutores por disciplina e controle parental → #13 sem novidade; a segurança, sua aposta, vira a objeção às ferramentas para o aluno → #14 sem novidade → #15 sem novidade; a conversa com o aluno passa a depender da etapa"
                },
              ]}
            />

            <div className="bg-white rounded-2xl border-2 border-ambar-100 p-6 md:p-8 mb-12">
              <div className="flex items-start gap-3">
                <Target className="w-5 h-5 text-rosa-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">O espaço que continua vago</h4>
                  <p className="text-sm md:text-xs text-gray-700 leading-relaxed">
                    Não localizamos, entre os recursos acima, descrição pública de como o professor revisa e registra a leitura integral na correção por IA, que a regra passou a exigir, nem corte divulgado por etapa para os recursos que conversam com o aluno. Também não localizamos ficha pública por recurso. As três agora fazem parte da adequação.
                  </p>
                </div>
              </div>
            </div>

            {/* Força de contexto */}
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-6 bg-gray-400 rounded-full" />
              <h3 className="text-xl font-bold text-navy-900">Forças de contexto</h3>
            </div>
            <div className="bg-white rounded-2xl border-2 border-azul-100 p-6 md:p-8">
              <p className="text-sm text-gray-600 mb-6 max-w-3xl">
                Não disputam a venda para a escola, mas mudam o que ela espera receber, quanto aceita pagar e o que considera normal antes de qualquer proposta.
              </p>
              <div className="grid md:grid-cols-2 gap-5">
                {[
                {
                  nome: "MEC e CNE",
                  altera: "Regras competitivas",
                  nota: "A Resolução CNE/CP nº 1/2026 vale para escolas públicas e privadas, com vedações imediatas e 12 meses para adequar políticas e contratos. A conformidade vira pré-requisito de venda."
                },
                {
                  nome: "Google",
                  altera: "Padrão de ativação",
                  nota: "Sem Busca sem IA para escolas, grandes redes americanas avaliam trocar de buscador. A escola espera poder desligar cada recurso, inclusive dentro do que considera essencial."
                },
                {
                  nome: "Pesquisa independente",
                  altera: "Critério de evidência",
                  nota: "A revisão de Stanford vê mais resultado nas ferramentas para o professor e ganhos do aluno que podem sumir sem a IA. O resultado medido sem IA passa a ser o critério."
                },
                {
                  nome: "Unesco",
                  altera: "Ordem de adoção",
                  nota: "Para a Unesco, que participou da elaboração da regra, o letramento digital dos alunos tem de vir antes do uso da IA. Recurso para o aluno sem formação junto tende a ser questionado."
                },
                {
                  nome: "Google (conteúdo)",
                  altera: "Expectativa de conteúdo",
                  nota: "Em 29–30 de outubro, fora da janela e não registrado na #14, o Gemini Notebook passou a oferecer de graça centenas de livros didáticos abertos, com respostas que citam a obra e geram quiz e flashcards. As editoras citadas são dos EUA e da Índia; a escola passa a esperar a mesma ancoragem com citação de qualquer material."
                },
                {
                  nome: "Reguladores no exterior",
                  altera: "Critério de compra",
                  nota: "A Inglaterra propõe certificar ferramentas de IA voltadas ao aluno, e a Assembleia Global de Privacidade pede avaliação de impacto antes do uso. Sem selo no Brasil, a lista do que a escola vai querer ver cresce do mesmo jeito."
                },
].map((item, i) => (
                  <div key={i} className="border-l-2 border-azul-200 pl-4">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="font-semibold text-gray-900 text-sm">{item.nome}</p>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600 uppercase tracking-wide">{item.altera}</span>
                    </div>
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.nota}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── BENCHMARKS DE INOVAÇÃO ── */}
      <section id="benchmarks" className="py-16 md:py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <Globe className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Benchmarks de inovação</span>
            </div>
            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              Casos de fora, <span className="text-azul-600">em detalhe</span>
            </h2>
            <p className="text-gray-600 mb-10 text-base max-w-3xl text-pretty">
              Cada caso por problema, implantação, escala e aprendizado, com o que dá e o que não dá para replicar aqui.
            </p>

            <BentoGrid tipo="denso" desde="lg" className="gap-6">
              {[
                {
                  empresa: "Google e OpenStax: o livro aberto que responde com citação",
                  pais: "Estados Unidos e Índia · Conteúdo",
                  categoria: "Conteúdo ancorado",
                  problema: "Dar ao aluno respostas de IA que se apoiem numa obra conhecida, e não na internet inteira.",
                  implementacao: "No Gemini Notebook, o aluno abre um caderno, escolhe adicionar fontes e depois livros, e as respostas passam a vir do conteúdo do livro, com citação e link para a fonte. Dá para gerar questionários, flashcards e guias de estudo a partir da obra. O contexto: na edição #13, o Google tinha aberto o hub de estudo do Gemini com cadernos, flashcards e quizzes.",
                  escala: "Centenas de livros de OpenStax, Open Textbook Library e S Chand Publishing, de graça, anunciados em 29–30 de outubro, fora da janela e não registrados na #14. A editora indiana PM Publishers já tinha anunciado, em dezembro de 2025, tutores com o Gemini sobre os próprios livros.",
                  financiamento: "Decisão de produto do Google; livros de acesso aberto.",
                  aprendizado: "Ancorar a IA numa obra identificada, com citação, já é oferta gratuita. O que diferencia um material do outro é a qualidade da obra e a ligação com o currículo, e não a capacidade de responder sobre ela.",
                  limitacoes: "São livros abertos dos EUA e da Índia; não localizamos livro didático brasileiro no catálogo. A cobertura não informa se outras editoras vão entrar.",
                  replicavel: "Resposta que cita o trecho da obra adotada, com link para ele, em vez de resposta solta.",
                  naoReplicavel: "O alcance do Google e o acesso livre aos livros abertos: o material de uma editora privada tem de resolver direitos e acesso.",
                  application: "Mostra a expectativa que a escola passa a ter: material didático com IA que cita a própria obra. Vale investigar como entregar isso com o conteúdo adotado, com os direitos resolvidos."
                },
                {
                  empresa: "Maryland: um rubric estadual para avaliar ferramentas de IA",
                  pais: "Estados Unidos · Rede pública",
                  categoria: "Avaliação de fornecedor",
                  problema: "Dar a cada rede um jeito padronizado de decidir se uma ferramenta de IA entra, sem depender da demonstração do fornecedor.",
                  implementacao: "O departamento estadual de educação publicou, nas orientações de 2026, um rubric que pontua cada critério em quatro níveis, de exemplar a inadequado. Segundo os trechos que lemos, entre os critérios estão privacidade e segurança dos dados, com a prática de nunca treinar modelos globais com dados do aluno, e supervisão humana, com o professor podendo aprovar ou corrigir o que a IA produz e acompanhar as interações do aluno com ela. Há ainda itens que precisam estar confirmados antes de a ferramenta passar ao piloto, como rotular o conteúdo gerado por IA.",
                  escala: "É o instrumento das redes de Maryland, que a lei obrigou a ter política de IA; parte delas perdeu o prazo de 22 de outubro, como registrado na #14. Em 17 de novembro, a rede de Montgomery County divulgou um rascunho de regulamento de IA, aberto a comentários, que trata também da avaliação de ferramentas, segundo a Bethesda Today.",
                  financiamento: "Poder público estadual.",
                  aprendizado: "A rede passa a comparar fornecedores pelo mesmo conjunto de critérios, e quem já tem a documentação pronta encurta a decisão.",
                  limitacoes: "Lemos só trechos do rubric, e a versão oficial deve ser conferida. Não localizamos dado sobre quantas ferramentas foram reprovadas.",
                  replicavel: "Usar os mesmos critérios como lista de verificação interna e preencher uma ficha por recurso antes de a escola pedir.",
                  naoReplicavel: "O peso legal: em Maryland, a lei obriga as redes a ter política, e o rubric é a ferramenta delas. Não localizamos equivalente no Brasil.",
                  application: "É um modelo pronto do que a ficha de cada recurso precisa mostrar. A resolução brasileira exige governança e cuidado com dados nos contratos; o rubric mostra como uma rede pode transformar isso em nota."
                },
                {
                  empresa: "DuckDuckGo e Bing: o interruptor de IA que as escolas pediram",
                  pais: "Estados Unidos · Buscadores",
                  categoria: "Governança de produto",
                  problema: "Oferecer busca com IA sem obrigar quem não quer a receber as respostas geradas.",
                  implementacao: "O DuckDuckGo mantém os recursos de IA opcionais, que podem ser desligados nas configurações, e uma versão sem IA em endereço próprio, que a escola pode definir como buscador padrão dos equipamentos. O Bing também permite desligar as respostas de IA, segundo a cobertura da disputa.",
                  escala: "São as alternativas que Nova York, Los Angeles e Chicago avaliam, segundo o New York Times. Nova York disse que ainda não decidiu.",
                  financiamento: "Decisão de produto das empresas.",
                  aprendizado: "Um interruptor simples entrou como argumento na disputa por três das maiores redes do país, contra o fornecedor dominante.",
                  limitacoes: "Trocar de buscador tem custo de hábito e de formação, e não localizamos rede que tenha decidido trocar até 25 de novembro.",
                  replicavel: "Uma versão sem IA de cada função, que a escola define como padrão.",
                  naoReplicavel: "A facilidade da troca: mudar o buscador é simples; mudar de sistema de ensino no meio do ano letivo, não. Isso dá ao fornecedor de material mais tempo, mas não imunidade.",
                  application: "O controle por recurso não é detalhe: é o que faz a escola ficar ou sair."
                },
                {
                  empresa: "Stanford SCALE: separar o estudo causal do resto",
                  pais: "Estados Unidos · Pesquisa",
                  categoria: "Método de avaliação",
                  problema: "Saber, entre centenas de pesquisas sobre IA na educação, quais mostram de fato que a ferramenta mudou o resultado.",
                  implementacao: "O SCALE mantém um repositório público de pesquisas sobre IA na educação básica e revisa a evidência periodicamente, separando os estudos causais, que comparam com um grupo que não usou a ferramenta, dos descritivos. A versão de novembro atualiza a de março de 2026.",
                  escala: "O repositório reúne centenas de pesquisas, e os estudos causais são uma pequena parte delas, segundo a cobertura da revisão.",
                  financiamento: "Centro de pesquisa da Universidade de Stanford.",
                  aprendizado: "Separar causal de descritivo muda a leitura: o que parece funcionar nas pesquisas de uso nem sempre aparece quando há grupo de comparação.",
                  limitacoes: "Revisão de literatura, sem dado novo, e a evidência muda rápido: a própria revisão foi atualizada em oito meses.",
                  replicavel: "Classificar a evidência de cada recurso do produto por tipo de estudo antes de usá-la em venda.",
                  naoReplicavel: "O acesso a centenas de pesquisas de vários países, com equipe dedicada.",
                  application: "A ficha de cada recurso pode dizer que tipo de evidência existe: estudo causal, piloto ou só métrica de uso."
                },
].map((b, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl p-6 md:p-8 border-2 border-azul-100 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-5 gap-4 flex-wrap">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 bg-azul-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Award className="w-5 h-5 text-azul-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-lg leading-snug">{b.empresa}</p>
                        <p className="text-xs text-gray-600 mt-0.5">{b.pais}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-azul-50 text-azul-700 whitespace-nowrap">
                      {b.categoria}
                    </span>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 mb-5 border-l-4 border-gray-300">
                    <p className="text-xs font-semibold text-gray-700 mb-1">Problema que tentaram resolver</p>
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{b.problema}</p>
                  </div>

                  <div className="grid md:grid-cols-2 @4xl:grid-cols-4 gap-4 mb-5 items-start">
                    {[
                      { label: 'Como foi implantado', valor: b.implementacao, icone: <Zap className="w-3.5 h-3.5" /> },
                      { label: 'Escala e números', valor: b.escala, icone: <BarChart3 className="w-3.5 h-3.5" /> },
                      { label: 'Financiamento e estrutura', valor: b.financiamento, icone: <Users className="w-3.5 h-3.5" /> },
                      { label: 'Aprendizado que ficou', valor: b.aprendizado, icone: <Brain className="w-3.5 h-3.5" /> },
                    ].map(bloco => (
                      <div key={bloco.label} className="bg-gray-50 rounded-xl p-4">
                        <p className="text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                          <span className="text-azul-600">{bloco.icone}</span>
                          {bloco.label}
                        </p>
                        <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{bloco.valor}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-2 @4xl:grid-cols-3 gap-4 mb-5 items-start">
                    <div className="bg-red-50/60 rounded-xl p-4 border border-red-100 md:col-span-2 @4xl:col-span-1">
                      <p className="text-xs font-semibold text-red-700 mb-1">Limitações do caso</p>
                      <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{b.limitacoes}</p>
                    </div>
                    <div className="bg-green-50/60 rounded-xl p-4 border border-green-100">
                      <p className="text-xs font-semibold text-green-700 mb-1">O que é replicável</p>
                      <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{b.replicavel}</p>
                    </div>
                    <div className="bg-gray-100/70 rounded-xl p-4 border border-gray-200">
                      <p className="text-xs font-semibold text-gray-600 mb-1">O que não é replicável</p>
                      <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{b.naoReplicavel}</p>
                    </div>
                  </div>

                  <div className="bg-azul-50 rounded-xl p-4 border-l-4 border-azul-600">
                    <p className="text-xs font-semibold text-azul-700 mb-1">Implicação para o nosso contexto</p>
                    <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{b.application}</p>
                  </div>
                </motion.div>
              ))}
            </BentoGrid>
          </motion.div>
        </div>
      </section>

      {/* ── ACELERADORES DE IA ── */}
      <section id="aceleradores" className="py-16 md:py-20 px-6 bg-fundo-azul/70">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Zap className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Aceleradores de IA</span>
            </div>

            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              Capacidades que <span className="text-azul-600">encurtam o caminho</span>
            </h2>
            <p className="text-gray-600 mb-8 text-base max-w-3xl text-pretty">
              O que já existe, em que estágio está e quanto custa adotar, com limites, dependências e o que muda para Produto e Engenharia. Nesta edição, entram modelos novos, padrões que o mercado já pratica e um rubric pronto. O que a empresa precisa construir fica em Oportunidades.
            </p>

            <BentoGrid tipo="denso" className="gap-6">
              {[
                {
                  nome: "Modelos de fronteira novos para o primeiro turno da correção",
                  tipo: "Modelos de IA",
                  oque: "Claude Fable 5.2 (9/11), GPT-6.2 Astra e Sol (17/11) e Gemini 4 Neon (18/11), por API ou por plano. Segundo a cobertura, o Fable 5.2 melhorou em programação, raciocínio e visão e custa cerca de 20% menos que o 5.1, e o Neon custa US$ 3 por milhão de tokens de entrada e US$ 15 de saída.",
                  acelera: "Reduz o custo e o tempo de testar a pré-correção de redação e a geração de material, e as melhorias em programação podem reduzir o esforço de construir o fluxo de dois turnos.",
                  limitacoes: "Desempenho e preço são declarações das empresas e de sites de preços, não verificados de forma independente. O desempenho em manuscrito em português não foi verificado. O preço de lançamento de outros modelos do Gemini 4 sobe em 1º de dezembro, segundo a cobertura.",
                  dependencias: "Amostra de redações manuscritas reais, critério de qualidade definido com professores, contrato de API que impeça o uso de dados de alunos para treinar modelos de terceiros e proteção desses dados.",
                  cenario: "Primeiro turno da correção de redação e de questões dissertativas, e geração de material para o professor.",
                  impactoProduto: "A escolha do modelo é decisão de custo e qualidade, e o diferencial do produto está no fluxo do professor.",
                  impactoEngenharia: "Camada de modelo trocável, para comparar e mudar de provedor sem refazer o fluxo, e registro da versão do modelo em cada correção.",
                  maturidade: "Disponível",
                  cor: "bg-azul-100 text-azul-700",
                  link: "https://sdtimes.com/ai/anthropic-introduces-claude-fable-5-2-mythos-5-2/",
                  linkLabel: "A cobertura do lançamento"
                },
                {
                  nome: "Guided Learning atribuído pelo professor no Classroom",
                  tipo: "Padrão de interação",
                  oque: "O professor adiciona o Guided Learning, modo do Gemini que conduz o aluno por etapas, a uma tarefa do Classroom. Quando o aluno abre a tarefa, o painel lateral do Gemini some e novos chats ficam desativados naquela aba. A implantação global, em todos os idiomas do Gemini, começou em 3 de novembro, segundo o blog de atualizações do Workspace.",
                  acelera: "Dá à rede que já usa o Google for Education um tutor guiado e atribuído pelo professor, sem construir nada, e mostra o desenho de mediação docente que a regra admite nos anos finais.",
                  limitacoes: "Só funciona se o administrador ligar o Gemini para alunos, que, nos EUA, passa a vir desligado em 2027, segundo reportagens. A regra afasta a IA generativa e conversacional dos anos iniciais. Depende do Google e não conhece o material adotado pela escola.",
                  dependencias: "Escola no Google for Education, Gemini ativado pelo administrador e atividade atribuída pelo professor.",
                  cenario: "Anos finais e ensino médio, em revisão e prática guiada.",
                  impactoProduto: "É o concorrente gratuito com o qual o tutor do nosso material vai ser comparado. O que a ferramenta não traz, nas fontes que lemos, é a ligação com o capítulo adotado.",
                  impactoEngenharia: "Estudar como o desenho esconde o chat livre e atribui a atividade, e se o material adotado pode ser a fonte, com direitos e dados resolvidos.",
                  maturidade: "Disponível",
                  cor: "bg-azul-100 text-azul-700",
                  link: "https://workspaceupdates.googleblog.com/2026/11/educators-can-now-add-guided-learning-to-assignments-in-Google-Classroom-to-help-students-get-extra-support.html",
                  linkLabel: "O anúncio do Google"
                },
                {
                  nome: "Respostas ancoradas na obra, com citação",
                  tipo: "Padrão de arquitetura",
                  oque: "A IA responde a partir de uma obra identificada e cita o trecho com link, em vez de responder a partir de tudo o que o modelo sabe. É o desenho do Gemini Notebook com livros abertos e o de tutores que editoras já anunciaram sobre os próprios livros, como a indiana PM Publishers com o Gemini, em dezembro de 2025.",
                  acelera: "Reduz o risco de resposta fora do currículo e dá ao professor um caminho para conferir a resposta.",
                  limitacoes: "Depende de a obra estar bem estruturada e de os direitos do material permitirem o uso. Citar o trecho não garante que a resposta esteja certa.",
                  dependencias: "Obra digital estruturada por capítulo, busca por trecho, rótulo de IA nas respostas e revisão pedagógica de uma amostra.",
                  cenario: "Tira-dúvidas e estudo guiado sobre o material adotado.",
                  impactoProduto: "Responde à expectativa criada pela oferta gratuita do Google com a obra que a escola adotou.",
                  impactoEngenharia: "Indexar o acervo por trecho, com identificador estável, e devolver a citação junto com a resposta.",
                  maturidade: "Padrão de mercado",
                  cor: "bg-gray-200 text-gray-700",
                  link: "https://www.bweducation.com/article/google-adds-free-textbooks-to-notebooklm-for-students-631248",
                  linkLabel: "Os livros abertos no Gemini Notebook"
                },
                {
                  nome: "Rubric aberto de avaliação de ferramentas de IA (Maryland)",
                  tipo: "Framework aberto",
                  oque: "Lista publicada pelo departamento estadual de educação de Maryland para avaliar ferramentas de IA, com quatro níveis por critério, entre eles privacidade e segurança de dados e supervisão humana.",
                  acelera: "Dá uma estrutura pronta, já usada por redes, para montar a ficha de cada recurso de IA, em vez de partir do zero.",
                  limitacoes: "Pensado para as redes de Maryland e para a lei local. Lemos só trechos, e a versão oficial deve ser conferida.",
                  dependencias: "Revisão jurídica e pedagógica e as respostas por recurso.",
                  cenario: "Preparação para pedidos de rede pública e para renovações com escola privada.",
                  impactoProduto: "Reduz o esforço de montar a documentação que a Resolução CNE/CP nº 1/2026 vai exigir dos contratos.",
                  impactoEngenharia: "Mapear os critérios para dados que o produto já registra, como versão do modelo, uso de dados e aprovação do professor.",
                  maturidade: "Disponível",
                  cor: "bg-azul-100 text-azul-700",
                  link: "https://marylandpublicschools.org/about/documents/dccr/ai/07-ai-tools-evaluation-rubric-a.pdf",
                  linkLabel: "O rubric de Maryland"
                },
                {
                  nome: "Interruptor por recurso: a IA como camada opcional",
                  tipo: "Padrão de arquitetura",
                  oque: "Cada função continua funcionando com a IA desligada, e a escola liga só a camada de IA que quiser. É a prática do DuckDuckGo, que mantém a IA opcional e oferece uma versão sem IA em endereço próprio, e do Bing, que permite desligar as respostas de IA.",
                  acelera: "Tira da escola a escolha entre tudo e nada que levou grandes redes americanas a avaliar a troca de buscador.",
                  limitacoes: "Manter a versão sem IA de cada função custa manutenção.",
                  dependencias: "Arquitetura em que a IA é camada opcional, e não parte da função.",
                  cenario: "Redes que restringem a IA e escolas com anos iniciais.",
                  impactoProduto: "Mantém o cliente que quer menos IA, em vez de perdê-lo.",
                  impactoEngenharia: "Testar cada função com a IA desligada a cada versão.",
                  maturidade: "Padrão de mercado",
                  cor: "bg-gray-200 text-gray-700",
                  link: "https://gizmodo.com/nyc-la-and-chicago-school-districts-all-discussing-alternatives-to-ai-pilled-google-2000842174",
                  linkLabel: "As redes e o Google"
                },
].map((a, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="bg-white rounded-2xl border-2 border-azul-100 p-6 hover:border-azul-600 hover:shadow-md transition-all flex flex-col"
                >
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div>
                      <h3 className="font-bold text-navy-900 text-lg leading-snug">{a.nome}</h3>
                      <p className="text-xs text-gray-600 font-medium mt-0.5">{a.tipo}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${a.cor}`}>
                      {a.maturidade}
                    </span>
                  </div>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-4">{a.oque}</p>
                  <div className="space-y-3 flex-1 @3xl:space-y-0 @3xl:grid @3xl:grid-cols-2 @3xl:gap-3 @3xl:content-start">
                    <div>
                      <p className="text-xs font-semibold text-rosa-600 mb-1">O que acelera</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{a.acelera}</p>
                    </div>
                    <div className="bg-red-50/60 rounded-xl p-3 border border-red-100">
                      <p className="text-xs font-semibold text-red-700 mb-1">Limitações reais</p>
                      <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{a.limitacoes}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs font-semibold text-gray-700 mb-1">Dependências técnicas</p>
                      <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{a.dependencias}</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-3">
                      <p className="text-xs font-semibold text-gray-700 mb-1">Cenário ideal de uso</p>
                      <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{a.cenario}</p>
                    </div>
                    <div className="grid gap-2 @3xl:col-span-2 @3xl:grid-cols-2 @3xl:gap-3">
                      <div className="bg-azul-50 rounded-xl p-3">
                        <p className="text-xs font-semibold text-azul-700 mb-1">Impacto para Produto</p>
                        <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{a.impactoProduto}</p>
                      </div>
                      <div className="bg-azul-50 rounded-xl p-3">
                        <p className="text-xs font-semibold text-azul-700 mb-1">Impacto para Engenharia</p>
                        <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{a.impactoEngenharia}</p>
                      </div>
                    </div>
                  </div>
                  <a
                    href={a.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full @3xl:w-auto @3xl:self-start flex items-center justify-center gap-2 px-4 py-2 bg-azul-50 text-azul-600 rounded-lg hover:bg-azul-600 hover:text-white transition-all font-medium text-sm mt-4"
                  >
                    <ExternalLink className="w-4 h-4" />
                    {a.linkLabel}
                  </a>
                </motion.div>
              ))}
            </BentoGrid>
          </motion.div>
        </div>
      </section>

      {/* ── O QUE OS EXPERTS ESTÃO ESCREVENDO ── */}
      <section id="experts" className="py-16 md:py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <BookOpen className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">O que os experts estão escrevendo</span>
            </div>

            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              Validação e <span className="text-azul-600">contraponto</span>
            </h2>
            <p className="text-gray-600 mb-8 text-base max-w-3xl text-pretty">
              O que pesquisadores e educadores concluíram na quinzena, começando pelo ponto em que concordam.
            </p>

            {/* Consenso dos especialistas */}
            <div className="bg-gradient-to-br from-azul-600 to-navy-900 rounded-3xl p-6 md:p-10 mb-12 text-white">
              <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-6 md:gap-10 mb-8">
                <div className="flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/70 mb-3">Consenso dos especialistas da quinzena</p>
                  <p className="text-lg md:text-xl font-semibold leading-snug text-pretty">
                    Regulador, pesquisadores e grandes redes americanas concordam num ponto: <span className="text-amarelo-400">a IA entra na escola pelo professor, e a escola quer decidir cada recurso que chega ao aluno</span>.
                  </p>
                </div>
                <img src={castitoExperts} alt="" width={440} height={414} className="w-32 sm:w-40 md:w-52 h-auto shrink-0 self-center sm:self-auto drop-shadow-[0_12px_24px_rgba(1,34,112,0.45)]" />
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                {[
                  {
                    ponto: "O professor decide",
                    detalhe: "A regra brasileira admite a pré-correção por IA só como apoio à correção do professor, e a revisão de Stanford encontrou mais resultado nas ferramentas que apoiam o professor."
                  },
                  {
                    ponto: "A idade conta",
                    detalhe: "A regra afasta a IA generativa dos anos iniciais, e a Unesco defende o letramento digital dos alunos antes do uso."
                  },
                  {
                    ponto: "Sem interruptor, a escola troca",
                    detalhe: "Nova York, Los Angeles e Chicago avaliam outros buscadores porque a Busca do Google não deixa desligar as respostas de IA."
                  },
].map((item, i) => (
                  <div key={i} className="bg-white/10 rounded-xl p-5 backdrop-blur-sm">
                    <p className="font-semibold text-white mb-2 text-sm leading-snug">{item.ponto}</p>
                    <p className="text-white/85 text-sm md:text-xs leading-relaxed">{item.detalhe}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  autor: "Susanna Loeb e o Stanford SCALE",
                  cargo: "Centro de pesquisa da Universidade de Stanford",
                  titulo: "A evidência favorece a IA que apoia o professor",
                  data: "13 nov/2026",
                  tese: "A revisão encontrou resultados mais promissores nas ferramentas para o professor do que nas voltadas ao aluno, cujos ganhos podem sumir quando ele é avaliado sem a IA. Loeb disse que vai levar tempo até que se possa afirmar quais são os efeitos da IA sobre os alunos.",
                  importa: "É a leitura mais ampla da evidência disponível e a que melhor explica por que a regra brasileira põe a IA do lado do professor.",
                  relacao: "Sustenta o Sinal 3, a tese revista do resumo e o acelerador de avaliação sem IA.",
                  link: "https://www.chalkbeat.org/2026/11/13/ai-research-review-shows-tools-help-teachers-more-than-students/"
                },
                {
                  autor: "Rebeca Otero",
                  cargo: "Coordenadora de Educação da Unesco no Brasil",
                  titulo: "O letramento digital vem antes da IA",
                  data: "11 nov/2026",
                  tese: "Para a Unesco, que participou da elaboração das diretrizes, o letramento digital dos alunos é um dos pontos centrais da regra e deve vir antes da adoção da IA, para que eles verifiquem o conteúdo gerado em vez de aceitá-lo.",
                  importa: "Indica a ordem que as redes devem pedir: formação primeiro, recurso para o aluno depois.",
                  relacao: "Explica a força de contexto da Unesco e a oportunidade de letramento junto com os recursos do aluno.",
                  link: "https://www.folhape.com.br/noticias/letramento-digital-precisa-vir-antes-de-uso-da-ia-diz-unesco/523777/"
                },
                {
                  autor: "Funcionários e terceirizados do Google",
                  cargo: "Petição sindical à direção da empresa",
                  titulo: "A escola tem de poder usar a Busca sem IA",
                  data: "nov/2026",
                  tese: "Mais de 500 funcionários e terceirizados pediram à direção do Google que as escolas possam usar a Busca sem os recursos de IA, sem perder a Busca, segundo a Bloomberg e o Engadget.",
                  importa: "Mostra que a crítica ao pacote fechado chegou a quem constrói o produto, e não só a quem compra.",
                  relacao: "Sustenta o Sinal 2 e o acelerador de interruptor por recurso.",
                  link: "https://engadget.com/2322304/employees-call-out-google-over-ai-search-in-schools/"
                },
].map((e, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col"
                >
                  <div className="mb-4">
                    <p className="font-bold text-gray-900">{e.autor}</p>
                    <p className="text-xs text-gray-600">{e.cargo}</p>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-full">
                      <Calendar className="w-3 h-3" /> {e.data}
                    </span>
                  </div>
                  <h3 className="font-semibold text-navy-900 mb-3 leading-snug">{e.titulo}</h3>
                  <div className="space-y-3 flex-1">
                    <div>
                      <p className="text-xs font-semibold text-azul-700 mb-1">Tese central</p>
                      <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{e.tese}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-600 mb-1">Por que importa</p>
                      <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{e.importa}</p>
                    </div>
                    <div className="bg-azul-50 rounded-xl p-3">
                      <p className="text-xs font-semibold text-ambar-700 mb-1">Relação com os sinais desta edição</p>
                      <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{e.relacao}</p>
                    </div>
                  </div>
                  <a
                    href={e.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-azul-50 text-azul-600 rounded-lg hover:bg-azul-600 hover:text-white transition-all font-medium text-sm mt-4"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    Ver fonte<span className="sr-only">: {e.titulo} (abre em nova aba)</span>
                  </a>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── ANÁLISE ESTRATÉGICA ── */}
      <section id="analise" className="py-16 md:py-20 px-6 bg-fundo-azul/70">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Target className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Análise estratégica</span>
            </div>
            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              Diferenciação ou <span className="text-azul-600">commodity</span>
            </h2>
            <p className="text-gray-600 mb-8 text-base max-w-3xl text-pretty">
              Onde a vantagem acabou e o que ainda é difícil de copiar. Nesta edição, a regra mudou o que conta como diferencial.
            </p>

            <div className="bg-white rounded-2xl border-2 border-rosa-600 p-6 mb-8">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rosa-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-900 mb-1">A mudança de lado desta edição</p>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed">
                    <strong>A correção em dois turnos</strong> é agora requisito, e não diferencial. A Resolução CNE/CP nº 1/2026 só admite a pré-correção por IA como apoio à correção do professor, com leitura integral e sem aprovação em bloco. O que diferencia agora é demonstrar a conformidade antes do concorrente e manter a escola no controle de cada recurso.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <div className="bg-red-50 rounded-2xl p-8 border border-red-100">
                <div className="flex items-center gap-2 mb-6">
                  <TrendingDown className="w-5 h-5 text-red-500" />
                  <p className="font-bold text-red-700 text-sm uppercase tracking-wide">Virou commodity</p>
                </div>
                <div className="space-y-4">
                  {[
                    { item: "Correção em dois turnos", motivo: "Virou exigência da regra para quem oferece pré-correção por IA", novo: true },
                    { item: "Tutor que não entrega a resposta", motivo: "O Google levou o modo guiado ao Classroom, de graça, na edição #14" },
                    { item: "Ferramentas de estudo para o aluno", motivo: "Flashcards, quizzes e resumos chegam de graça pelas big techs desde a edição #13" },
                    { item: "Correção automática de redação", motivo: "Já roda em redes estaduais e em concorrentes desde a edição #13" },
                    { item: "Livro didático aberto com IA que cita a obra", motivo: "O Google ofereceu de graça, em 29–30 de outubro, centenas de livros abertos no Gemini Notebook, com resposta e citação", novo: true },
                    { item: "O modelo de IA em si", motivo: "Desde a edição #12, escolher modelo virou decisão de custo; três modelos novos em dez dias reforçam isso" },
                  ].map((c, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="text-red-400 mt-0.5 flex-shrink-0">▸</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm flex items-center gap-2 flex-wrap">
                          {c.item}
                          {c.novo && <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-rosa-600 text-white uppercase tracking-wide">Mudou nesta edição</span>}
                        </p>
                        <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{c.motivo}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-green-50 rounded-2xl p-8 border border-green-100">
                <div className="flex items-center gap-2 mb-6">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="font-bold text-green-700 text-sm uppercase tracking-wide">Ainda diferencia</p>
                </div>
                <div className="space-y-4">
                  {[
                    { item: "Conformidade demonstrada por recurso e por etapa", motivo: "A regra vale para todos, mas quem mostrar primeiro à escola o que já cumpre encurta a renovação. Não localizamos concorrente direto com essa demonstração pública", novo: true },
                    { item: "Interruptor por recurso, inclusive no essencial", motivo: "É o que grandes redes americanas cobram do Google e o que as alternativas oferecem", novo: true },
                    { item: "Resultado medido sem a IA", motivo: "A revisão de Stanford mostrou que o ganho do aluno pode sumir sem a IA; quem medir assim sai da comparação por uso", novo: true },
                    { item: "Ficha de cada recurso para a política da rede", motivo: "As redes vão rever contratos em 12 meses e pedir o que cada recurso faz e com que dados" },
                    { item: "Modo guiado ligado ao material adotado", motivo: "O tutor gratuito não sabe o que a turma está estudando nem devolve o erro ao professor" },
                    { item: "Conteúdo autoral alinhado à BNCC, citável pela IA", motivo: "O catálogo do Google traz livros abertos dos EUA e da Índia; o material adotado pela escola brasileira, alinhado ao currículo, é o que o tutor gratuito não tem. Não localizamos livro didático brasileiro nesse catálogo", novo: true },
                  ].map((d, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="text-green-500 mt-0.5 flex-shrink-0">▸</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm flex items-center gap-2 flex-wrap">
                          {d.item}
                          {d.novo && <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-green-700 text-white uppercase tracking-wide">Nova fronteira</span>}
                        </p>
                        <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{d.motivo}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── HYPE VS TENDÊNCIA REAL ── */}
      <section id="hype" className="py-16 md:py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <AlertCircle className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Hype ou tendência real</span>
            </div>
            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              Força e maturidade <span className="text-azul-600">do movimento</span>
            </h2>
            <p className="text-gray-600 mb-8 text-base max-w-3xl text-pretty">
              Quanto discurso há para a evidência disponível, e se o movimento já justifica mudar o roadmap.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-ambar-50 rounded-2xl p-7 border border-ambar-100">
                <p className="font-bold text-ambar-700 mb-2 text-sm uppercase tracking-wide flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Superestimado
                </p>
                <p className="text-[11px] text-ambar-700 mb-5 font-medium">Muito discurso, evidência ausente ou contrária</p>
                <div className="space-y-5">
                  {[
                    { titulo: "A regra nova trava a IA na escola", desc: "A resolução não proíbe a IA: admite a pré-correção com o professor e o uso nos anos finais com mediação. Restringe o que conversa com os alunos dos anos iniciais e o uso comercial de dados." },
                    { titulo: "O tamanho do fornecedor garante o lugar", desc: "Nova York, Los Angeles e Chicago avaliam buscadores que deixam desligar a IA, mesmo com o peso do Google nas escolas." },
                    { titulo: "O modelo mais novo, rápido e barato resolve a correção", desc: "Melhoria de visão, desempenho e preço são declarações das empresas. Não verificamos o desempenho em manuscrito em português, e a regra mantém a leitura integral e a nota com o professor." },
                    { titulo: "Tutor de IA melhora a nota", desc: "A revisão de Stanford encontrou evidência fraca e mista nas ferramentas do aluno, e ganhos que podem sumir quando ele é avaliado sem a IA." },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="text-ambar-400 mt-1 flex-shrink-0">▸</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm mb-1">{item.titulo}</p>
                        <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-azul-50 rounded-2xl p-7 border border-azul-200">
                <p className="font-bold text-azul-700 mb-2 text-sm uppercase tracking-wide flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Emergente
                </p>
                <p className="text-[11px] text-azul-700 mb-5 font-medium">Sinal real, cedo demais para conclusão firme</p>
                <div className="space-y-5">
                  {[
                    { titulo: "Troca de fornecedor por falta de controle", desc: "Até 25 de novembro, não localizamos rede grande que tenha decidido trocar. Se uma trocar, o argumento vale para todo o mercado." },
                    { titulo: "Letramento digital antes da IA", desc: "Defendido pela Unesco e previsto na regra. Pode virar condição para liberar recursos ao aluno, mas ainda sem formato definido." },
                    { titulo: "Certificação de produto de IA para escolas", desc: "Proposta da Inglaterra em consulta até fevereiro de 2027, voluntária e com pelo menos 18 meses para sair. Não localizamos selo equivalente em vigor." },
                    { titulo: "Livros abertos ancorados em IA como expectativa", desc: "O Google oferece centenas de livros dos EUA e da Índia, com citação. Cedo para dizer se as redes brasileiras vão passar a esperar o mesmo." },
                    { titulo: "Política de IA obrigatória nas redes", desc: "Maryland exigiu, a Flórida exigiu com prazo até 2027, e o Brasil agora exige que quem adota IA siga regras. O conteúdo das políticas ainda está sendo escrito." },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="text-azul-400 mt-1 flex-shrink-0">▸</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm mb-1">{item.titulo}</p>
                        <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-azul-50 rounded-2xl p-7 border border-azul-100">
                <p className="font-bold text-azul-700 mb-2 text-sm uppercase tracking-wide flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Tendência real
                </p>
                <p className="text-[11px] text-azul-700 mb-5 font-medium">Evidência convergente, já move roadmap</p>
                <div className="space-y-5">
                  {[
                    { titulo: "A IA entra pelo professor", desc: "A regra brasileira, a revisão de Stanford e a correção em dois turnos apontam na mesma direção. Já justifica mudar o roadmap." },
                    { titulo: "A escola decide recurso por recurso", desc: "O Google anunciou a ativação pela escola, e grandes redes americanas mostraram que, sem interruptor, consideram trocar de fornecedor." },
                    { titulo: "A idade é corte de produto", desc: "A regra brasileira afasta a IA generativa até o 5º ano, como já tinham feito redes e governos de fora." },
                    { titulo: "Evidência como condição de venda", desc: "Agora com o resultado medido sem a IA como pergunta central." },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="text-azul-400 mt-1 flex-shrink-0">▸</span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm mb-1">{item.titulo}</p>
                        <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 border-2 border-azul-200">
              <div className="flex items-center gap-3 mb-4">
                <Brain className="w-5 h-5 text-azul-600" />
                <p className="font-bold text-gray-900">O padrão desta quinzena</p>
              </div>
              <p className="text-gray-700 leading-relaxed md:columns-2 md:gap-10">
                A regra saiu e confirmou o desenho que vinha se formando: a IA entra na escola pelo professor, com a leitura e a nota nas mãos dele, e fica longe dos alunos dos anos iniciais. Nos EUA, grandes redes mostraram o outro lado: sem controle por recurso, até o fornecedor dominante corre o risco de ser trocado. As outras frentes ampliam o quadro: três modelos novos em dez dias tornam a pré-correção mais barata de testar, a Inglaterra propõe certificar produtos de IA e o Google oferece livros abertos com citação. Para um sistema de ensino, os próximos 12 meses são de adequação, e quem demonstrar conformidade primeiro, recurso por recurso e etapa por etapa, sai na frente.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
        </>
      )}

      {/* ── OPORTUNIDADES DE PRODUTO ── */}
      <section id="oportunidades" className="py-16 md:py-20 px-6 bg-fundo-azul/70">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full mb-6">
              <Lightbulb className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Prioridades estratégicas</span>
            </div>

            <h2 className="text-3xl md:text-4xl text-navy-900 font-bold mb-4 tracking-tight text-balance">
              O que isso muda no <span className="text-azul-600">nosso produto</span>
            </h2>
            <p className="text-gray-600 mb-4 text-base max-w-3xl text-pretty">
              O que os sinais desta quinzena mudam, na prática, para o nosso roadmap.
            </p>

            {/* Legenda prioridade */}
            <div className="flex items-center gap-6 mb-10 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-azul-600" />
                <span className="text-sm text-gray-600"><strong>Alta:</strong> janela estreita, agir agora</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rosa-600" />
                <span className="text-sm text-gray-600"><strong>Média:</strong> posicionar nos próximos ciclos</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-300" />
                <span className="text-sm text-gray-600"><strong>Baixa:</strong> monitorar</span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {[
                {
                  rastreio: "Sinal 1 · resumo",
                  sinal: "A Resolução CNE/CP nº 1/2026 está em vigor desde 12 de novembro, com vedações imediatas e 12 meses para adequar políticas, práticas e contratos",
                  problema: "Se a escola perguntar o que o produto já cumpre, hoje a resposta precisa ser montada caso a caso. Vale confirmar com Jurídico e Produto quais recursos já estão dentro da regra.",
                  oportunidade: "Mapa de conformidade por recurso e por etapa",
                  impacto: "Uma matriz com cada recurso de IA, a etapa em que aparece, se fala com o aluno, que dados usa e o que a regra exige dele, mantida a partir do catálogo e das configurações do produto. A estrutura pode partir do rubric de Maryland e dos critérios da consulta inglesa, em vez de começar do zero.",
                  professor: "Sabe o que pode usar com cada turma.",
                  aluno: "Efeito indireto: só usa o que a regra admite para a idade dele.",
                  gestor: "Renova o contrato com a conformidade demonstrada, e não prometida.",
                  roadmapItem: "Levantar o catálogo de recursos de IA com Jurídico e montar a primeira versão da matriz antes das renovações de contrato.",
                  prioridade: "Alta",
                  cor: "border-azul-600",
                  corBadge: "bg-azul-600 text-white",
                  area: "Produto / Jurídico"
                },
                {
                  rastreio: "Sinal 1 · edições #13 e #14",
                  sinal: "A regra admite a pré-correção por IA só como apoio à correção do professor, com leitura integral e sem aprovação em bloco",
                  problema: "Se a correção assistida do produto permite confirmar notas em lote ou não registra a leitura do professor, ela pode ficar fora da regra. Vale verificar como a tela de correção funciona hoje.",
                  oportunidade: "Correção em dois turnos com registro da leitura do professor",
                  impacto: "A sugestão da IA e a nota do professor ficam separadas, a confirmação é individual e o sistema registra a leitura. A oportunidade das edições #13 e #14 passa de desenho recomendado a requisito.",
                  professor: "Usa a pré-correção com respaldo da regra, e a nota continua dele.",
                  aluno: "Recebe devolutiva mais rápida, com a nota decidida por uma pessoa.",
                  gestor: "Comprova, numa auditoria, que a nota foi decidida por um professor.",
                  roadmapItem: "Bloquear a confirmação em lote, registrar a leitura e guardar as duas versões da correção.",
                  prioridade: "Alta",
                  cor: "border-azul-600",
                  corBadge: "bg-azul-600 text-white",
                  area: "Produto / Avaliação"
                },
                {
                  rastreio: "Sinal 1",
                  sinal: "A regra proíbe o uso de IA pelas crianças da educação infantil e afasta a IA generativa e conversacional dos anos iniciais",
                  problema: "Se algum recurso que conversa com o aluno está disponível até o 5º ano, ele precisa mudar. Vale confirmar com Produto em que séries cada recurso aparece.",
                  oportunidade: "Corte por etapa nos recursos que falam com o aluno",
                  impacto: "Regras de disponibilidade por etapa no produto, acima das configurações da escola: recursos conversacionais desligados até o 5º ano e, nos anos finais, ligados à atividade atribuída pelo professor.",
                  professor: "Nos anos iniciais, continua usando a IA no planejamento, sem a turma acessar.",
                  aluno: "Até o 5º ano, não conversa com IA na escola.",
                  gestor: "Não precisa configurar série a série para cumprir a regra.",
                  roadmapItem: "Mapear a disponibilidade de cada recurso por série e criar a regra de etapa no cadastro.",
                  prioridade: "Alta",
                  cor: "border-azul-600",
                  corBadge: "bg-azul-600 text-white",
                  area: "Produto / Plataforma"
                },
                {
                  rastreio: "Sinal 2 · edição #14",
                  sinal: "Três das quatro maiores redes americanas avaliam trocar a Busca do Google porque não conseguem desligar as respostas de IA",
                  problema: "Se algum recurso de IA do produto vem embutido numa função essencial, sem interruptor próprio, a escola que quer menos IA pode trocar o produto inteiro. Vale verificar onde isso acontece.",
                  oportunidade: "Interruptor por recurso, inclusive no que é essencial",
                  impacto: "Cada função continua funcionando com a IA desligada, e a escola liga só a camada de IA que quiser. Amplia a ativação pela escola da edição #14.",
                  professor: "Mantém a ferramenta que usa mesmo se a escola desligar a IA.",
                  aluno: "Usa a versão que a escola liberou.",
                  gestor: "Não precisa escolher entre tudo e nada.",
                  roadmapItem: "Testar cada função com a IA desligada e separar a camada de IA onde ela estiver embutida.",
                  prioridade: "Média",
                  cor: "border-rosa-600",
                  corBadge: "bg-rosa-600 text-white",
                  area: "Produto / Engenharia"
                },
                {
                  rastreio: "Sinal 3 · ausência recorrente",
                  sinal: "A revisão de Stanford encontrou mais resultado nas ferramentas para o professor e ganhos do aluno que podem sumir quando ele é avaliado sem a IA",
                  problema: "Se os recursos do aluno são medidos só com dados de uso, o produto não sabe se o ganho continua sem a IA. Vale confirmar com o time de dados o que já é medido fora da plataforma.",
                  oportunidade: "Avaliação sem IA para os recursos do aluno",
                  impacto: "Comparar turmas com e sem o recurso numa avaliação feita sem IA, com uma rede parceira. Amplia a medida em avaliação externa da edição #14.",
                  professor: "Vê se o recurso ajuda o aluno a aprender, e não só a entregar.",
                  aluno: "Só recebe em escala o que mostrou ganho sem a IA.",
                  gestor: "Tem um número que não depende do uso da ferramenta.",
                  roadmapItem: "Fechar com uma rede parceira o desenho da avaliação sem IA para o próximo recurso do aluno.",
                  prioridade: "Média",
                  cor: "border-rosa-600",
                  corBadge: "bg-rosa-600 text-white",
                  area: "Evidência / Dados"
                },
                {
                  rastreio: "Sinal 4",
                  sinal: "Três modelos de fronteira saíram entre 9 e 18 de novembro, com melhorias em visão e preço menor em ao menos dois, segundo a cobertura",
                  problema: "Se o primeiro turno da correção roda num único modelo, sem comparação recente, o custo e a qualidade podem estar longe do que já está disponível. Vale confirmar com Engenharia qual modelo está em uso e quando foi comparado pela última vez.",
                  oportunidade: "Teste comparativo de modelos para o primeiro turno da correção",
                  impacto: "Comparar os modelos novos e o atual numa amostra de redações manuscritas reais, medindo qualidade da leitura, custo e tempo, com professores avaliando as sugestões. É uma investigação, e não uma troca.",
                  professor: "Recebe sugestões melhores ou mais rápidas e continua lendo e decidindo.",
                  aluno: "Devolutiva mais rápida, com a nota decidida por uma pessoa.",
                  gestor: "Passa a ter o custo por correção como número para negociar contratos.",
                  roadmapItem: "Montar a amostra com professores, definir o critério de qualidade e rodar a comparação antes de fixar o modelo.",
                  prioridade: "Média",
                  cor: "border-rosa-600",
                  corBadge: "bg-rosa-600 text-white",
                  area: "Engenharia / Dados"
                },
                {
                  rastreio: "Evolução · edição #14 e Sinal 2",
                  sinal: "O Google ofereceu de graça centenas de livros didáticos abertos no Gemini Notebook, com respostas que citam a obra, e levou o Guided Learning ao Classroom",
                  problema: "Se o recurso de tutoria do produto responde sem citar a obra adotada, ele concorre com uma oferta gratuita que cita. Vale comparar o que o nosso faz com o que o Google faz.",
                  oportunidade: "Respostas ancoradas na obra adotada, com citação do trecho",
                  impacto: "A IA responde a partir da obra que a escola adotou e cita o trecho com link, ligada ao capítulo que a turma estuda. Evolui a oportunidade do modo guiado da edição #14, que sobe de Baixa para Média com a oferta de livros abertos do Google.",
                  professor: "Confere a resposta no trecho da obra.",
                  aluno: "Estuda sobre o capítulo que vai ser cobrado, com a fonte à vista.",
                  gestor: "Justifica pagar por algo que a ferramenta gratuita não entrega: o material adotado.",
                  roadmapItem: "Investigar com Jurídico e Produto como indexar o acervo por trecho e citar, com direitos e dados resolvidos.",
                  prioridade: "Média",
                  cor: "border-rosa-600",
                  corBadge: "bg-rosa-600 text-white",
                  area: "Produto / Conteúdo"
                },
                {
                  rastreio: "Sinal 1 · forças de contexto",
                  sinal: "A regra e a Unesco põem o letramento digital dos alunos antes do uso da IA",
                  problema: "Se o produto libera recursos de IA ao aluno sem formação junto, a escola pode ser questionada. Vale avaliar o que já existe de conteúdo sobre IA no material.",
                  oportunidade: "Trilha de letramento em IA junto com os recursos do aluno",
                  impacto: "Conteúdo curto de letramento digital ligado à primeira ativação de cada recurso para o aluno, aproveitando o material que já existe.",
                  professor: "Tem material pronto para preparar a turma.",
                  aluno: "Aprende a checar o que a IA responde.",
                  gestor: "Atende à orientação de formação antes do uso.",
                  roadmapItem: "Levantar o conteúdo existente sobre IA no material e ligá-lo à ativação dos recursos.",
                  prioridade: "Baixa",
                  cor: "border-gray-200",
                  corBadge: "bg-gray-200 text-gray-700",
                  area: "Conteúdo / Pedagógico"
                },
].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  className={`bg-white rounded-2xl border-2 ${item.cor} p-6 hover:shadow-md transition-all flex flex-col`}
                >
                  <div className="flex items-start justify-between mb-3 gap-2 flex-wrap">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${item.corBadge}`}>
                      {item.prioridade}
                    </span>
                    <span className="text-xs text-gray-600 font-medium">{item.area}</span>
                  </div>

                  {!modoExecutivo && (
                    <div className="inline-flex items-center gap-1.5 mb-3 self-start bg-gray-100 rounded-full px-2.5 py-1">
                      <Library className="w-3 h-3 text-gray-600" />
                      <span className="text-[11px] font-semibold text-gray-600 uppercase tracking-wide">Rastreável a: {item.rastreio}</span>
                    </div>
                  )}

                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-gray-600">Sinal observado</p>
                  <p className="text-sm md:text-xs text-gray-600 mb-4 italic leading-relaxed">{item.sinal}</p>

                  <div className="border-l-2 border-red-400 pl-4 mb-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-red-700">Problema</p>
                    <p className="text-sm md:text-xs text-gray-600 leading-relaxed">{item.problema}</p>
                  </div>

                  <h3 className="font-bold text-navy-900 mb-2 text-base leading-snug">{item.oportunidade}</h3>
                  <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-4">{item.impacto}</p>

                  <div className="border-l-2 border-rosa-600 pl-4 space-y-2 mb-5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-rosa-600">Impacto esperado</p>
                    {[
                      { label: 'Professor', valor: item.professor },
                      { label: 'Aluno', valor: item.aluno },
                      { label: 'Gestor', valor: item.gestor },
                    ].map(linha => (
                      <p key={linha.label} className="text-sm md:text-xs text-gray-700 leading-relaxed">
                        <span className="font-semibold text-gray-900">{linha.label}:</span> {linha.valor}
                      </p>
                    ))}
                  </div>

                  <div className="border-l-2 border-lilas-500 pl-4 mt-auto">
                    <p className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 text-lilas-600">Implicação para roadmap</p>
                    <p className="text-sm md:text-xs text-gray-700 leading-relaxed">{item.roadmapItem}</p>
                  </div>
                </motion.div>
              ))}
            </div>

          </motion.div>
        </div>
      </section>
      {/* ── SAÍDA DA LEITURA EXECUTIVA ── */}
      {modoExecutivo && (
        <section className="pb-20 px-6 bg-azul-50/30">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl border-2 border-azul-100 p-7 text-center">
              <p className="font-bold text-gray-900 mb-2">Fim da leitura executiva</p>
              <p className="text-sm md:text-xs text-gray-600 leading-relaxed mb-5">
                Nove seções ficaram de fora: as evidências por trás de cada conclusão, a concorrência, o que não aconteceu, os casos de fora e as capacidades que podem entrar no roadmap.
              </p>
              <button
                onClick={() => {
                  setModoLeitura('completa');
                  setTimeout(() => scrollToSection('movimentos'), 80);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-azul-600 text-white rounded-lg font-medium hover:bg-azul-700 transition-colors text-sm"
              >
                <LayoutList className="w-4 h-4" />
                Ler a edição completa
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── EDIÇÕES ANTERIORES ── */}
      <section id="edicoes" className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-azul-50 rounded-full mb-6">
              <BookOpen className="w-4 h-4 text-azul-600" />
              <span className="text-sm text-azul-600 font-medium">Arquivo</span>
            </div>

            <h2 className="text-4xl md:text-5xl text-navy-900 font-bold mb-4">
              Edições <span className="text-azul-600">anteriores</span>
            </h2>
            <p className="text-gray-600 mb-12">
              Todas as edições do Radar, da mais recente à mais antiga.
            </p>

            <div
              ref={gradeArquivoRef}
              tabIndex={-1}
              aria-label={`Edições ${inicioArquivo + 1} a ${inicioArquivo + edicoesDaPagina.length} de ${ARQUIVO.length}`}
              className="grid md:grid-cols-2 lg:grid-cols-3 md:auto-rows-fr gap-6 scroll-mt-28 outline-none"
            >
              {edicoesDaPagina.map(ed => (
                <motion.div
                  key={ed.view}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="bg-gray-50 p-6 rounded-xl border border-gray-200 hover:border-azul-600 hover:shadow-md transition-all flex flex-col"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-600 mb-1">Edição anterior</p>
                      <p className="text-sm text-gray-700">{ed.rotulo}</p>
                    </div>
                    <div className="w-8 h-8 bg-azul-100 rounded-lg flex items-center justify-center">
                      <FileText className="w-4 h-4 text-azul-600" />
                    </div>
                  </div>
                  <h3 className="font-bold text-navy-900 mb-3">{ed.titulo}</h3>
                  <p className="text-sm md:text-xs text-gray-600 mb-4 leading-relaxed">{ed.resumo}</p>
                  <button
                    onClick={() => goToEdicao(ed.view)}
                    className="w-full mt-auto px-4 py-2 bg-azul-600 text-white rounded-lg font-medium hover:bg-azul-700 transition-colors text-sm"
                  >
                    Abrir edição<span className="sr-only">: {ed.rotulo}</span>
                  </button>
                </motion.div>
              ))}
            </div>

            {totalPaginasArquivo > 1 && (
              <nav aria-label="Páginas do arquivo" className="mt-10 pt-6 border-t border-gray-200 flex flex-col-reverse sm:flex-row items-center justify-between gap-4">
                <p aria-live="polite" className="text-sm md:text-xs text-gray-600 tabular-nums">
                  Edições {inicioArquivo + 1}–{inicioArquivo + edicoesDaPagina.length} de {ARQUIVO.length}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => irParaPaginaArquivo(paginaArquivo - 1)}
                    disabled={paginaArquivo === 1}
                    className="inline-flex items-center gap-1 h-11 pl-2.5 pr-3.5 rounded-lg text-sm font-medium text-navy-900 border border-gray-200 bg-white transition-[border-color,color] duration-150 hover:border-azul-600 hover:text-azul-600 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-200 disabled:hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600"
                  >
                    <ChevronLeft aria-hidden="true" className="w-4 h-4" />
                    Anterior
                  </button>
                  {paginasVisiveis(paginaArquivo, totalPaginasArquivo).map((p, i) =>
                    p === '…' ? (
                      <span key={`salto-${i}`} aria-hidden="true" className="w-6 text-center text-sm text-gray-500">…</span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => irParaPaginaArquivo(p)}
                        aria-current={p === paginaArquivo ? 'page' : undefined}
                        aria-label={`Página ${p}`}
                        className={`min-w-11 h-11 px-2 rounded-lg text-sm font-semibold tabular-nums transition-[background-color,border-color,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600 ${
                          p === paginaArquivo
                            ? 'bg-azul-600 text-white border border-azul-600'
                            : 'bg-white text-navy-900 border border-gray-200 hover:border-azul-600 hover:text-azul-600'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    onClick={() => irParaPaginaArquivo(paginaArquivo + 1)}
                    disabled={paginaArquivo === totalPaginasArquivo}
                    className="inline-flex items-center gap-1 h-11 pl-3.5 pr-2.5 rounded-lg text-sm font-medium text-navy-900 border border-gray-200 bg-white transition-[border-color,color] duration-150 hover:border-azul-600 hover:text-azul-600 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-gray-200 disabled:hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azul-600"
                  >
                    Próxima
                    <ChevronRight aria-hidden="true" className="w-4 h-4" />
                  </button>
                </div>
              </nav>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="relative overflow-hidden bg-navy-900 text-white">
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <img src={radarLogoClaro} alt="Radar" className="h-10 md:h-11 w-auto mx-auto mb-5" />
            <p className="text-white/80 text-sm md:text-base font-medium mb-1">
              Inteligência Estratégica de IA na Educação
            </p>
            <p className="text-white/60 text-xs mb-7">
              Sinais · Padrões · Riscos · Oportunidades para produtos educacionais
            </p>

            <p className="text-white/80 text-sm md:text-xs leading-relaxed max-w-[68ch] mx-auto mb-10">
              O Radar acompanha movimentos de mercado, concorrência, pesquisa, tecnologia e regulação e os traduz em sinais, padrões, riscos e oportunidades para produtos educacionais.
            </p>

            <div className="pt-8 border-t border-white/15 flex flex-col items-center gap-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">Uma publicação do</span>
              <img src={hubLogoClaro} alt="Hub de IA, Produto e Experiência" className="h-11 md:h-12 w-auto" />
              <div className="space-y-1 mt-2">
                <p className="text-white/70 text-sm">Curadoria e análise: <span className="text-white font-medium">Silvana Helena</span></p>
                <p className="text-white/60 text-xs tabular-nums">Novembro de 2026 · Edição #15 · 7–25 nov</p>
              </div>
            </div>
          </motion.div>
        </div>
      </footer>

      {showScrollTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-11 h-11 md:w-12 md:h-12 bg-rosa-600 hover:bg-rosa-700 active:scale-[0.96] text-white rounded-full shadow-[0_8px_20px_-6px_rgba(225,29,118,0.55)] transition-[background-color,scale] duration-150 z-40 flex items-center justify-center"
          aria-label="Voltar ao topo"
        >
          <ChevronUp className="w-5 h-5 md:w-6 md:h-6" />
        </motion.button>
      )}
    </div>
    </MotionConfig>
  );
}

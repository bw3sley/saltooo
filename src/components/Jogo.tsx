"use client";
import { CalendarDays, ChartColumn, Check, CircleAlert, CircleQuestionMark, Settings, Undo2, WifiOff, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { textoParaCompartilhar } from "@/lib/compartilhar";
import { dataDeBrasilia } from "@/lib/dia";
import { caminhoAtual, criarDicionario, normalizar, type Desafio, type Dicionario } from "@/lib/jogo";
import { useJogo } from "@/lib/store";
import { Ajuda, Caminho, Configuracoes, Estatisticas } from "./Modais";
import { Concluido, Vitoria } from "./Resultado";
import { Tabuleiro, tempoDeRevelar } from "./Tabuleiro";
import { Teclado } from "./Teclado";
import { Botao, BotaoIcone, Logo } from "./ui";

type Janela = "ajuda" | "estatisticas" | "configuracoes" | "caminho" | null;
type Situacao = "carregando" | "pronto" | "falha" | "offline";
type Aviso = { icone: LucideIcon; texto: string; erro?: boolean };

const buscar = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r;
};

export function Jogo() {
  const { partida, digitadas, aoVivo, tema, reduzir, digitar, apagar, desfazer } = useJogo();
  const [situacao, setSituacao] = useState<Situacao>("carregando");
  const [janela, setJanela] = useState<Janela>(null);
  const [novo, setNovo] = useState<Desafio | null>(null);
  const [celebrou, setCelebrou] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const dicionario = useRef<Dicionario | null>(null);

  const carregar = useCallback(async () => {
    const jogo = useJogo.getState;
    try {
      dicionario.current ??= criarDicionario(await (await buscar("/palavras.txt")).text());
      let desafio: Desafio;
      try {
        desafio = await (await buscar("/api/desafio")).json();
      } catch (e) {
        // Sem servidor, a partida salva de hoje continua valendo.
        const salvo = jogo().partida?.desafio;
        if (salvo?.data !== dataDeBrasilia(new Date())) throw e;
        desafio = salvo;
      }
      const p = jogo().partida;
      const emJogo = jogo().digitadas.length > 0 || jogo().aoVivo;
      if (emJogo && p?.desafio.data === desafio.data) return;
      // Virou o dia no meio de uma partida: avisa em vez de apagar.
      if (emJogo && p && p.jogadas.length > 0 && !p.concluida) return setNovo(desafio);
      jogo().iniciar(desafio);
      setCelebrou(false);
      setNovo(null);
      setSituacao("pronto");
    } catch {
      setSituacao((s) => (s === "pronto" ? s : navigator.onLine ? "falha" : "offline"));
    }
  }, []);

  useEffect(() => {
    void Promise.resolve(useJogo.persist.rehydrate()).then(async () => {
      await carregar();
      if (!useJogo.getState().viuAjuda) setJanela("ajuda");
    });
    const voltou = () => { if (document.visibilityState === "visible") void carregar(); };
    const caiu = () => setAviso({ icone: WifiOff, texto: "Sem internet. Seu jogo está salvo." });
    document.addEventListener("visibilitychange", voltou);
    window.addEventListener("offline", caiu);
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
    return () => {
      document.removeEventListener("visibilitychange", voltou);
      window.removeEventListener("offline", caiu);
    };
  }, [carregar]);

  useEffect(() => {
    if (situacao === "carregando") return;
    document.documentElement.dataset.tema = tema;
    document.documentElement.dataset.reduzir = reduzir ? "sim" : "nao";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", tema === "ardosia" ? "#293548" : "#f8f5ec");
  }, [tema, reduzir, situacao]);

  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(null), 3000);
    return () => clearTimeout(id);
  }, [aviso]);

  const concluida = partida?.concluida ?? false;
  const letras = partida?.desafio.origem.length ?? 5;
  useEffect(() => {
    if (!concluida || !aoVivo) return;
    const id = setTimeout(() => setCelebrou(true), tempoDeRevelar(letras) * 1000 + 1000);
    return () => clearTimeout(id);
  }, [concluida, aoVivo, letras]);

  const confirmar = useCallback(() => {
    if (dicionario.current) useJogo.getState().confirmar(dicionario.current);
  }, []);

  const jogando = situacao === "pronto" && !concluida;
  useEffect(() => {
    if (!jogando) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      if (e.key === "Enter") {
        // Com o foco num botão, o Enter é do botão.
        if (!e.repeat && !(e.target instanceof HTMLButtonElement)) confirmar();
      } else if (e.key === "Backspace") {
        apagar();
      } else if (e.key.length === 1) {
        const letra = normalizar(e.key);
        if (/^[A-Z]$/.test(letra)) digitar(letra);
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [jogando, confirmar, apagar, digitar]);

  const compartilhar = async () => {
    if (!partida) return;
    const texto = textoParaCompartilhar(partida.desafio, partida.jogadas, location.origin);
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ text: texto });
      await navigator.clipboard.writeText(texto);
      setAviso({ icone: Check, texto: "Resultado copiado." });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setAviso({ icone: CircleAlert, texto: "Não deu para copiar. Tente de novo.", erro: true });
    }
  };

  const fecharAjuda = () => {
    useJogo.getState().fecharAjuda();
    setJanela(null);
  };
  const fechar = (qual: Janela) => () => setJanela((j) => (j === qual ? null : j));

  let conteudo;
  if (situacao === "carregando") {
    conteudo = (
      <div role="status" aria-label="Carregando" className="m-auto flex gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className="size-(--lado) animate-pulse rounded-lg bg-peca motion-reduce:animate-none" />)}
      </div>
    );
  } else if (situacao !== "pronto" || !partida) {
    const semRede = situacao === "offline";
    conteudo = (
      <Estado
        icone={semRede ? WifiOff : CircleAlert}
        titulo={semRede ? "Você está sem internet" : "O desafio não carregou"}
        texto={semRede ? "Conecte-se para jogar hoje." : "Tente de novo em alguns segundos."}
        botao="Tentar de novo"
        acao={() => void carregar()}
      />
    );
  } else if (novo) {
    conteudo = (
      <Estado icone={CalendarDays} titulo="Tem desafio novo" texto="O de ontem já terminou." botao="Jogar o de hoje"
        acao={() => { useJogo.getState().iniciar(novo); setNovo(null); }} />
    );
  } else if (concluida && (!aoVivo || celebrou)) {
    const props = { desafio: partida.desafio, jogadas: partida.jogadas, compartilhar, aoVirar: carregar };
    conteudo = aoVivo
      ? <Vitoria {...props} verEstatisticas={() => setJanela("estatisticas")} />
      : <Concluido {...props} verCaminho={() => setJanela("caminho")} />;
  } else {
    const turnos = partida.jogadas.length;
    const podeDesfazer = !concluida && caminhoAtual(partida.desafio.origem, partida.jogadas).length > 1;
    conteudo = (
      <div className="mx-auto flex min-h-0 w-full max-w-130 flex-1 flex-col pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] max-sm:baixa:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <Tabuleiro />
        <div className="flex shrink-0 items-center justify-between px-4 pt-3 pb-3.5 sm:px-0 baixa:py-2">
          <p aria-live="polite" className="flex items-baseline gap-1.5">
            <span className="text-xl font-semibold">{turnos}</span>
            <span className="text-secundario">{turnos === 1 ? "turno" : "turnos"}</span>
          </p>
          <Botao tipo="secundario" icone={Undo2} disabled={!podeDesfazer} onClick={desfazer}>Desfazer</Botao>
        </div>
        <Teclado
          vazia={concluida || !digitadas.some(Boolean)}
          pronta={!concluida && digitadas.every(Boolean)}
          digitar={digitar}
          apagar={apagar}
          confirmar={confirmar}
        />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion={reduzir ? "always" : "user"}>
      <div className="flex h-dvh min-h-130 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-linha pr-2 pl-4 baixa:h-12">
          <Logo />
          <nav aria-label="Menu" className="flex">
            <BotaoIcone icone={CircleQuestionMark} rotulo="Como jogar" onClick={() => setJanela("ajuda")} />
            <BotaoIcone icone={ChartColumn} rotulo="Estatísticas" onClick={() => setJanela("estatisticas")} />
            <BotaoIcone icone={Settings} rotulo="Configurações" onClick={() => setJanela("configuracoes")} />
          </nav>
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{conteudo}</main>
      </div>

      <Ajuda aberto={janela === "ajuda"} aoFechar={fecharAjuda} />
      <Estatisticas aberto={janela === "estatisticas"} aoFechar={fechar("estatisticas")} />
      <Configuracoes aberto={janela === "configuracoes"} aoFechar={fechar("configuracoes")} />
      {partida && <Caminho aberto={janela === "caminho"} aoFechar={fechar("caminho")} desafio={partida.desafio} jogadas={partida.jogadas} />}

      <div role="status" className="pointer-events-none fixed inset-x-0 top-20 z-10 flex justify-center px-4">
        <AnimatePresence>
          {aviso && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex items-center gap-3 rounded-lg border bg-papel px-4 py-3 font-medium shadow-[0_6px_20px_rgb(18_20_22/0.12)] ${aviso.erro ? "border-erro" : "border-linha"}`}
            >
              <aviso.icone size={20} aria-hidden className={aviso.erro ? "text-erro" : "text-foco"} />
              {aviso.texto}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

function Estado({ icone: Icone, titulo, texto, botao, acao }: { icone: LucideIcon; titulo: string; texto: string; botao: string; acao: () => void }) {
  return (
    <section className="m-auto flex w-full max-w-70 flex-col items-center gap-5 text-center">
      <Icone size={32} aria-hidden className="text-secundario" />
      <div className="flex flex-col gap-1">
        <h1 className="text-xl leading-7 font-semibold">{titulo}</h1>
        <p className="text-secundario">{texto}</p>
      </div>
      <Botao onClick={acao}>{botao}</Botao>
    </section>
  );
}

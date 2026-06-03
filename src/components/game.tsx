"use client";
import { CalendarDays, ChartColumn, Check, CircleAlert, CircleQuestionMark, Settings, WifiOff, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { fetchChallenge, fetchWords } from "@/http/game";
import { shareText } from "@/utils/share";
import { brasiliaDate, timeUntilMidnight } from "@/utils/date";
import { createDictionary, normalizeWord, type Challenge, type Dictionary } from "@/utils/game";
import { useGame } from "@/stores/game-store";
import { Help, PathDialog, SettingsDialog, Statistics } from "./dialogs";
import { Completed, Victory } from "./result";
import { Board, LoadingWord } from "./board";
import { flipDuration, lockDuration, revealTiming } from "./reveal";
import { Keyboard } from "./keyboard";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";

type DialogName = "help" | "stats" | "settings" | "path" | null;
type LoadStatus = "loading" | "ready" | "failed" | "offline";
type Notice = { icon: LucideIcon; text: string; error?: boolean };

const motionPreference = "(prefers-reduced-motion: reduce)";
function subscribeMotion(update: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export function Game() {
  const systemReduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionPreference).matches, () => false);
  const { game, current, cursor, live, theme, reduceMotion, typeLetter, erase, select } = useGame();
  const reduced = reduceMotion || systemReduced;
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [dialogName, setDialogName] = useState<DialogName>(null);
  const [newChallenge, setNewChallenge] = useState<Challenge | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const dictionary = useRef<Dictionary | null>(null);

  const load = useCallback(async () => {
    const getGame = useGame.getState;
    try {
      dictionary.current ??= createDictionary(await fetchWords());
      let challenge: Challenge;
      try {
        challenge = await fetchChallenge();
      } catch (e) {
        const saved = getGame().game?.challenge;
        if (saved?.date !== brasiliaDate(new Date())) throw e;
        challenge = saved;
      }
      const p = getGame().game;
      const inProgress = getGame().typed.length > 0 || getGame().live;
      setStatus("ready");
      if (inProgress && p?.challenge.date === challenge.date) return;
      if (inProgress && p && (p.moves.length > 0 || getGame().current !== null) && !p.completed) return setNewChallenge(challenge);
      getGame().start(challenge);
      setCelebrated(false);
      setNewChallenge(null);
    } catch {
      if (getGame().game?.challenge.date !== brasiliaDate(new Date()) || !dictionary.current) {
        setStatus(navigator.onLine ? "failed" : "offline");
      }
    }
  }, []);

  useEffect(() => {
    const onSaveFailure = () => setNotice({ icon: CircleAlert, text: "Não foi possível salvar. Se fechar a página, você pode perder a partida.", error: true });
    const onStorage = (event: StorageEvent) => {
      if (event.key === "salto" && event.newValue) void useGame.persist.rehydrate();
    };
    window.addEventListener("salto-save-failed", onSaveFailure);
    window.addEventListener("storage", onStorage);
    void Promise.resolve(useGame.persist.rehydrate()).then(async () => {
      await load();
      if (!useGame.getState().seenHelp) setDialogName("help");
    });
    const onVisibilityChange = () => { if (document.visibilityState === "visible") void load(); };
    const onOffline = () => setNotice({ icon: WifiOff, text: "Você está sem internet." });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", load);
    if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {});
    return () => {
      window.removeEventListener("salto-save-failed", onSaveFailure);
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", load);
    };
  }, [load]);

  useEffect(() => {
    if (status === "loading") return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.reduceMotion = reduceMotion ? "true" : "false";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "slate" ? "#293548" : "#f8f5ec");
  }, [theme, reduceMotion, status]);

  useEffect(() => {
    if (!notice || dialogName || status === "loading") return;
    const id = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(id);
  }, [notice, dialogName, status]);

  const completed = game?.completed ?? false;
  const revealDuration = game && completed && live
    ? revealTiming(game.moves.at(-2)?.word ?? game.challenge.source, game.challenge.target, reduced).revealDuration
    : 0;
  useEffect(() => {
    if (!completed || !live || celebrated) return;
    if (!revealDuration) return setCelebrated(true);
    // The final lock starts halfway through the last flip.
    const end = revealDuration + Math.max(0, lockDuration - flipDuration / 2);
    const id = setTimeout(() => setCelebrated(true), end * 1000);
    return () => clearTimeout(id);
  }, [completed, live, celebrated, revealDuration]);

  const submit = useCallback(() => {
    if (dictionary.current) useGame.getState().submit(dictionary.current);
  }, []);

  const playing = status === "ready" && !completed && !newChallenge;
  const date = game?.challenge.date;
  useEffect(() => {
    if (!playing || !date) return;
    const id = setTimeout(load, timeUntilMidnight(date, Date.now()));
    return () => clearTimeout(id);
  }, [playing, date, load]);
  const focusLetter = useCallback(() => {
    const { cursor } = useGame.getState();
    document.querySelector<HTMLButtonElement>(`[data-letter="${cursor}"]`)?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (playing && !dialogName) focusLetter();
  }, [playing, dialogName, game?.moves, cursor, focusLetter]);

  useEffect(() => {
    if (!playing || dialogName) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.isComposing || e.defaultPrevented) return;
      const tile = e.target instanceof HTMLElement && e.target.hasAttribute("data-letter");
      if (e.key === "Enter") {
        if (!tile && e.target !== document.body) return;
        e.preventDefault();
        if (!e.repeat) submit();
      } else if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const { cursor, typed } = useGame.getState();
        const next = e.key === "Home" ? 0 : e.key === "End" ? typed.length - 1
          : cursor + (e.key === "ArrowRight" ? 1 : -1);
        select((next + typed.length) % typed.length);
        focusLetter();
      } else if (e.key === "Backspace" || e.key === "Delete") {
        e.preventDefault();
        erase();
        focusLetter();
      } else if (e.key.length === 1) {
        const letter = normalizeWord(e.key);
        if (/^[A-Z]$/.test(letter)) {
          typeLetter(letter);
          focusLetter();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [playing, dialogName, submit, erase, typeLetter, select, focusLetter]);

  const share = async () => {
    if (!game) return;
    const text = shareText(game.challenge, game.moves, location.origin);
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ text: text });
      await navigator.clipboard.writeText(text);
      setNotice({ icon: Check, text: "Resultado copiado." });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setNotice({ icon: CircleAlert, text: "Não deu para copiar. Tente de novo.", error: true });
    }
  };

  const closeHelp = () => {
    useGame.getState().closeHelp();
    setDialogName(null);
  };
  const closeDialog = (which: DialogName) => () => setDialogName((j) => (j === which ? null : j));

  let content;
  if (status === "loading") {
    content = <LoadingWord />;
  } else if (status !== "ready" || !game) {
    const offline = status === "offline";
    content = (
      <State
        icon={offline ? WifiOff : CircleAlert}
        title={offline ? "Você está sem internet" : "O desafio não carregou"}
        text={offline ? "Conecte-se para jogar hoje." : "Tente de novo em alguns segundos."}
        button="Tentar de novo"
        action={() => void load()}
      />
    );
  } else if (newChallenge) {
    content = (
      <State icon={CalendarDays} title="Tem desafio novo" text="O de ontem já terminou." button="Jogar o de hoje"
        action={() => { useGame.getState().start(newChallenge); setNewChallenge(null); }} />
    );
  } else if (completed && (!live || celebrated)) {
    const props = { challenge: game.challenge, moves: game.moves, share, onDayChange: load };
    content = live
      ? <Victory {...props} reduced={reduced} showStats={() => setDialogName("stats")} />
      : <Completed {...props} showPath={() => setDialogName("path")} />;
  } else {
    const turns = game.moves.length;
    content = (
      <div className="mx-auto flex min-h-0 w-full max-w-130 flex-1 flex-col pt-[8px] pb-[max(16px,env(safe-area-inset-bottom))] compact:pb-[max(8px,env(safe-area-inset-bottom))]">
        <Board reduced={reduced} />
        <div className="flex shrink-0 items-center justify-center px-4 pt-[12px] pb-[14px] sm:px-0 compact:py-[8px]">
          <p aria-live="polite" className="flex items-baseline gap-1.5 text-[min(1rem,6vw)]">
            <span className="text-[min(1.25rem,7vw)] font-semibold">{turns.toLocaleString("pt-BR")}</span>
            <span className="text-secondary">{turns === 1 ? "turno" : "turnos"}</span>
          </p>
        </div>
        <Keyboard
          empty={completed || current === null}
          ready={!completed && current !== null}
          typeLetter={(letter) => { typeLetter(letter); focusLetter(); }}
          erase={() => { erase(); focusLetter(); }}
          submit={() => { submit(); focusLetter(); }}
        />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion={reduced ? "always" : "never"}>
      <div className="flex h-dvh min-h-[520px] flex-col">
        <header className="flex h-[64px] shrink-0 items-center justify-between border-b border-divider compact:h-[48px]">
          <div className="mx-auto flex w-full max-w-130 items-center justify-between pr-[8px] pl-[16px] sm:px-0">
            <Logo />
            <nav aria-label="Menu" className="flex">
              <Button size="icon" icon={CircleQuestionMark} aria-label="Como jogar" onClick={() => setDialogName("help")} />
              <Button size="icon" icon={ChartColumn} aria-label="Estatísticas" onClick={() => setDialogName("stats")} />
              <Button size="icon" icon={Settings} aria-label="Configurações" onClick={() => setDialogName("settings")} />
            </nav>
          </div>
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{content}</main>
      </div>

      <Help open={dialogName === "help"} onClose={closeHelp} />
      <Statistics open={dialogName === "stats"} onClose={closeDialog("stats")} />
      <SettingsDialog open={dialogName === "settings"} onClose={closeDialog("settings")} />
      {game && <PathDialog open={dialogName === "path"} onClose={closeDialog("path")} challenge={game.challenge} moves={game.moves} />}

      <div role="status" className="pointer-events-none fixed inset-x-0 top-20 z-10 flex justify-center px-4">
        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: reduced ? 0 : -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex items-center gap-3 rounded-lg border bg-paper px-4 py-3 font-medium shadow-[0_6px_20px_rgb(18_20_22/0.12)] ${notice.error ? "border-error" : "border-divider"}`}
            >
              <notice.icon size={20} aria-hidden className={notice.error ? "text-error" : "text-focus"} />
              {notice.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

function State({ icon: Icon, title, text, button, action }: { icon: LucideIcon; title: string; text: string; button: string; action: () => void }) {
  return (
    <section className="m-auto flex w-full max-w-70 flex-col items-center gap-5 text-center">
      <Icon size={32} aria-hidden className="text-secondary" />
      <div className="flex flex-col gap-1">
        <h1 className="text-xl leading-7 font-semibold">{title}</h1>
        <p className="text-secondary">{text}</p>
      </div>
      <Button onClick={action}>{button}</Button>
    </section>
  );
}

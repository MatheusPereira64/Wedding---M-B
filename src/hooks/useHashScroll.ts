import { useEffect } from "react";

const SETTLE_TIME = 8000;
const CHECK_INTERVAL = 150;
const USER_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

/**
 * Links diretos, como /#duvidas: a página é montada depois que o navegador já
 * procurou a âncora, e a lista de presentes ainda cresce quando carrega. Realinha a
 * seção sempre que a altura da página muda, até ela assentar ou a pessoa interagir.
 */
export function useHashScroll() {
  useEffect(() => {
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (!target) return;

    let height = 0;
    const align = () => {
      const current = document.documentElement.scrollHeight;
      if (current === height) return;
      height = current;
      target.scrollIntoView({ behavior: "instant" });
    };
    const interval = window.setInterval(align, CHECK_INTERVAL);
    const stop = () => {
      window.clearInterval(interval);
      window.clearTimeout(timer);
      for (const name of USER_EVENTS) window.removeEventListener(name, stop);
    };
    const timer = window.setTimeout(stop, SETTLE_TIME);

    align();
    for (const name of USER_EVENTS) window.addEventListener(name, stop, { passive: true });
    return stop;
  }, []);
}

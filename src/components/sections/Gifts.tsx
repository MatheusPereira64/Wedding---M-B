import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  fetchGifts,
  isGiftsApiConfigured,
  safeUrl,
  sheetListUrl,
  type Gift,
} from "../../api/gifts";
import { weddingData } from "../../weddingData";
import { Button } from "../ui/Button";
import { FadeIn } from "../ui/FadeIn";
import { GiftSheet } from "./GiftSheet";
import styles from "./Gifts.module.css";

const TOKENS_KEY = "mb-gift-reservations";
const INITIAL_VISIBLE = 8;
const REFRESH_INTERVAL = 30_000;
const ALL = "Todos";

type Tokens = Record<string, string>;

function readTokens(): Tokens {
  try {
    return JSON.parse(localStorage.getItem(TOKENS_KEY) ?? "{}") as Tokens;
  } catch {
    return {};
  }
}

function writeTokens(tokens: Tokens) {
  try {
    localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
  } catch {
    // Sem armazenamento: a reserva vale, mas só até a página ser recarregada.
  }
}

/** Reservas do próprio convidado primeiro, depois o que ainda pode ser escolhido. */
function rank(gift: Gift, tokens: Tokens) {
  if (tokens[gift.id] && gift.status === "reserved") return 0;
  if (gift.status === "available") return 1;
  if (gift.status === "reserved") return 2;
  return 3;
}

function statusLabel(gift: Gift, mine: boolean) {
  if (gift.status === "reserved") return mine ? "Sua reserva" : "Reservado";
  if (gift.status === "purchased") return mine ? "Você presenteou" : "Já presenteado";
  return "";
}

function GiftImage({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  const url = safeUrl(src);

  return (
    <div className={styles.image}>
      {url && !failed ? (
        <img
          src={url}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={styles.imageMark} aria-hidden>
          M &amp; B
        </span>
      )}
    </div>
  );
}

/** Para quem está no computador continuar no celular, onde costuma comprar. */
function PhoneQrCode() {
  return (
    <aside className={styles.qrBand}>
      <div className={styles.qrWrap}>
        <QRCodeSVG
          value={`${weddingData.seo.url}#presentes`}
          size={112}
          bgColor="#ffffff"
          fgColor="#5C1520"
          level="M"
          marginSize={2}
          title="QR Code da lista de presentes"
        />
      </div>
      <div>
        <h3>Prefere abrir no celular?</h3>
        <p>Aponte a câmera para o QR Code e continue por lá.</p>
      </div>
    </aside>
  );
}

function Showcase() {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [tokens, setTokens] = useState<Tokens>(readTokens);
  const [category, setCategory] = useState(ALL);
  const [expanded, setExpanded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const lastLoad = useRef(0);

  const load = useCallback(async () => {
    lastLoad.current = Date.now();
    try {
      setGifts(await fetchGifts());
      setStatus("ready");
    } catch {
      // Uma falha ao atualizar em segundo plano não apaga a lista que já está na tela.
      setStatus((current) => (current === "ready" ? current : "error"));
    }
  }, []);

  useEffect(() => {
    void load();
    // Ao voltar da loja, a lista pode ter mudado.
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - lastLoad.current > REFRESH_INTERVAL) {
        void load();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load]);

  const updateTokens = useCallback((update: (current: Tokens) => Tokens) => {
    setTokens((current) => {
      const next = update(current);
      writeTokens(next);
      return next;
    });
  }, []);

  const onGiftChange = useCallback(
    (gift: Gift, token?: string | null) => {
      setGifts((current) => current.map((item) => (item.id === gift.id ? gift : item)));
      if (token === undefined) return;
      updateTokens((current) => {
        const next = { ...current };
        if (token) next[gift.id] = token;
        else delete next[gift.id];
        return next;
      });
    },
    [updateTokens],
  );

  const categories = useMemo(
    () => [ALL, ...new Set(gifts.map((gift) => gift.category).filter(Boolean))],
    [gifts],
  );

  const sorted = useMemo(
    () =>
      gifts
        .filter((gift) => category === ALL || gift.category === category)
        .map((gift, index) => ({ gift, index }))
        .sort((a, b) => rank(a.gift, tokens) - rank(b.gift, tokens) || a.index - b.index)
        .map(({ gift }) => gift),
    [gifts, category, tokens],
  );

  if (status === "loading") {
    return (
      <p className={styles.message} role="status">
        Carregando a lista de presentes...
      </p>
    );
  }

  if (status === "error") {
    return (
      <div className={styles.message} role="alert">
        <p>Não foi possível carregar a lista agora.</p>
        <Button variant="ghost" onClick={() => void load()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  const availableCount = gifts.filter((gift) => gift.status === "available").length;
  const collapsed = category === ALL && !expanded && sorted.length > INITIAL_VISIBLE;
  const visible = collapsed ? sorted.slice(0, INITIAL_VISIBLE) : sorted;
  const selected = gifts.find((gift) => gift.id === selectedId) ?? null;

  return (
    <>
      <p className={styles.count}>
        {availableCount} de {gifts.length} presentes ainda disponíveis
      </p>

      <div className={styles.chips} role="group" aria-label="Filtrar por categoria">
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            className={styles.chip}
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <ul className={styles.grid}>
        {visible.map((gift) => {
          const mine = Boolean(tokens[gift.id]) && gift.status !== "available";
          const storeUrl = safeUrl(gift.url);
          const label = statusLabel(gift, mine);

          return (
            <li
              key={gift.id}
              className={`${styles.card} ${gift.status !== "available" && !mine ? styles.taken : ""}`}
            >
              <GiftImage src={gift.image} />
              <div className={styles.cardBody}>
                {label ? (
                  <p className={`${styles.status} ${mine ? styles.statusMine : ""}`}>{label}</p>
                ) : null}
                <h3>{gift.title}</h3>
                {gift.description ? <p className={styles.description}>{gift.description}</p> : null}
                {gift.price ? <p className={styles.price}>{gift.price}</p> : null}
                <div className={styles.actions}>
                  {gift.status === "available" ? (
                    <>
                      <Button onClick={() => setSelectedId(gift.id)}>Presentear</Button>
                      {storeUrl ? (
                        <a
                          className={styles.storeLink}
                          href={storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Ver na loja
                        </a>
                      ) : null}
                    </>
                  ) : mine && gift.status === "reserved" ? (
                    <Button variant="ghost" onClick={() => setSelectedId(gift.id)}>
                      Continuar
                    </Button>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {collapsed ? (
        <div className={styles.more}>
          <Button variant="ghost" onClick={() => setExpanded(true)}>
            Ver todos os {sorted.length} presentes
          </Button>
        </div>
      ) : null}

      <PhoneQrCode />

      <GiftSheet
        gift={selected}
        token={selected ? tokens[selected.id] : undefined}
        onClose={() => setSelectedId(null)}
        onGiftChange={onGiftChange}
        onStale={() => void load()}
      />
    </>
  );
}

/** Enquanto o script não for publicado, o site oferece só o QR Code e o botão da planilha. */
function SheetList() {
  return (
    <article className={styles.sheetCard}>
      <h3>QR Code da lista</h3>
      <div className={styles.qrWrap}>
        <QRCodeSVG
          value={sheetListUrl}
          size={196}
          bgColor="#ffffff"
          fgColor="#5C1520"
          level="M"
          marginSize={2}
          title="QR Code da lista de presentes"
        />
      </div>
      <p>Aponte a câmera para abrir a lista. No celular, use o botão.</p>
      <Button href={sheetListUrl}>Abrir lista de presentes</Button>
    </article>
  );
}

export function Gifts() {
  return (
    <section id="presentes" className={`section ${styles.section}`}>
      <FadeIn>
        <header className={styles.header}>
          <p className="eyebrow">Presentes</p>
          <h2>{weddingData.gifts.title}</h2>
          <span className="ornament" />
          <p className={styles.intro}>{weddingData.gifts.intro}</p>
        </header>
      </FadeIn>
      {isGiftsApiConfigured ? <Showcase /> : <SheetList />}
    </section>
  );
}

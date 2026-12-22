import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  cancelGift,
  confirmGift,
  fetchDelivery,
  GiftApiError,
  reserveGift,
  safeUrl,
  type Gift,
} from "../../api/gifts";
import { weddingData } from "../../weddingData";
import { Button } from "../ui/Button";
import { celebrate } from "../ui/celebrate";
import { QRCodeCard } from "../ui/QRCodeCard";
import styles from "./Gifts.module.css";

type Props = {
  gift: Gift | null;
  token?: string;
  onClose: () => void;
  /** `token`: string grava o código da reserva, null apaga, undefined mantém. */
  onGiftChange: (gift: Gift, token?: string | null) => void;
  onStale: () => void;
};

type Step = "reserve" | "buy" | "thanks" | "taken";

function stepFor(gift: Gift, token?: string): Step {
  if (gift.status === "available") return "reserve";
  if (!token) return "taken";
  return gift.status === "reserved" ? "buy" : "thanks";
}

const TITLES: Record<Step, string> = {
  reserve: "Presentear",
  buy: "Reservado para você",
  thanks: "Muito obrigado!",
  taken: "Presente indisponível",
};

const RETRY_MESSAGE = "Não foi possível concluir agora. Tente novamente em instantes.";

export function GiftSheet({ gift, token, onClose, onGiftChange, onStale }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const nameId = useId();
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [delivery, setDelivery] = useState("");
  const [copied, setCopied] = useState(false);

  const open = gift !== null;
  const step = gift ? stepFor(gift, token) : null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    setError("");
    setNameError("");
    if (step && step !== "reserve") headingRef.current?.focus();
  }, [step, gift?.id]);

  const giftId = gift?.id;
  const needsDelivery = step === "buy" && Boolean(gift && safeUrl(gift.url));

  useEffect(() => {
    setCopied(false);
    if (!needsDelivery || !giftId || !token) return;
    let active = true;
    fetchDelivery(giftId, token)
      .then((address) => {
        if (active) setDelivery(address);
      })
      .catch(() => {
        // Sem o endereço, a pessoa ainda consegue comprar e confirmar.
      });
    return () => {
      active = false;
    };
  }, [needsDelivery, giftId, token]);

  const copyDelivery = async () => {
    try {
      await navigator.clipboard.writeText(delivery);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleError = (caught: unknown, current: Gift) => {
    if (!(caught instanceof GiftApiError)) {
      setError(RETRY_MESSAGE);
      return;
    }
    if (caught.code === "invalid_name") {
      setNameError("Informe seu nome.");
      nameRef.current?.focus();
    } else if (caught.code === "unavailable") {
      if (caught.gift) onGiftChange(caught.gift);
      onStale();
    } else if (caught.code === "forbidden" || caught.code === "already_purchased") {
      onGiftChange(caught.gift ?? current, null);
      setError("Esta reserva não está mais ativa.");
      onStale();
    } else if (caught.code === "not_found") {
      setError("Este presente saiu da lista.");
      onStale();
    } else {
      setError(RETRY_MESSAGE);
    }
  };

  const run = async (current: Gift, action: () => Promise<void>) => {
    setSending(true);
    setError("");
    try {
      await action();
    } catch (caught) {
      handleError(caught, current);
    } finally {
      setSending(false);
    }
  };

  const onReserve = (event: FormEvent, current: Gift) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setNameError("Informe seu nome.");
      nameRef.current?.focus();
      return;
    }
    setNameError("");
    void run(current, async () => {
      const result = await reserveGift(current.id, name.trim());
      onGiftChange(result.gift, result.token);
    });
  };

  const onConfirm = (current: Gift, currentToken: string) => {
    void run(current, async () => {
      onGiftChange(await confirmGift(current.id, currentToken));
      requestAnimationFrame(() => celebrate(headingRef.current));
    });
  };

  const onCancel = (current: Gift, currentToken: string) => {
    void run(current, async () => {
      onGiftChange(await cancelGift(current.id, currentToken), null);
      onClose();
    });
  };

  const storeUrl = gift ? safeUrl(gift.url) : "";

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // Clique no fundo escurecido (fora do conteúdo) fecha o painel.
        if (event.target === ref.current) onClose();
      }}
    >
      {gift && step ? (
        <div className={styles.sheetInner}>
          <header className={styles.sheetHead}>
            <h2 id={titleId} ref={headingRef} tabIndex={-1}>
              {TITLES[step]}
            </h2>
            <button type="button" className={styles.close} onClick={onClose} aria-label="Fechar">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>

          <div className={styles.sheetBody}>
            <div className={styles.summary}>
              <h3>{gift.title}</h3>
              {gift.description ? <p>{gift.description}</p> : null}
              {gift.price ? <p className={styles.price}>{gift.price}</p> : null}
            </div>

            {step === "reserve" ? (
              <form
                className={styles.form}
                onSubmit={(event) => onReserve(event, gift)}
                noValidate
              >
                <p className={styles.hint}>
                  Ao reservar, este item sai da lista para evitar presentes repetidos.
                </p>
                <div className={styles.field}>
                  <label htmlFor={nameId}>Seu nome</label>
                  <input
                    id={nameId}
                    ref={nameRef}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    maxLength={80}
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={nameError ? `${nameId}-error` : undefined}
                  />
                  {nameError ? (
                    <span id={`${nameId}-error`} className={styles.fieldError}>
                      {nameError}
                    </span>
                  ) : null}
                  <span className={styles.hint}>Seu nome fica registrado na planilha da lista.</span>
                </div>
                {error ? (
                  <p className={styles.fieldError} role="alert">
                    {error}
                  </p>
                ) : null}
                <Button type="submit" disabled={sending}>
                  {sending ? "Reservando..." : "Reservar presente"}
                </Button>
              </form>
            ) : null}

            {step === "buy" && token ? (
              <div className={styles.buy}>
                {storeUrl ? (
                  <>
                    <p>Agora é só comprar na loja. Depois, volte aqui e confirme.</p>
                    {delivery ? (
                      <div className={styles.delivery}>
                        <p className={styles.deliveryLabel}>Entregar em</p>
                        <p>{delivery}</p>
                        <button
                          type="button"
                          className={styles.copy}
                          onClick={() => void copyDelivery()}
                        >
                          {copied ? "Endereço copiado" : "Copiar endereço"}
                        </button>
                      </div>
                    ) : null}
                    <Button href={storeUrl}>Ir para a loja</Button>
                  </>
                ) : (
                  <>
                    <p>Este presente é enviado por PIX. Depois, volte aqui e confirme.</p>
                    <QRCodeCard
                      value={weddingData.pix.key}
                      name={weddingData.pix.name}
                      qrImage={weddingData.pix.qrImage}
                      copyPaste={weddingData.pix.copyPaste}
                    />
                  </>
                )}
                <Button variant="ghost" disabled={sending} onClick={() => onConfirm(gift, token)}>
                  {sending ? "Salvando..." : storeUrl ? "Já comprei" : "Já enviei o PIX"}
                </Button>
                {error ? (
                  <p className={styles.fieldError} role="alert">
                    {error}
                  </p>
                ) : null}
                <button
                  type="button"
                  className={styles.cancel}
                  disabled={sending}
                  onClick={() => onCancel(gift, token)}
                >
                  Desistir da reserva
                </button>
              </div>
            ) : null}

            {step === "thanks" ? (
              <div className={styles.buy}>
                <p>Seu presente já está marcado na lista. Agradecemos de coração.</p>
                <Button onClick={onClose}>Fechar</Button>
              </div>
            ) : null}

            {step === "taken" ? (
              <div className={styles.buy}>
                {error ? (
                  <p className={styles.fieldError} role="alert">
                    {error}
                  </p>
                ) : (
                  <p role="alert">Outra pessoa acabou de escolher este presente.</p>
                )}
                <Button onClick={onClose}>Ver outros presentes</Button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

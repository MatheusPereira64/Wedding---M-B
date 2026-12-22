import { googleCalendarUrl, mapsEmbed, mapsUrl, wazeUrl, weddingData } from "../../weddingData";
import { Button } from "../ui/Button";
import { FadeIn } from "../ui/FadeIn";
import styles from "./Venue.module.css";

export function Venue() {
  const { venue, dateLong, timeLabel } = weddingData;

  return (
    <section id="local" className="section">
      <FadeIn>
        <header className={styles.header}>
          <h2>Local do casamento</h2>
          <span className="ornament" />
        </header>
      </FadeIn>
      <FadeIn>
        <div className={styles.layout}>
          <div className={styles.info}>
            <h3>{venue.name}</h3>
            <p className={styles.meta}>
              {dateLong} · {timeLabel}
            </p>
            <p className={styles.address}>{venue.fullAddress}</p>
            <div className={styles.actions}>
              <Button href={mapsUrl(venue.mapsQuery)}>Como chegar</Button>
              <Button href={wazeUrl(venue.mapsQuery)} variant="ghost">
                Abrir no Waze
              </Button>
            </div>
            <p className={styles.calendar}>
              <span>Salvar na agenda:</span>
              <a href={googleCalendarUrl()} target="_blank" rel="noopener noreferrer">
                Google
              </a>
              <a href={`${import.meta.env.BASE_URL}casamento.ics`}>iPhone ou Outlook</a>
            </p>
            <ul className={styles.notes}>
              <li>
                <strong>Estacionamento</strong>
                <span>{venue.parking}</span>
              </li>
              <li>
                <strong>Acessibilidade</strong>
                <span>{venue.accessibility}</span>
              </li>
            </ul>
          </div>
          <div className={styles.map}>
            <iframe
              title={`Mapa de ${venue.name}`}
              src={mapsEmbed(venue.mapsQuery)}
              loading="lazy"
              tabIndex={-1}
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </FadeIn>
    </section>
  );
}

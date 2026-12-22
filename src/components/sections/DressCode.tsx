import { weddingData } from "../../weddingData";
import { FadeIn } from "../ui/FadeIn";
import styles from "./DressCode.module.css";

/** Faz parte da Programação: quem consulta o horário também quer saber o que vestir. */
export function DressCode() {
  const { title, intro, tips, palettes } = weddingData.dressCode;

  return (
    <FadeIn>
      <div id="traje" className={styles.card}>
        <div>
          <p className="eyebrow">Traje</p>
          <h3>{title}</h3>
          <p className={styles.intro}>{intro}</p>
        </div>
        <ul className={styles.tips}>
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <div className={styles.palettes}>
          {palettes.map((palette) => (
            <section key={palette.title} className={styles.palette}>
              <h4>{palette.title}</h4>
              <p>{palette.text}</p>
              <ul className={styles.swatches} aria-label={`Cores: ${palette.title}`}>
                {palette.colors.map((color) => (
                  <li key={color.name}>
                    <span className={styles.swatch} style={{ background: color.hex }} aria-hidden />
                    {color.name}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </FadeIn>
  );
}

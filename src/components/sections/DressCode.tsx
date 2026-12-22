import { weddingData } from "../../weddingData";
import { FadeIn } from "../ui/FadeIn";
import styles from "./DressCode.module.css";

/** Faz parte da Programação: quem consulta o horário também quer saber o que vestir. */
export function DressCode() {
  const { title, intro, tips } = weddingData.dressCode;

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
      </div>
    </FadeIn>
  );
}

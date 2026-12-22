import { weddingData } from "../../weddingData";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <nav className={styles.links} aria-label="Rodapé">
        {weddingData.nav.map((item) => (
          <a key={item.id} href={`#${item.id}`}>
            {item.label}
          </a>
        ))}
      </nav>
      <a className={styles.top} href="#inicio">
        Voltar ao início
      </a>
      <p className={styles.love}>Feito com amor.</p>
      <a className={styles.admin} href={`${import.meta.env.BASE_URL}admin.html`}>
        Área dos noivos
      </a>
    </footer>
  );
}

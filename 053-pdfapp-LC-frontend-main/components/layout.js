import styles from '../styles/layout.module.css';

export default function Layout({ children }) {
  return (
    <main className={styles.layout}>
      <section className={styles.hero}>
        <span className={styles.kicker}>PDF + IA</span>
        <h1 className={styles.title}>Gestor de PDFs</h1>
        <p className={styles.subtitle}>
          Sube documentos, marca su estado y haz preguntas sobre su contenido en una interfaz limpia y serena.
        </p>
        <div className={styles.meta}>
          <span className={styles.metaItem}>R2 privado</span>
          <span className={styles.metaItem}>Búsqueda semántica</span>
          <span className={styles.metaItem}>Edición rápida</span>
        </div>
      </section>
      <section className={styles.panel}>{children}</section>
    </main>
  );
}

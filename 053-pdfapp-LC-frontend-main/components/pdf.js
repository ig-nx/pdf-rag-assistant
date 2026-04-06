import { useState } from 'react';
import Image from 'next/image';
import styles from '../styles/pdf.module.css';

export default function PDFComponent(props) {
  const { pdf, onChange, onDelete } = props;

  const [showQA, setShowQA] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAskQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      alert('Escribe una pregunta para continuar.');
      return;
    }

    setIsLoading(true);
    setAnswer('');

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/pdfs/${pdf.id}/ask`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ question: question }),
        }
      );

      if (!response.ok) {
        throw new Error('No se pudo obtener una respuesta');
      }

      const data = await response.json();
      setAnswer(data.answer);

    } catch (error) {
      console.error('Error asking question:', error);
      setAnswer('No se pudo obtener una respuesta. Intenta nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.pdfContainer}>
      <div className={styles.pdfRow}>
        <label className={styles.checkboxCell}>
          <input
            className={styles.pdfCheckbox}
            name="selected"
            type="checkbox"
            checked={pdf.selected}
            onChange={(e) => onChange(e, pdf.id)}
          />
        </label>
        <input
          className={styles.pdfInput}
          autoComplete="off"
          name="name"
          type="text"
          value={pdf.name}
          onChange={(e) => onChange(e, pdf.id)}
        />
        <div className={styles.actions}>
          <a
            href={pdf.file}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.viewPdfLink}
            title="Abrir PDF"
            aria-label="Abrir PDF"
          >
            <Image src="/document-view.svg" width="22" height="22" alt="" aria-hidden="true" />
          </a>
          <button
            type="button"
            className={`${styles.askBtn} ${showQA ? styles.askBtnActive : ''}`}
            onClick={() => setShowQA((current) => !current)}
            aria-expanded={showQA}
          >
            {showQA ? 'Cerrar' : 'Preguntar'}
          </button>
          <button
            type="button"
            className={styles.deleteBtn}
            onClick={() => onDelete(pdf.id)}
            title="Eliminar PDF"
            aria-label="Eliminar PDF"
          >
            <Image src="/delete-outline.svg" width="24" height="24" alt="" aria-hidden="true" />
          </button>
        </div>
      </div>

      {showQA && (
        <div className={styles.qaSection}>
          <form onSubmit={handleAskQuestion} className={styles.qaForm}>
            <input
              type="text"
              className={styles.qaInput}
              placeholder="Escribe una pregunta sobre este documento..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="submit"
              className={styles.qaSubmitBtn}
              disabled={isLoading}
            >
              {isLoading ? 'Consultando...' : 'Enviar'}
            </button>
          </form>

          {isLoading && (
            <div className={styles.loading}>Buscando la respuesta en el documento...</div>
          )}

          {answer && !isLoading && (
            <div className={styles.answerSection}>
              <strong>Respuesta</strong>
              <p className={styles.answerText}>{answer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

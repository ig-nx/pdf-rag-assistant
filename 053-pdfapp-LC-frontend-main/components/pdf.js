import { useState } from 'react';
import Image from 'next/image';
import styles from '../styles/pdf.module.css';

export default function PDFComponent(props) {
  const { pdf, onChange, onDelete } = props;

  // State for Q&A functionality
  const [showQA, setShowQA] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Function to ask a question about the PDF
  const handleAskQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim()) {
      alert('Please enter a question');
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
        throw new Error('Failed to get answer');
      }

      const data = await response.json();
      setAnswer(data.answer);

    } catch (error) {
      console.error('Error asking question:', error);
      setAnswer('Error: Could not get an answer. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.pdfContainer}>
      <div className={styles.pdfRow}>
        <input
          className={styles.pdfCheckbox}
          name="selected"
          type="checkbox"
          checked={pdf.selected}
          onChange={(e) => onChange(e, pdf.id)}
        />
        <input
          className={styles.pdfInput}
          autoComplete="off"
          name="name"
          type="text"
          value={pdf.name}
          onChange={(e) => onChange(e, pdf.id)}
        />
        <a
          href={pdf.file}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.viewPdfLink}
        >
          <Image src="/document-view.svg" width="22" height="22" alt="View PDF" />
        </a>
        <button
          className={styles.askBtn}
          onClick={() => setShowQA(!showQA)}
        >
          {showQA ? 'Close' : 'Ask'}
        </button>
        <button
          className={styles.deleteBtn}
          onClick={() => onDelete(pdf.id)}
        >
          <Image src="/delete-outline.svg" width="24" height="24" alt="Delete" />
        </button>
      </div>

      {/* Q&A Section - only visible when showQA is true */}
      {showQA && (
        <div className={styles.qaSection}>
          <form onSubmit={handleAskQuestion} className={styles.qaForm}>
            <input
              type="text"
              className={styles.qaInput}
              placeholder="Ask a question about this PDF..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="submit"
              className={styles.qaSubmitBtn}
              disabled={isLoading}
            >
              {isLoading ? 'Asking...' : 'Ask'}
            </button>
          </form>

          {isLoading && (
            <div className={styles.loading}>Getting answer from AI...</div>
          )}

          {answer && !isLoading && (
            <div className={styles.answerSection}>
              <strong>Answer:</strong>
              <p className={styles.answerText}>{answer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

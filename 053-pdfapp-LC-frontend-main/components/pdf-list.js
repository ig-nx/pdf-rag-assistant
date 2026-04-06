import styles from '../styles/pdf-list.module.css';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { debounce } from 'lodash';
import PDFComponent from './pdf';

export default function PdfList() {
  const [pdfs, setPdfs] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filter, setFilter] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const didFetchRef = useRef(false);

  const fetchPdfs = useCallback(async (selected) => {
    setIsLoading(true);
    setError('');

    let path = '/pdfs';
    if (selected !== undefined) {
      path = `/pdfs?selected=${selected}`;
    }

    try {
      const res = await fetch(process.env.NEXT_PUBLIC_API_URL + path);

      if (!res.ok) {
        throw new Error('No se pudieron cargar los documentos.');
      }

      const json = await res.json();
      setPdfs(json);
    } catch (fetchError) {
      console.error('Error fetching PDFs:', fetchError);
      setError('No se pudieron cargar los documentos. Intenta recargar la página.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!didFetchRef.current) {
      didFetchRef.current = true;
      fetchPdfs();
    }
  }, [fetchPdfs]);

  const updatePdf = useCallback(async (pdf) => {
    const data = {
      name: pdf.name,
      selected: pdf.selected,
      file: pdf.file,
    };

    await fetch(process.env.NEXT_PUBLIC_API_URL + `/pdfs/${pdf.id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      headers: { 'Content-Type': 'application/json' }
    });
  }, []);

  const debouncedUpdatePdf = useMemo(
    () =>
      debounce((pdf) => {
        updatePdf(pdf);
      }, 500),
    [updatePdf]
  );

  useEffect(() => {
    return () => debouncedUpdatePdf.cancel();
  }, [debouncedUpdatePdf]);

  function handlePdfChange(e, id) {
    const target = e.target;
    const value = target.type === 'checkbox' ? target.checked : target.value;
    const name = target.name;

    setPdfs((currentPdfs) => {
      const idx = currentPdfs.findIndex((pdf) => pdf.id === id);
      if (idx === -1) {
        return currentPdfs;
      }

      const copy = [...currentPdfs];
      const changedPdf = { ...currentPdfs[idx], [name]: value };
      copy[idx] = changedPdf;
      debouncedUpdatePdf(changedPdf);

      return copy;
    });
  }

  async function handleDeletePdf(id) {
    const res = await fetch(process.env.NEXT_PUBLIC_API_URL + `/pdfs/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });

    if (res.ok) {
      setPdfs((currentPdfs) => currentPdfs.filter((pdf) => pdf.id !== id));
    }
  }

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files?.[0] ?? null);
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!selectedFile) {
      alert('Selecciona un archivo PDF para subirlo.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);

    setIsUploading(true);

    try {
      const response = await fetch(process.env.NEXT_PUBLIC_API_URL + '/pdfs/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('No se pudo subir el archivo.');
      }

      const newPdf = await response.json();
      setPdfs((currentPdfs) => [...currentPdfs, newPdf]);
      setSelectedFile(null);
      event.target.reset();
    } catch (uploadError) {
      console.error('Error uploading file:', uploadError);
      alert('No se pudo subir el archivo. Intenta nuevamente.');
    } finally {
      setIsUploading(false);
    }
  };

  function handleFilterChange(value) {
    setFilter(value);
    fetchPdfs(value);
  }

  return (
    <div className={styles.container}>
      <section className={styles.uploadCard}>
        <div className={styles.uploadCopy}>
          <p className={styles.sectionLabel}>Carga</p>
          <h2 className={styles.sectionTitle}>Sube un documento PDF</h2>
          <p className={styles.sectionDescription}>
            Los archivos se guardan en tu bucket y luego puedes consultarlos con preguntas en lenguaje natural.
          </p>
        </div>
        <form onSubmit={handleUpload} className={styles.uploadForm}>
          <input
            className={styles.mainInput}
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
          />
          <button className={styles.loadBtn} type="submit" disabled={isUploading}>
            {isUploading ? 'Subiendo...' : 'Subir PDF'}
          </button>
        </form>
      </section>

      <section className={styles.libraryCard}>
        <div className={styles.toolbar}>
          <div>
            <p className={styles.sectionLabel}>Biblioteca</p>
            <h2 className={styles.listTitle}>Documentos cargados</h2>
          </div>
          <div className={styles.counter}>{pdfs.length} documentos</div>
        </div>

        <div className={styles.filters}>
          <button
            type="button"
            className={`${styles.filterBtn} ${filter === undefined ? styles.filterActive : ''}`}
            onClick={() => handleFilterChange()}
          >
            Todos
          </button>
          <button
            type="button"
            className={`${styles.filterBtn} ${filter === true ? styles.filterActive : ''}`}
            onClick={() => handleFilterChange(true)}
          >
            Seleccionados
          </button>
          <button
            type="button"
            className={`${styles.filterBtn} ${filter === false ? styles.filterActive : ''}`}
            onClick={() => handleFilterChange(false)}
          >
            No seleccionados
          </button>
        </div>

        {isLoading && <div className={styles.statusCard}>Cargando documentos...</div>}
        {!isLoading && error && <div className={styles.statusCardError}>{error}</div>}
        {!isLoading && !error && !pdfs.length && (
          <div className={styles.emptyState}>
            Todavía no hay documentos cargados. Sube el primero para empezar.
          </div>
        )}

        <div className={styles.list}>
          {pdfs.map((pdf) => (
            <PDFComponent
              key={pdf.id}
              pdf={pdf}
              onDelete={handleDeletePdf}
              onChange={handlePdfChange}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

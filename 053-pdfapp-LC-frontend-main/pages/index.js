import Head from 'next/head';
import Layout from '../components/layout';
import PDFList from '../components/pdf-list';

export default function Home() {
  return (
    <>
      <Head>
        <title>Gestor de PDFs con IA</title>
        <meta
          name="description"
          content="Sube, organiza y consulta documentos PDF desde una interfaz minimalista."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <Layout>
        <PDFList />
      </Layout>
    </>
  );
}

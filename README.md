# Gestor Inteligente de PDFs con IA - RAG y Almacenamiento en la Nube S3

Solucion full stack para cargar, organizar y consultar documentos PDF con una API REST, almacenamiento en la nube y RAG (Retrieval-Augmented Generation).

Este proyecto convierte documentos estaticos en conocimiento consultable. Permite subir archivos PDF, guardarlos de forma segura, registrar su metadata y hacer preguntas sobre su contenido con ayuda de IA.

## Propuesta de valor

- Centraliza documentos dispersos en un solo flujo.
- Reduce el tiempo de busqueda manual dentro de PDFs.
- Convierte archivos en una capa de conocimiento consultable.
- Sirve como base para un asistente documental profesional.

## Que resuelve

- Consulta manual lenta de documentos largos.
- Versiones de PDF sin control centralizado.
- Dificultad para encontrar informacion especifica.
- Procesos repetitivos de soporte, analisis y revision de documentos.

## Tecnologia

### Frontend

- Next.js y React
- CSS Modules
- UI minimalista y responsive

### Backend

- FastAPI
- SQLAlchemy
- Pydantic
- Alembic

### Inteligencia artificial

- LangChain
- OpenAI para embeddings y generacion de respuestas
- RAG para recuperar fragmentos relevantes antes de responder

### Infraestructura

- PostgreSQL para metadata
- Cloudflare R2 para almacenar PDFs
- Neon como base de datos en la nube

## Como funciona

1. El usuario sube un PDF desde el frontend.
2. El backend lo guarda en Cloudflare R2.
3. La metadata del archivo queda registrada en PostgreSQL.
4. Al hacer una pregunta, el sistema descarga el PDF.
5. El documento se divide en fragmentos y se generan embeddings.
6. La capa RAG recupera los fragmentos mas relevantes.
7. El modelo de lenguaje genera una respuesta sobre el contenido.

## Funcionalidades actuales

- Subida de archivos PDF.
- Lista de documentos cargados.
- Edicion del nombre del documento.
- Marcado de documentos seleccionados.
- Eliminacion de PDFs.
- Filtro por seleccionados y no seleccionados.
- Apertura del PDF desde una URL publica.
- Preguntas sobre un documento especifico con IA.

## Casos de uso profesionales

### Legal y compliance

- Consulta de contratos, politicas internas, clausulas y regulaciones.
- Revision rapida de documentos normativos o auditorias.

### Recursos humanos

- Busqueda de respuestas en manuales, reglamentos, onboarding y beneficios.
- Soporte interno para equipos grandes.

### Operaciones y calidad

- Consulta de procedimientos, instructivos, politicas y estandares.
- Acceso rapido a informacion operativa sin revisar documentos completos.

### Salud

- Revision de protocolos, guias, consentimientos y material clinico.
- Apoyo en navegacion documental para equipos administrativos y tecnicos.

### Soporte interno y knowledge base

- Asistente sobre documentacion tecnica, FAQs y manuales.
- Reduccion de tickets repetitivos.

### Educacion e investigacion

- Consulta sobre papers, guias de estudio y bibliografia.
- Exploracion semantica de material academico extenso.

### Ventas tecnicas y preventa

- Revision de propuestas, fichas tecnicas y RFPs.
- Respuestas mas rapidas durante ciclos comerciales.

## Despliegue sugerido

### Frontend

- Vercel o Netlify para una entrega rapida y simple.

### Backend

- Render, Railway o Fly.io para exponer la API FastAPI.

### Base de datos

- Neon como PostgreSQL administrado.

### Archivos

- Cloudflare R2 como storage de bajo costo para los PDFs.

### Variables de entorno principales

Backend:

```env
DATABASE_URL=...
OPENAI_API_KEY=...
R2_ACCESS_KEY=...
R2_SECRET_KEY=...
R2_ENDPOINT=...
R2_BUCKET=...
R2_PUBLIC_BASE=https://tu-dominio-publico.com
```

Frontend:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

## Ejecucion local

### Backend

```bash
cd 052-pdfapp-LC-backend-main
poetry install
uvicorn main:app --reload
```

### Frontend

```bash
cd 053-pdfapp-LC-frontend-main
npm install
npm run dev
```

## Por que publicarlo en GitHub

- Funciona como portafolio tecnico y demostracion comercial.
- Permite mostrar la arquitectura completa de punta a punta.
- Hace el proyecto reproducible y facil de evaluar.
- Facilita colaboracion, versionado y mejoras futuras.
- Deja documentada la evolucion desde un MVP hacia una solucion profesional.

## Que se puede mejorar para una version profesional

- Persistir embeddings en una base vectorial real como pgvector, Chroma, Pinecone o Weaviate.
- Procesar PDFs pesados en background con colas de trabajo.
- Agregar OCR para documentos escaneados.
- Incluir citas por pagina y trazabilidad de respuestas.
- Implementar autenticacion, roles y control de acceso por usuario o equipo.
- Soportar multi-tenant para varias organizaciones.
- Anadir versionado de documentos, tags y metadatos avanzados.
- Mejorar la experiencia con drag and drop, progreso de subida y respuestas en streaming.
- Incorporar busqueda semantica global entre multiples documentos.
- Agregar observabilidad: logs estructurados, metricas y trazas.
- Automatizar pruebas, linting y despliegues con CI/CD.
- Introducir limites de uso, auditoria y cumplimiento.
- Refinar chunking, re-ranking y estrategia de recuperacion.

## Estructura del proyecto

- `052-pdfapp-LC-backend-main/` backend FastAPI, base de datos, storage e IA.
- `053-pdfapp-LC-frontend-main/` frontend Next.js con la interfaz principal.
- `docs/` documentos de prueba, capturas y material visual.

## Material visual

La carpeta `docs/` contiene el PDF de prueba y las capturas del proyecto en ejecucion.

### Capturas

![Inicio](docs/Inicio.jpg)

![Local](docs/Local.jpg)

![API](docs/API%20.jpg)

![Pregunta al documento](docs/Pregunta%20al%20documento.jpg)

![PDF - Informacion de la pregunta](docs/PDF%20-%20Informacion%20de%20la%20pregunta.jpg)

## Estado del proyecto

Actualmente es un MVP funcional. La base tecnica ya existe para evolucionar esta demo hacia un producto documental profesional.

## Creditos y agradecimientos

Este proyecto fue desarrollado a partir de la base del repositorio [1025-langchain-plus-full-stack-pdf-loading-app](https://github.com/AI-LLM-Bootcamp/1025-langchain-plus-full-stack-pdf-loading-app) del curso AI-LLM-Bootcamp, impartido por Julio Colomer.

Mi agradecimiento a Julio Colomer por la ensenanza, la guia tecnica y el enfoque practico que sirvieron como punto de partida para construir esta solucion.

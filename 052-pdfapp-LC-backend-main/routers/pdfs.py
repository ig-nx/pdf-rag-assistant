# ===== Tipado de Python =====

from typing import List
# Permite usar tipos como List[str], List[int], etc.
# Sirve para indicar que una variable o parámetro será una lista.


# ===== Base de datos / ORM =====

from sqlalchemy.orm import Session
# Importa la clase Session de SQLAlchemy.
# Se usa para interactuar con la base de datos:
# consultar, insertar, actualizar o borrar datos.


# ===== FastAPI =====

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
# APIRouter: crea un grupo de rutas, por ejemplo todas las rutas de /pdfs
# Depends: permite inyectar dependencias, como la sesión de DB
# HTTPException: sirve para devolver errores HTTP controlados
# status: contiene códigos HTTP como 200, 404, 500, etc.
# UploadFile: representa un archivo subido por el cliente
# File: indica a FastAPI que el parámetro recibido será un archivo


# ===== Módulos propios del proyecto =====

import schemas
# Importa el archivo schemas.py completo.
# Normalmente contiene modelos Pydantic para requests y responses.

import crud
# Importa el archivo crud.py completo.
# Normalmente contiene funciones para operaciones de base de datos.

from database import SessionLocal
# Importa la fábrica de sesiones de base de datos.
# SessionLocal() crea una sesión nueva para usar en cada request.

from schemas import QuestionRequest
# Importa solo el esquema QuestionRequest desde schemas.py.
# Se usa cuando quieres recibir una pregunta en el body del request.


# ===== Utilidades de Python =====

from uuid import uuid4
# Genera identificadores únicos.
# Muy útil para renombrar PDFs subidos y evitar choques de nombres.

import tempfile
# Permite crear archivos o carpetas temporales.
# Suele usarse para guardar temporalmente un PDF antes de procesarlo.

import os
# Da acceso a utilidades del sistema operativo:
# rutas, variables de entorno, existencia de archivos, etc.

import requests
# Se usa para hacer peticiones HTTP.
# Solo es necesario si vas a descargar archivos o llamar APIs externas.
# Si no lo usas, conviene eliminarlo.


# ===== LangChain: carga y procesamiento de documentos =====

from langchain_community.document_loaders import PyPDFLoader
# Cargador de PDFs.
# Lee un archivo PDF y lo convierte en documentos que LangChain puede procesar.

from langchain_text_splitters import RecursiveCharacterTextSplitter
# Divide un texto grande en fragmentos más pequeños.
# Esto es importante en RAG para trabajar por "chunks" en lugar de mandar todo el PDF de una vez.


# ===== LangChain: embeddings y vector store =====

from langchain_openai import OpenAIEmbeddings
# Convierte texto en vectores numéricos (embeddings).
# Sirve para hacer búsqueda semántica sobre los fragmentos del PDF.

# Importamos dos tipos de vector store: uno en memoria (InMemoryVectorStore) y otro local (FAISS).
from langchain_community.vectorstores import FAISS, InMemoryVectorStore
# Base vectorial en memoria o local.
# Guarda embeddings y permite buscar los fragmentos más parecidos a una pregunta.


# ===== LangChain: agentes y herramientas =====

from langchain.tools import tool
# Decorador para convertir una función en una herramienta que un agente puede usar.

from langchain.agents import create_agent
# Crea un agente en LangChain.
# Un agente decide qué herramienta usar según la instrucción del usuario.

from langchain.messages import HumanMessage
# Representa un mensaje enviado por un usuario al modelo.
# Se usa en conversaciones estructuradas con modelos de chat.

# Nota:
# Estas tres líneas son útiles si estás construyendo un AGENTE.
# Si tu archivo solo hace RAG sobre PDFs, probablemente no las necesitas.


# ===== LangChain clásico =====

from langchain_classic.chains import LLMChain
# Cadena clásica de LangChain.
# Toma un prompt + un modelo y ejecuta una llamada al LLM.
# Se suele usar para resumir, clasificar o reformular texto.

from langchain_classic.chains import RetrievalQA
# Cadena clásica de preguntas y respuestas con recuperación.
# Primero busca fragmentos relevantes en la base vectorial,
# luego usa el modelo para responder en base a esos fragmentos.


# ===== LangChain: prompts y modelo =====

from langchain_core.prompts import PromptTemplate
# Permite definir prompts con variables.
# Ejemplo:
# "Resume el siguiente texto: {texto}"

from langchain_openai import ChatOpenAI
# Cliente para usar modelos de chat de OpenAI desde LangChain.
# Es la forma moderna de conectarte a modelos tipo chat.


# ===== Instancia del modelo =====

llm = ChatOpenAI(model="gpt-5-nano")
# Crea una instancia del modelo que vas a usar.
# Luego puedes pasar 'llm' a cadenas como LLMChain o RetrievalQA.







router = APIRouter(prefix="/pdfs")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ============= EXISTING ENDPOINTS =============

@router.post("", response_model=schemas.PDFResponse, status_code=status.HTTP_201_CREATED)
def create_pdf(pdf: schemas.PDFRequest, db: Session = Depends(get_db)):
    return crud.create_pdf(db, pdf)

@router.post("/upload", response_model=schemas.PDFResponse, status_code=status.HTTP_201_CREATED)
def upload_pdf(file: UploadFile = File(...), db: Session = Depends(get_db)):
    file_name = f"{uuid4()}-{file.filename}"
    return crud.upload_pdf(db, file, file_name)

@router.get("", response_model=List[schemas.PDFResponse])
def get_pdfs(selected: bool = None, db: Session = Depends(get_db)):
    return crud.read_pdfs(db, selected)

@router.get("/{id}", response_model=schemas.PDFResponse)
def get_pdf_by_id(id: int, db: Session = Depends(get_db)):
    pdf = crud.read_pdf(db, id)
    if pdf is None:
        raise HTTPException(status_code=404, detail="PDF not found")
    return pdf

@router.put("/{id}", response_model=schemas.PDFResponse)
def update_pdf(id: int, pdf: schemas.PDFRequest, db: Session = Depends(get_db)):
    updated_pdf = crud.update_pdf(db, id, pdf)
    if updated_pdf is None:
        raise HTTPException(status_code=404, detail="PDF not found")
    return updated_pdf

@router.delete("/{id}", status_code=status.HTTP_200_OK)
def delete_pdf(id: int, db: Session = Depends(get_db)):
    if not crud.delete_pdf(db, id):
        raise HTTPException(status_code=404, detail="PDF not found")
    return {"message": "PDF successfully deleted"}

# ============= RAG FUNCTIONALITY =============

def download_pdf_from_url(url: str) -> str:
    """Download a PDF from a URL and save it to a temporary file."""
    response = requests.get(url)
    response.raise_for_status()

    # Crear un archivo temporal para guardar el PDF descargado

    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
    temp_file.write(response.content)
    temp_file.close()

    return temp_file.name


def create_pdf_rag_agent(pdf_path: str):
    """
    Crear un agente RAG para responder preguntas sobre un PDF específico.
    Pasos:
    1.- Cargar el PDF usando PyPDFLoader.
    2.- Dividir el PDF en fragmentos usando RecursiveCharacterTextSplitter.
    3.- Crear embeddings de los fragmentos con OpenAIEmbeddings.
    4.- Guardar los embeddings en una base vectorial (FAISS).
    5.- Definir una herramienta de búsqueda que use la base vectorial.
    6.- Crear un agente que use esa herramienta para responder preguntas."""

    # Cargar el PDF y convertirlo en documentos
    loader = PyPDFLoader(pdf_path)
    documents = loader.load()

    # Dividir los documentos en fragmentos más pequeños
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        add_start_index=True
    )
    all_splits = text_splitter.split_documents(documents)

    # Create embeddings and vector store
    embeddings = OpenAIEmbeddings(model="text-embedding-3-large")
    vector_store = InMemoryVectorStore(embeddings)
    vector_store.add_documents(documents=all_splits)

    # Crear una herramienta de búsqueda que el agente pueda usar
    @tool
    def search_pdf(query: str) -> str:
        """Buscar en el PDF usando la base vectorial y devolver los fragmentos más relevantes."""
        results = vector_store.similarity_search(query, k=3)
        return "\n\n".join([doc.page_content for doc in results])

    # Create and return the agent using LangChain 1.0 API
    agent = create_agent(
        model="gpt-4o-mini",
        tools=[search_pdf],
        system_prompt="""Eres un asistente experto en responder preguntas sobre documentos PDF.
        Usa la herramienta search_pdf para buscar información relevante en el PDF cuando recibas una pregunta.
        Siempre responde de manera clara y concisa, basándote en la información que encuentres
        en el PDF. Si no encuentras la respuesta en el PDF, di que no puedes responder la pregunta."""
    )
    return agent



# Esta ruta es un ejemplo de cómo usar el agente RAG para responder preguntas sobre un PDF específico. (ignacio)
@router.post("/{id}/ask")
async def ask_pdf(id: int, request: schemas.QuestionRequest, db: Session = Depends(get_db)):
    """Endpoint para hacer preguntas sobre un PDF específico usando RAG."""

    # 1. Obtener el PDF de la base de datos
    pdf = crud.read_pdf(db, id)
    if pdf is None:
        raise HTTPException(status_code=404, detail="PDF not found")

    temp_path = None
    try:
        # Download PDF from S3
        temp_path = download_pdf_from_url(pdf.file)

        # Create RAG agent
        agent = create_pdf_rag_agent(temp_path)

        # Ask the question
        response = agent.invoke(
            {"messages": [HumanMessage(content=request.question)]}
        )

        # Extract the answer
        answer = response["messages"][-1].content

        return {
            "pdf_id": id,
            "pdf_name": pdf.name,
            "question": request.question,
            "answer": answer
        }

    finally:
        # Clean up temporary file
        if temp_path and os.path.exists(temp_path):
            os.unlink(temp_path)


# LANGCHAIN - Esto es solo un ejemplo de cómo podrías usar LangChain para resumir texto. No está integrado con los PDFs ni con el RAG agent, pero puedes adaptarlo según tus necesidades.
langchain_llm = llm

summarize_template_string = """
        Provide a summary for the following text:
        {text}
"""

summarize_prompt = PromptTemplate(
    template=summarize_template_string,
    input_variables=['text'],
)

summarize_chain = LLMChain(
    llm=langchain_llm,
    prompt=summarize_prompt,
)

@router.post('/summarize-text')
async def summarize_text(text: str):
    summary = summarize_chain.run(text=text)
    return {'summary': summary}





# La siguiente ruta incluye la tecnica RAG para responder preguntas sobre el archivo PDF. (ignacio) 

@router.post("/qa-pdf/{id}")
def qa_pdf_by_id(id: int, question_request: QuestionRequest,db: Session = Depends(get_db)):
    pdf = crud.read_pdf(db, id)
    if pdf is None:
        raise HTTPException(status_code=404, detail="PDF not found")
    print(pdf.file)
    loader = PyPDFLoader(pdf.file)
    document = loader.load()
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=3000,chunk_overlap=400)
    document_chunks = text_splitter.split_documents(document)
    embeddings = OpenAIEmbeddings()
    stored_embeddings = FAISS.from_documents(document_chunks, embeddings)
    QA_chain = RetrievalQA.from_chain_type(llm=llm,chain_type="stuff",retriever=stored_embeddings.as_retriever())
    question = question_request.question
    answer = QA_chain.run(question)
    return answer

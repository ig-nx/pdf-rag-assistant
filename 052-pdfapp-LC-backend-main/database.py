import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

load_dotenv()

# Es importante que la variable de entorno DATABASE_URL esté configurada correctamente
SQLALCHEMY_DATABASE_URL = os.environ['DATABASE_URL']

# Configuración de la base de datos con SQLAlchemy
engine = create_engine(
    SQLALCHEMY_DATABASE_URL
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base es la clase base para los modelos de SQLAlchemy
Base = declarative_base()

import boto3
from botocore.config import Config
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )
    
    # Database settings
    DATABASE_URL: str
    
    # App settings
    app_name: str = "Full Stack PDF CRUD App with LC1"
    
    # Cloudflare R2 (S3 compatible)
    R2_ACCESS_KEY: str
    R2_SECRET_KEY: str
    R2_ENDPOINT: str
    R2_BUCKET: str
    R2_PUBLIC_BASE: str | None = None  # opcional: dominio público o CDN para servir los archivos
    
    def get_s3_client(self):
        """Cliente S3 apuntando a R2"""
        return boto3.client(
            "s3",
            endpoint_url=self.R2_ENDPOINT,
            aws_access_key_id=self.R2_ACCESS_KEY,
            aws_secret_access_key=self.R2_SECRET_KEY,
            config=Config(signature_version="s3v4", s3={"addressing_style": "path"})
        )

    def build_public_url(self, key: str) -> str:
        """
        Construye la URL pública de un objeto.
        - Si defines R2_PUBLIC_BASE (dominio público o URL de CDN), se usa tal cual.
        - Si no, se usa el endpoint S3 con estilo path.
        """
        base = (self.R2_PUBLIC_BASE or f"{self.R2_ENDPOINT.rstrip('/')}/{self.R2_BUCKET}").rstrip("/")
        return f"{base}/{key}"

@lru_cache
def get_settings() -> Settings:
    """
    Crear y cachear la instancia de Settings para evitar múltiples lecturas del .env y creación de clientes S3.
    """
    return Settings()

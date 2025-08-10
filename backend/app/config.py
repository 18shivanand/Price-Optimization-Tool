import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    def __call__(self):
        # allow app.config.from_object(Config())
        return self

    SECRET_KEY = os.getenv("SECRET_KEY", "change-me")
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", "sqlite:///dev.db")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "change-me-too")
    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")

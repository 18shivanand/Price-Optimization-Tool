import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from .config import Config


db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
from werkzeug.security import generate_password_hash, check_password_hash  # noqa: F401


def create_app() -> Flask:
    app = Flask(__name__)
    app.config.from_object(Config())

    CORS(app, resources={r"/api/*": {"origins": app.config.get("CORS_ORIGINS", "*")}})

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    from . import models  # noqa: F401

    from .routes.auth import auth_bp
    from .routes.products import products_bp
    from .routes.pricing import pricing_bp
    from .routes.admin import admin_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(products_bp, url_prefix="/api/products")
    app.register_blueprint(pricing_bp, url_prefix="/api/pricing")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    @jwt.invalid_token_loader
    def _invalid_token(reason):  # type: ignore[override]
        return {"message": "invalid_token", "reason": reason}, 401

    @jwt.unauthorized_loader
    def _missing_token(reason):  # type: ignore[override]
        return {"message": "missing_token", "reason": reason}, 401

    @jwt.expired_token_loader
    def _expired_token(jwt_header, jwt_data):  # type: ignore[override]
        return {"message": "token_expired"}, 401

    return app

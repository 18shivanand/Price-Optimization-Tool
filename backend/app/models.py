from datetime import datetime
from sqlalchemy import Index, Table, Column, Integer, ForeignKey
from sqlalchemy.orm import relationship, Mapped, mapped_column
from . import db


user_roles = Table(
    "user_roles",
    db.metadata,
    Column("user_id", Integer, ForeignKey("users.id"), primary_key=True),
    Column("role_id", Integer, ForeignKey("roles.id"), primary_key=True),
)


class Role(db.Model):
    __tablename__ = "roles"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(db.String(50), unique=True, nullable=False)


class User(db.Model):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(db.String(255), unique=True, nullable=False)
    first_name: Mapped[str | None] = mapped_column(db.String(120))
    last_name: Mapped[str | None] = mapped_column(db.String(120))
    password_hash: Mapped[str] = mapped_column(db.String(255), nullable=False)
    is_verified: Mapped[bool] = mapped_column(db.Boolean, default=False)
    is_approved: Mapped[bool] = mapped_column(db.Boolean, default=False)
    requested_roles: Mapped[str | None] = mapped_column(db.String(255))
    created_at: Mapped[datetime] = mapped_column(db.DateTime, default=datetime.utcnow)

    roles = relationship("Role", secondary=user_roles, lazy="joined")


class Product(db.Model):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True)
    product_id: Mapped[str] = mapped_column(db.String(64), unique=True, nullable=False)
    name: Mapped[str] = mapped_column(db.String(255), index=True, nullable=False)
    description: Mapped[str | None] = mapped_column(db.Text)
    cost_price: Mapped[float] = mapped_column(db.Float, nullable=False, default=0.0)
    selling_price: Mapped[float] = mapped_column(db.Float, nullable=False, default=0.0)
    category: Mapped[str | None] = mapped_column(db.String(120), index=True)
    stock_available: Mapped[int] = mapped_column(db.Integer, nullable=False, default=0)
    units_sold: Mapped[int] = mapped_column(db.Integer, nullable=False, default=0)
    customer_rating: Mapped[float | None] = mapped_column(db.Float)
    demand_forecast: Mapped[float | None] = mapped_column(db.Float)
    optimized_price: Mapped[float | None] = mapped_column(db.Float)
    created_at: Mapped[datetime] = mapped_column(db.DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        Index("ix_products_name", "name"),
        Index("ix_products_category", "category"),
    )

from __future__ import annotations
from dataclasses import asdict, dataclass
from typing import List
from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from sqlalchemy import select
from .. import db
from ..models import Product
from ..schemas import ProductSchema

pricing_bp = Blueprint("pricing", __name__)


@dataclass
class ForecastPoint:
    price: float
    demand: float



def _estimate_linear_demand_params(product: Product) -> tuple[float, float]:
    # Simple heuristic: if we have units_sold at current price p0
    p0 = product.selling_price or 1.0
    q0 = float(product.units_sold or 0)
    # Assume at zero price demand doubles current observed units; set intercept a
    a = max(q0 * 2.0, 10.0)
    # Choose slope b so that D(p0) ~= q0 => a - b*p0 = q0
    b = max((a - q0) / max(p0, 1e-3), 0.01)
    return a, b


def _generate_forecast_series(product: Product, num_points: int = 25) -> List[ForecastPoint]:
    a, b = _estimate_linear_demand_params(product)
    # Evaluate from 50% to 150% of current price
    base = max(product.selling_price or 1.0, 1.0)
    prices = [base * (0.5 + i * (1.0 / (num_points - 1))) for i in range(num_points)]
    series = []
    for p in prices:
        d = max(a - b * p, 0.0)
        series.append(ForecastPoint(price=round(p, 2), demand=round(d, 2)))
    return series


@pricing_bp.get("/forecast/<int:pid>")
@jwt_required(optional=True)
def forecast(pid: int):
    product = db.get_or_404(Product, pid)
    series = _generate_forecast_series(product)
    return {
        "product": ProductSchema().dump(product),
        "series": [asdict(fp) for fp in series],
    }


@pricing_bp.get("/optimize")
@jwt_required(optional=True)
def optimize():
    # Return optimized price per product using linear model rev(p) = p * (a - b p); p* = a/(2b)
    products = list(db.session.scalars(select(Product)))
    results = []
    for p in products:
        a, b = _estimate_linear_demand_params(p)
        p_star = max(a / (2.0 * b), 0.01)
        results.append({
            "id": p.id,
            "product_id": p.product_id,
            "name": p.name,
            "category": p.category,
            "current_price": p.selling_price,
            "optimized_price": round(p_star, 2),
        })
    return {"items": results}

from flask import Blueprint, request, abort
from flask_jwt_extended import jwt_required, get_jwt
from sqlalchemy import or_, select
from .. import db
from ..models import Product
from ..schemas import ProductSchema

products_bp = Blueprint("products", __name__)
product_schema = ProductSchema()
products_schema = ProductSchema(many=True)



def _has_role(required_roles: set[str]) -> bool:
    claims = get_jwt()
    roles = set(claims.get("roles", []))
    return bool(required_roles & roles)


@products_bp.post("")
@jwt_required()
def create_product():
    if not _has_role({"admin", "supplier"}):
        return {"message": "Forbidden"}, 403
    data = request.get_json() or {}
    
    # Auto-generate product ID if not provided
    if not data.get("product_id"):
        # Get the highest existing product ID number and increment
        max_product = db.session.query(Product).order_by(Product.id.desc()).first()
        if max_product:
            try:
                # Try to extract number from existing product_id
                import re
                numbers = re.findall(r'\d+', max_product.product_id)
                if numbers:
                    next_num = int(numbers[-1]) + 1
                else:
                    next_num = max_product.id + 1
            except:
                next_num = max_product.id + 1
        else:
            next_num = 1
        data["product_id"] = f"PROD-{next_num:06d}"
    
    product = Product(
        product_id=data.get("product_id"),
        name=data.get("name"),
        description=data.get("description"),
        cost_price=data.get("cost_price", 0.0),
        selling_price=data.get("selling_price", 0.0),
        category=data.get("category"),
        stock_available=data.get("stock_available", 0),
        units_sold=data.get("units_sold", 0),
        customer_rating=data.get("customer_rating"),
        demand_forecast=data.get("demand_forecast"),
        optimized_price=data.get("optimized_price"),
    )
    db.session.add(product)
    db.session.commit()
    return product_schema.dump(product)


@products_bp.get("")
@jwt_required(optional=True)
def list_products():
    # Allow unauthenticated read for demo; set optional. Enforce roles if needed.
    stmt = select(Product)
    category = request.args.get("category")
    if category:
        stmt = stmt.where(Product.category == category)

    name = request.args.get("name")
    if name:
        like = f"%{name}%"
        stmt = stmt.where(or_(Product.name.ilike(like), Product.product_id.ilike(like)))

    sort = request.args.get("sort", "name")
    order = request.args.get("order", "asc")
    if hasattr(Product, sort):
        col = getattr(Product, sort)
        stmt = stmt.order_by(col.desc() if order == "desc" else col.asc())

    page = int(request.args.get("page", 1))
    page_size = min(100, int(request.args.get("page_size", 20)))
    paginated = db.paginate(stmt, page=page, per_page=page_size, max_per_page=100)

    return {
        "items": products_schema.dump(paginated.items),
        "page": paginated.page,
        "pages": paginated.pages,
        "total": paginated.total,
    }


@products_bp.get("/<int:pid>")
@jwt_required(optional=True)
def get_product(pid: int):
    product = db.get_or_404(Product, pid)
    return product_schema.dump(product)


@products_bp.put("/<int:pid>")
@jwt_required()
def update_product(pid: int):
    if not _has_role({"admin", "supplier"}):
        return {"message": "Forbidden"}, 403
    product = db.get_or_404(Product, pid)
    data = request.get_json() or {}
    for field in [
        "product_id",
        "name",
        "description",
        "cost_price",
        "selling_price",
        "category",
        "stock_available",
        "units_sold",
        "customer_rating",
        "demand_forecast",
        "optimized_price",
    ]:
        if field in data:
            setattr(product, field, data[field])
    db.session.commit()
    return product_schema.dump(product)


@products_bp.delete("/<int:pid>")
@jwt_required()
def delete_product(pid: int):
    if not _has_role({"admin", "supplier"}):
        return {"message": "Forbidden"}, 403
    product = db.get_or_404(Product, pid)
    db.session.delete(product)
    db.session.commit()
    return {"message": "Deleted"}


@products_bp.get("/search")
@jwt_required(optional=True)
def search_products():
    return list_products()

from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt
from sqlalchemy import select
from .. import db
from ..models import User, Role
from ..schemas import UserSchema, RoleSchema


admin_bp = Blueprint("admin", __name__)
user_schema = UserSchema()
users_schema = UserSchema(many=True)
role_schema = RoleSchema()
roles_schema = RoleSchema(many=True)


def _is_admin() -> bool:
    claims = get_jwt() or {}
    roles = set(claims.get("roles", []))
    return "admin" in roles


@admin_bp.get("/users")
@jwt_required()
def list_users():
    if not _is_admin():
        return {"message": "Forbidden"}, 403
    # Use unique() due to joined eager load of roles on User
    users = db.session.execute(select(User)).unique().scalars().all()
    return {"items": users_schema.dump(users)}


@admin_bp.post("/users/<int:uid>/verify")
@jwt_required()
def verify_user(uid: int):
    if not _is_admin():
        return {"message": "Forbidden"}, 403
    user = db.get_or_404(User, uid)
    user.is_verified = True
    db.session.commit()
    return user_schema.dump(user)


@admin_bp.put("/users/<int:uid>/roles")
@jwt_required()
def set_user_roles(uid: int):
    if not _is_admin():
        return {"message": "Forbidden"}, 403
    user = db.get_or_404(User, uid)
    data = request.get_json() or {}
    role_names: list[str] = data.get("roles") or []
    new_roles: list[Role] = []
    for name in role_names:
        role = db.session.scalar(select(Role).where(Role.name == name))
        if not role:
            role = Role(name=name)
            db.session.add(role)
        new_roles.append(role)
    user.roles = new_roles
    user.is_approved = True
    db.session.commit()
    return user_schema.dump(user)


@admin_bp.delete("/users")
@jwt_required()
def delete_all_users():
    if not _is_admin():
        return {"message": "Forbidden"}, 403
    db.session.execute(db.delete(User))
    db.session.commit()
    return {"message": "All users removed"}



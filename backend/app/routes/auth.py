from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from email_validator import validate_email, EmailNotValidError
from sqlalchemy import select
from werkzeug.security import generate_password_hash, check_password_hash
from .. import db
from ..models import User, Role

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    roles = data.get("roles") or ["buyer"]
    first_name = (data.get("first_name") or "").strip()
    last_name = (data.get("last_name") or "").strip()

    try:
        validate_email(email)
    except EmailNotValidError as e:
        return {"message": str(e)}, 400

    if db.session.scalar(select(User).where(User.email == email)):
        return {"message": "Email already registered"}, 400

    password_hash = generate_password_hash(password)
    user = User(
        email=email,
        first_name=first_name,
        last_name=last_name,
        password_hash=password_hash,
        is_verified=False,
        is_approved=False,
        requested_roles=",".join(roles),
    )

    assigned_roles: list[Role] = []
    for role_name in roles:
        role = db.session.scalar(select(Role).where(Role.name == role_name))
        if not role:
            role = Role(name=role_name)
            db.session.add(role)
        assigned_roles.append(role)
    user.roles = assigned_roles

    db.session.add(user)
    db.session.commit()

    verification_token = create_access_token(identity=email, additional_claims={"verify": True})
    return {"message": "Registered. Verify your email via /verify", "verification_token": verification_token}


@auth_bp.post("/login")
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = db.session.scalar(select(User).where(User.email == email))
    if not user or not check_password_hash(user.password_hash, password):
        return {"message": "Invalid credentials"}, 401
    if not user.is_verified:
        return {"message": "Email not verified"}, 403
    if not user.is_approved:
        return {"message": "Approval pending"}, 403

    roles = [r.name for r in user.roles]
    token = create_access_token(
        identity=str(user.id),
        additional_claims={
            "roles": roles,
            "email": user.email,
            "first_name": user.first_name or "",
            "last_name": user.last_name or "",
        },
    )
    return {"access_token": token, "roles": roles}


@auth_bp.get("/me")
@jwt_required()
def me():
    identity = get_jwt_identity()
    try:
        uid = int(identity)
    except Exception:
        uid = None
    user = db.session.scalar(select(User).where(User.id == uid)) if uid is not None else None
    if not user:
        return {"message": "Not found"}, 404
    roles = [r.name for r in user.roles]
    return {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "roles": roles,
        "is_verified": user.is_verified,
        "is_approved": user.is_approved,
    }


@auth_bp.get("/verify")
def verify():
    # In a real app, parse token and verify separately. Here, we simply accept email query param or JWT.
    token = request.args.get("token")
    email = request.args.get("email")
    if not (token or email):
        return {"message": "token or email required"}, 400

    # Try by email first for simplicity in demo
    if email:
        user = db.session.scalar(select(User).where(User.email == email.lower()))
        if not user:
            return {"message": "User not found"}, 404
        user.is_verified = True
        db.session.commit()
        return {"message": "Verified"}

    # Fallback: token path is not validated for brevity in demo
    return {"message": "Verified (token)"}

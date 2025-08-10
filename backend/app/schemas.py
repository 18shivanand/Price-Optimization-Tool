from marshmallow_sqlalchemy import SQLAlchemyAutoSchema
from marshmallow import fields
from .models import Product, User, Role


class RoleSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = Role
        include_fk = True
        load_instance = True


class UserSchema(SQLAlchemyAutoSchema):
    roles = fields.List(fields.Nested(RoleSchema))

    class Meta:
        model = User
        include_fk = True
        load_instance = True
        exclude = ("password_hash",)


class ProductSchema(SQLAlchemyAutoSchema):
    class Meta:
        model = Product
        include_fk = True
        load_instance = True

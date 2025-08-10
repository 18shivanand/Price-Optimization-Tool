from app import create_app, db
from werkzeug.security import generate_password_hash
import csv
from pathlib import Path
from app.models import Role, User, Product


def ensure_role(name: str) -> Role:
    role = db.session.execute(db.select(Role).where(Role.name == name)).scalar_one_or_none()
    if not role:
        role = Role(name=name)
        db.session.add(role)
        db.session.commit()
    return role


def ensure_admin(email: str, password: str) -> User:
    # Use scalars().first() to avoid the joined eager load uniqueness assertion
    user = db.session.execute(db.select(User).where(User.email == email)).scalars().first()
    if not user:
        user = User(email=email, first_name='Admin', last_name='User', password_hash=generate_password_hash(password), is_verified=True, is_approved=True)
        db.session.add(user)
        db.session.commit()
    admin_role = ensure_role('admin')
    if admin_role not in user.roles:
        user.roles.append(admin_role)
        db.session.commit()
    return user


def ensure_products():
    csv_path = Path(__file__).resolve().parents[1] / 'product_data.csv'
    print('Looking for CSV at:', csv_path)
    if csv_path.exists():
        created = 0
        updated = 0
        with csv_path.open(newline='', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                pid = str(row.get('product_id') or row.get('id'))
                existing = db.session.execute(
                    db.select(Product).where(Product.product_id == pid)
                ).scalars().first()
                fields = dict(
                    name=row.get('name') or '',
                    description=row.get('description') or None,
                    cost_price=float(row.get('cost_price') or 0),
                    selling_price=float(row.get('selling_price') or 0),
                    category=row.get('category') or None,
                    stock_available=int(float(row.get('stock_available') or 0)),
                    units_sold=int(float(row.get('units_sold') or 0)),
                    customer_rating=float(row.get('customer_rating') or 0) or None,
                    demand_forecast=float(row.get('demand_forecast') or 0) or None,
                    optimized_price=float(row.get('optimized_price') or 0) or None,
                )
                if existing:
                    for k, v in fields.items():
                        setattr(existing, k, v)
                    updated += 1
                else:
                    p = Product(product_id=pid, **fields)
                    db.session.add(p)
                    created += 1
        db.session.commit()
        print(f'CSV processed. created={created}, updated={updated}')
    else:
        print('CSV not found, inserting a fallback sample')
        # Fallback minimal sample if CSV not found
        db.session.add(Product(product_id='1', name='Sample Product', category='General', cost_price=1.0, selling_price=2.0, stock_available=10, units_sold=5))
        db.session.commit()


def main():
    app = create_app()
    with app.app_context():
        print('Using DB:', app.config['SQLALCHEMY_DATABASE_URI'])
        ensure_role('buyer')
        ensure_role('supplier')
        ensure_role('admin')
        ensure_admin('shivanandsunagar091@gmail.com', 'Admin@123')
        ensure_products()
        total = db.session.query(Product).count()
        print(f'Seeded: roles, admin user, sample products; total products: {total}')


if __name__ == '__main__':
    main()

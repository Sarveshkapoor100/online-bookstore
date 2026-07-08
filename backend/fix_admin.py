import bcrypt
from app import create_app
from app.extensions import get_db

app = create_app()
with app.app_context():
    db = get_db()
    hashed = bcrypt.hashpw(b'admin123', bcrypt.gensalt())
    db.users.update_one({'email': 'admin@booknest.com'}, {'$set': {'password': hashed}})
    print("Admin password updated successfully with bcrypt.")

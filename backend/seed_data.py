import os
from werkzeug.security import generate_password_hash
from app import create_app
from app.extensions import get_db

# Sample data
CATEGORIES = [
    {"name": "Fiction", "description": "Engaging stories and novels"},
    {"name": "Technology", "description": "Programming, software, and hardware"},
    {"name": "Science", "description": "Physics, biology, space, and nature"},
    {"name": "Business", "description": "Management, finance, and entrepreneurship"}
]

BOOKS = [
    {
        "title": "The Clean Coder",
        "author": "Robert C. Martin",
        "publisher": "Prentice Hall",
        "isbn": "9780137081073",
        "category_name": "Technology",
        "description": "A Code of Conduct for Professional Programmers.",
        "price": 34.99,
        "stock": 15,
        "cover_image_url": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=600"
    },
    {
        "title": "Dune",
        "author": "Frank Herbert",
        "publisher": "Chilton Books",
        "isbn": "9780441172719",
        "category_name": "Fiction",
        "description": "A stunning blend of adventure and mysticism, environmentalism and politics.",
        "price": 19.99,
        "stock": 42,
        "cover_image_url": "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=600"
    },
    {
        "title": "A Brief History of Time",
        "author": "Stephen Hawking",
        "publisher": "Bantam Books",
        "isbn": "9780553380163",
        "category_name": "Science",
        "description": "Stephen Hawking's classic work explores the universe's deepest mysteries.",
        "price": 24.50,
        "stock": 10,
        "cover_image_url": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=600"
    },
    {
        "title": "Zero to One",
        "author": "Peter Thiel",
        "publisher": "Crown Business",
        "isbn": "9780804139298",
        "category_name": "Business",
        "description": "Notes on Startups, or How to Build the Future.",
        "price": 22.00,
        "stock": 25,
        "cover_image_url": "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=600"
    },
    {
        "title": "Project Hail Mary",
        "author": "Andy Weir",
        "publisher": "Ballantine Books",
        "isbn": "9780593135204",
        "category_name": "Fiction",
        "description": "A lone astronaut must save the earth from disaster.",
        "price": 28.00,
        "stock": 8,
        "cover_image_url": "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&q=80&w=600"
    },
    {
        "title": "Design Patterns",
        "author": "Erich Gamma et al.",
        "publisher": "Addison-Wesley",
        "isbn": "9780201633610",
        "category_name": "Technology",
        "description": "Elements of Reusable Object-Oriented Software.",
        "price": 45.00,
        "stock": 5,
        "cover_image_url": "https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&q=80&w=600"
    }
]

def seed_database():
    app = create_app()
    with app.app_context():
        db = get_db()
        print("🌱 Seeding database...")
        
        # 1. Create Admin User
        admin_email = "admin@booknest.com"
        if not db.users.find_one({"email": admin_email}):
            db.users.insert_one({
                "name": "Admin User",
                "email": admin_email,
                "password_hash": generate_password_hash("admin123"),
                "phone": "1234567890",
                "role": "admin",
                "created_at": None # the schema uses utcnow, but directly inserting is fine
            })
            print(f"✅ Admin user created: {admin_email} / admin123")
        else:
            print(f"⚡ Admin user {admin_email} already exists.")

        # 2. Create Categories
        category_map = {}
        for cat in CATEGORIES:
            existing = db.categories.find_one({"name": cat["name"]})
            if not existing:
                res = db.categories.insert_one(cat)
                category_map[cat["name"]] = str(res.inserted_id)
                print(f"✅ Category created: {cat['name']}")
            else:
                category_map[cat["name"]] = str(existing["_id"])
                
        # 3. Create Books
        for book in BOOKS:
            existing = db.books.find_one({"isbn": book["isbn"]})
            if not existing:
                # Replace category_name with actual ID
                cat_name = book.pop("category_name")
                book["category_id"] = category_map[cat_name]
                db.books.insert_one(book)
                print(f"✅ Book created: {book['title']}")
            else:
                print(f"⚡ Book {book['title']} already exists.")
                
        print("\n🎉 Database seeding complete!")

if __name__ == "__main__":
    seed_database()

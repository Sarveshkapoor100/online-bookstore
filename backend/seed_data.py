import os
import bcrypt
from app import create_app
from app.extensions import get_db

# 8 Categories
CATEGORIES = [
    {"name": "Fiction", "description": "Engaging stories and novels"},
    {"name": "Technology", "description": "Programming, software, and hardware"},
    {"name": "Science", "description": "Physics, biology, space, and nature"},
    {"name": "Business", "description": "Management, finance, and entrepreneurship"},
    {"name": "Mystery", "description": "Thrillers, crime, and suspense"},
    {"name": "Self-Help", "description": "Personal development and growth"},
    {"name": "History", "description": "World history, events, and culture"},
    {"name": "Biography", "description": "Memoirs and life stories of notable people"}
]

# 4 Books per category (32 total), using real ISBNs to get real, non-AI book covers from OpenLibrary API.
BOOKS = [
    # ---------------- FICTION ----------------
    {
        "title": "Dune",
        "author": "Frank Herbert",
        "publisher": "Chilton Books",
        "isbn": "9780441172719",
        "category_name": "Fiction",
        "description": "A stunning blend of adventure and mysticism, environmentalism and politics.",
        "price": 599,
        "stock": 42,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg"
    },
    {
        "title": "1984",
        "author": "George Orwell",
        "publisher": "Secker & Warburg",
        "isbn": "9780451524935",
        "category_name": "Fiction",
        "description": "Among the seminal texts of the 20th century, 1984 is a rare work that grows more haunting as its futuristic purgatory becomes more real.",
        "price": 999,
        "stock": 50,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg"
    },
    {
        "title": "The Great Gatsby",
        "author": "F. Scott Fitzgerald",
        "publisher": "Scribner",
        "isbn": "9780743273565",
        "category_name": "Fiction",
        "description": "The story of the mysteriously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.",
        "price": 799,
        "stock": 30,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg"
    },
    {
        "title": "To Kill a Mockingbird",
        "author": "Harper Lee",
        "publisher": "J. B. Lippincott & Co.",
        "isbn": "9780060935467",
        "category_name": "Fiction",
        "description": "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.",
        "price": 599,
        "stock": 25,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780060935467-L.jpg"
    },

    # ---------------- TECHNOLOGY ----------------
    {
        "title": "The Clean Coder",
        "author": "Robert C. Martin",
        "publisher": "Prentice Hall",
        "isbn": "9780137081073",
        "category_name": "Technology",
        "description": "A Code of Conduct for Professional Programmers.",
        "price": 1299,
        "stock": 15,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780137081073-L.jpg"
    },
    {
        "title": "Design Patterns",
        "author": "Erich Gamma et al.",
        "publisher": "Addison-Wesley",
        "isbn": "9780201633610",
        "category_name": "Technology",
        "description": "Elements of Reusable Object-Oriented Software.",
        "price": 899,
        "stock": 5,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780201633610-L.jpg"
    },
    {
        "title": "Clean Code",
        "author": "Robert C. Martin",
        "publisher": "Prentice Hall",
        "isbn": "9780132350884",
        "category_name": "Technology",
        "description": "A Handbook of Agile Software Craftsmanship.",
        "price": 699,
        "stock": 10,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg"
    },
    {
        "title": "The Pragmatic Programmer",
        "author": "Andrew Hunt",
        "publisher": "Addison-Wesley",
        "isbn": "9780201616224",
        "category_name": "Technology",
        "description": "From Journeyman to Master.",
        "price": 799,
        "stock": 20,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780201616224-L.jpg"
    },

    # ---------------- SCIENCE ----------------
    {
        "title": "A Brief History of Time",
        "author": "Stephen Hawking",
        "publisher": "Bantam Books",
        "isbn": "9780553380163",
        "category_name": "Science",
        "description": "Stephen Hawking's classic work explores the universe's deepest mysteries.",
        "price": 1299,
        "stock": 10,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg"
    },
    {
        "title": "Cosmos",
        "author": "Carl Sagan",
        "publisher": "Random House",
        "isbn": "9780345331359",
        "category_name": "Science",
        "description": "The story of fifteen billion years of cosmic evolution transforming matter and life into consciousness.",
        "price": 1499,
        "stock": 15,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780345331359-L.jpg"
    },
    {
        "title": "The Selfish Gene",
        "author": "Richard Dawkins",
        "publisher": "Oxford University Press",
        "isbn": "9780199291151",
        "category_name": "Science",
        "description": "Dawkins's brilliant reformulation of the theory of natural selection.",
        "price": 699,
        "stock": 12,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780199291151-L.jpg"
    },
    {
        "title": "Sapiens",
        "author": "Yuval Noah Harari",
        "publisher": "Harper",
        "isbn": "9780062316097",
        "category_name": "Science",
        "description": "A Brief History of Humankind.",
        "price": 599,
        "stock": 40,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg"
    },

    # ---------------- BUSINESS ----------------
    {
        "title": "Zero to One",
        "author": "Peter Thiel",
        "publisher": "Crown Business",
        "isbn": "9780804139298",
        "category_name": "Business",
        "description": "Notes on Startups, or How to Build the Future.",
        "price": 499,
        "stock": 25,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780804139298-L.jpg"
    },
    {
        "title": "Thinking, Fast and Slow",
        "author": "Daniel Kahneman",
        "publisher": "Farrar, Straus and Giroux",
        "isbn": "9780374533557",
        "category_name": "Business",
        "description": "The internationally bestselling book on human decision making.",
        "price": 399,
        "stock": 35,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780374533557-L.jpg"
    },
    {
        "title": "Good to Great",
        "author": "Jim Collins",
        "publisher": "HarperBusiness",
        "isbn": "9780066620992",
        "category_name": "Business",
        "description": "Why Some Companies Make the Leap and Others Don't.",
        "price": 899,
        "stock": 18,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780066620992-L.jpg"
    },
    {
        "title": "The Lean Startup",
        "author": "Eric Ries",
        "publisher": "Crown Business",
        "isbn": "9780307887894",
        "category_name": "Business",
        "description": "How Today's Entrepreneurs Use Continuous Innovation to Create Radically Successful Businesses.",
        "price": 1299,
        "stock": 30,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780307887894-L.jpg"
    },

    # ---------------- MYSTERY ----------------
    {
        "title": "Gone Girl",
        "author": "Gillian Flynn",
        "publisher": "Crown Publishing Group",
        "isbn": "9780307588371",
        "category_name": "Mystery",
        "description": "A thriller that unearths the darkest secrets of a marriage.",
        "price": 1499,
        "stock": 22,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780307588371-L.jpg"
    },
    {
        "title": "The Girl with the Dragon Tattoo",
        "author": "Stieg Larsson",
        "publisher": "Vintage Crime/Black Lizard",
        "isbn": "9780307454546",
        "category_name": "Mystery",
        "description": "A gripping mystery thriller featuring Lisbeth Salander.",
        "price": 399,
        "stock": 28,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780307454546-L.jpg"
    },
    {
        "title": "The Da Vinci Code",
        "author": "Dan Brown",
        "publisher": "Doubleday",
        "isbn": "9780385504201",
        "category_name": "Mystery",
        "description": "A murder in the silent after-hour halls of the Louvre museum.",
        "price": 999,
        "stock": 19,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780385504201-L.jpg"
    },
    {
        "title": "And Then There Were None",
        "author": "Agatha Christie",
        "publisher": "William Morrow Paperbacks",
        "isbn": "9780062073488",
        "category_name": "Mystery",
        "description": "Ten people, each with something to hide, are invited to a mansion on an island.",
        "price": 399,
        "stock": 35,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780062073488-L.jpg"
    },

    # ---------------- SELF-HELP ----------------
    {
        "title": "Atomic Habits",
        "author": "James Clear",
        "publisher": "Avery",
        "isbn": "9780735211292",
        "category_name": "Self-Help",
        "description": "An Easy & Proven Way to Build Good Habits & Break Bad Ones.",
        "price": 499,
        "stock": 50,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg"
    },
    {
        "title": "The Subtle Art of Not Giving a F*ck",
        "author": "Mark Manson",
        "publisher": "HarperOne",
        "isbn": "9780062457714",
        "category_name": "Self-Help",
        "description": "A Counterintuitive Approach to Living a Good Life.",
        "price": 899,
        "stock": 45,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780062457714-L.jpg"
    },
    {
        "title": "How to Win Friends and Influence People",
        "author": "Dale Carnegie",
        "publisher": "Simon & Schuster",
        "isbn": "9780671027032",
        "category_name": "Self-Help",
        "description": "The classic manual on human relations.",
        "price": 199,
        "stock": 30,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780671027032-L.jpg"
    },
    {
        "title": "The Power of Habit",
        "author": "Charles Duhigg",
        "publisher": "Random House",
        "isbn": "9780812981605",
        "category_name": "Self-Help",
        "description": "Why We Do What We Do in Life and Business.",
        "price": 1299,
        "stock": 26,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780812981605-L.jpg"
    },

    # ---------------- HISTORY ----------------
    {
        "title": "Guns, Germs, and Steel",
        "author": "Jared Diamond",
        "publisher": "W. W. Norton & Company",
        "isbn": "9780393317558",
        "category_name": "History",
        "description": "The Fates of Human Societies.",
        "price": 299,
        "stock": 14,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780393317558-L.jpg"
    },
    {
        "title": "A People's History of the United States",
        "author": "Howard Zinn",
        "publisher": "Harper Perennial",
        "isbn": "9780062397348",
        "category_name": "History",
        "description": "A chronological record of American history from the point of view of the people.",
        "price": 499,
        "stock": 16,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780062397348-L.jpg"
    },
    {
        "title": "The Diary of a Young Girl",
        "author": "Anne Frank",
        "publisher": "Bantam",
        "isbn": "9780553296983",
        "category_name": "History",
        "description": "A remarkable account of a young Jewish girl during the Holocaust.",
        "price": 1499,
        "stock": 25,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780553296983-L.jpg"
    },
    {
        "title": "The Wright Brothers",
        "author": "David McCullough",
        "publisher": "Simon & Schuster",
        "isbn": "9781476728759",
        "category_name": "History",
        "description": "The dramatic story-behind-the-story about the courageous brothers who taught the world how to fly.",
        "price": 299,
        "stock": 20,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9781476728759-L.jpg"
    },

    # ---------------- BIOGRAPHY ----------------
    {
        "title": "Steve Jobs",
        "author": "Walter Isaacson",
        "publisher": "Simon & Schuster",
        "isbn": "9781451648539",
        "category_name": "Biography",
        "description": "The exclusive biography of Steve Jobs.",
        "price": 299,
        "stock": 18,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9781451648539-L.jpg"
    },
    {
        "title": "Becoming",
        "author": "Michelle Obama",
        "publisher": "Crown",
        "isbn": "9781524763138",
        "category_name": "Biography",
        "description": "An intimate, powerful, and inspiring memoir by the former First Lady.",
        "price": 199,
        "stock": 32,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9781524763138-L.jpg"
    },
    {
        "title": "Educated",
        "author": "Tara Westover",
        "publisher": "Random House",
        "isbn": "9780399590504",
        "category_name": "Biography",
        "description": "A memoir about a young girl who, kept out of school, leaves her survivalist family and goes on to earn a PhD.",
        "price": 399,
        "stock": 28,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780399590504-L.jpg"
    },
    {
        "title": "Born a Crime",
        "author": "Trevor Noah",
        "publisher": "Spiegel & Grau",
        "isbn": "9780399588174",
        "category_name": "Biography",
        "description": "Stories from a South African Childhood.",
        "price": 599,
        "stock": 21,
        "cover_image_url": "https://covers.openlibrary.org/b/isbn/9780399588174-L.jpg"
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
                "password": bcrypt.hashpw(b"admin123", bcrypt.gensalt()),
                "phone": "1234567890",
                "role": "admin",
                "created_at": None
            })
            print(f"✅ Admin user created: {admin_email} / admin123")
        
        # 2. Clear existing categories and books to prevent duplicates during testing
        db.categories.delete_many({})
        db.books.delete_many({})
        print("🧹 Cleared existing books and categories.")

        # 3. Insert Categories
        cat_map = {}
        for cat in CATEGORIES:
            result = db.categories.insert_one(cat)
            cat_map[cat["name"]] = result.inserted_id
        print(f"✅ Inserted {len(CATEGORIES)} categories")

        # 4. Insert Books
        for book in BOOKS:
            book["category_id"] = cat_map[book["category_name"]]
            del book["category_name"]
            
        db.books.insert_many(BOOKS)
        print(f"✅ Inserted {len(BOOKS)} books")

        print("✨ Database successfully seeded with 32 real books!")

if __name__ == '__main__':
    seed_database()

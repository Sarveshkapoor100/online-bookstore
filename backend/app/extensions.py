"""
Extensions module.
Initializes third-party extensions (PyMongo, JWT, Cloudinary).
"""
from pymongo import MongoClient
from flask_jwt_extended import JWTManager
import cloudinary

# Global instances
mongo_client = None
db = None
jwt = JWTManager()


def init_mongo(app):
    """Initialize MongoDB connection."""
    global mongo_client, db
    mongo_client = MongoClient(app.config['MONGO_URI'])
    # Extract database name from URI or default to 'bookstore'
    db_name = app.config['MONGO_URI'].rsplit('/', 1)[-1].split('?')[0] or 'bookstore'
    db = mongo_client[db_name]

    # Create indexes
    _create_indexes()

    app.logger.info(f'Connected to MongoDB database: {db_name}')
    return db


def _create_indexes():
    """Create database indexes for performance."""
    global db
    if db is None:
        return

    # Users indexes
    db.users.create_index('email', unique=True)

    # Books indexes
    db.books.create_index('isbn', unique=True)
    db.books.create_index([('title', 'text'), ('author', 'text')])
    db.books.create_index('category_id')
    db.books.create_index('price')

    # Categories indexes
    db.categories.create_index('name', unique=True)

    # Cart indexes
    db.cart.create_index('user_id', unique=True)

    # Orders indexes
    db.orders.create_index('user_id')
    db.orders.create_index('status')


def init_cloudinary(app):
    """Initialize Cloudinary configuration."""
    cloudinary.config(
        cloud_name=app.config['CLOUDINARY_CLOUD_NAME'],
        api_key=app.config['CLOUDINARY_API_KEY'],
        api_secret=app.config['CLOUDINARY_API_SECRET'],
        secure=True
    )


def get_db():
    """Get the database instance."""
    global db
    return db

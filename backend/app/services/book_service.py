"""
Book service.
Handles book CRUD operations.
"""
from bson import ObjectId

from ..extensions import get_db
from ..utils.helpers import serialize_doc, paginate, utc_now
from ..services.cloudinary_service import upload_image, delete_image


def get_books(params):
    """Get paginated, filtered, and sorted books."""
    db = get_db()

    page = int(params.get('page', 1))
    limit = int(params.get('limit', 12))
    skip = (page - 1) * limit

    # Build filter query
    query = {}

    # Category filter
    category = params.get('category')
    if category:
        query['category_id'] = ObjectId(category)

    # Search filter (text search)
    search = params.get('search')
    if search:
        query['$text'] = {'$search': search}

    # Price range filter
    min_price = params.get('min_price')
    max_price = params.get('max_price')
    if min_price or max_price:
        query['price'] = {}
        if min_price:
            query['price']['$gte'] = float(min_price)
        if max_price:
            query['price']['$lte'] = float(max_price)

    # Sort
    sort_map = {
        'newest': [('created_at', -1), ('_id', -1)],
        'price_asc': [('price', 1), ('_id', 1)],
        'price_desc': [('price', -1), ('_id', -1)],
        'title_asc': [('title', 1), ('_id', 1)],
        'title_desc': [('title', -1), ('_id', -1)],
    }
    sort = sort_map.get(params.get('sort', 'newest'), [('created_at', -1), ('_id', -1)])

    # Execute query
    total = db.books.count_documents(query)
    cursor = db.books.find(query).sort(sort).skip(skip).limit(limit)

    books = []
    for book in cursor:
        # Populate category name
        if book.get('category_id'):
            category_doc = db.categories.find_one({'_id': book['category_id']})
            book['category'] = serialize_doc(category_doc) if category_doc else None
        books.append(serialize_doc(book))

    pagination_info = paginate(books, page, limit, total)
    return books, pagination_info


def get_book_by_id(book_id):
    """Get a single book by ID with category populated."""
    db = get_db()

    try:
        book = db.books.find_one({'_id': ObjectId(book_id)})
    except Exception:
        return None, 'Invalid book ID'

    if not book:
        return None, 'Book not found'

    # Populate category
    if book.get('category_id'):
        category = db.categories.find_one({'_id': book['category_id']})
        book['category'] = serialize_doc(category) if category else None

    return serialize_doc(book), None


def create_book(data, cover_file=None):
    """Create a new book."""
    db = get_db()

    # Check for duplicate ISBN
    if db.books.find_one({'isbn': data['isbn']}):
        return None, 'A book with this ISBN already exists'

    # Upload cover image if provided
    cover_url = ''
    if cover_file:
        cover_url, err = upload_image(cover_file)
        if err:
            return None, err

    book_doc = {
        'title': data['title'],
        'author': data['author'],
        'publisher': data['publisher'],
        'isbn': data['isbn'],
        'category_id': ObjectId(data['category_id']),
        'description': data['description'],
        'price': float(data['price']),
        'stock': int(data['stock']),
        'cover_image_url': cover_url,
        'created_at': utc_now(),
        'updated_at': utc_now(),
    }

    result = db.books.insert_one(book_doc)
    book_doc['_id'] = result.inserted_id

    return serialize_doc(book_doc), None


def update_book(book_id, data, cover_file=None):
    """Update an existing book."""
    db = get_db()

    try:
        book = db.books.find_one({'_id': ObjectId(book_id)})
    except Exception:
        return None, 'Invalid book ID'

    if not book:
        return None, 'Book not found'

    # Check ISBN uniqueness (if changing)
    if 'isbn' in data and data['isbn'] != book['isbn']:
        if db.books.find_one({'isbn': data['isbn']}):
            return None, 'A book with this ISBN already exists'

    update_fields = {'updated_at': utc_now()}
    field_map = ['title', 'author', 'publisher', 'isbn', 'description']
    for field in field_map:
        if field in data and data[field]:
            update_fields[field] = data[field]

    if 'category_id' in data and data['category_id']:
        update_fields['category_id'] = ObjectId(data['category_id'])
    if 'price' in data and data['price']:
        update_fields['price'] = float(data['price'])
    if 'stock' in data and data['stock'] is not None:
        update_fields['stock'] = int(data['stock'])

    # Handle cover image update
    if cover_file:
        # Delete old image from Cloudinary
        if book.get('cover_image_url'):
            delete_image(book['cover_image_url'])
        cover_url, err = upload_image(cover_file)
        if err:
            return None, err
        update_fields['cover_image_url'] = cover_url

    db.books.update_one({'_id': ObjectId(book_id)}, {'$set': update_fields})

    updated_book = db.books.find_one({'_id': ObjectId(book_id)})
    return serialize_doc(updated_book), None


def delete_book(book_id):
    """Delete a book and its cover image."""
    db = get_db()

    try:
        book = db.books.find_one({'_id': ObjectId(book_id)})
    except Exception:
        return 'Invalid book ID'

    if not book:
        return 'Book not found'

    # Delete cover from Cloudinary
    if book.get('cover_image_url'):
        delete_image(book['cover_image_url'])

    db.books.delete_one({'_id': ObjectId(book_id)})

    # Remove from all carts
    db.cart.update_many({}, {'$pull': {'items': {'book_id': ObjectId(book_id)}}})

    return None

"""
Cart service.
Handles cart operations (add, update, remove, clear).
"""
from bson import ObjectId

from ..extensions import get_db
from ..utils.helpers import serialize_doc, utc_now


def _populate_cart_items(items):
    """Populate book details for each cart item."""
    db = get_db()
    populated = []
    for item in items:
        book = db.books.find_one({'_id': item['book_id']})
        if book:
            populated.append({
                'book_id': str(item['book_id']),
                'quantity': item['quantity'],
                'book': serialize_doc(book),
            })
    return populated


def get_cart(user_id):
    """Get the user's cart with populated book data."""
    db = get_db()
    cart = db.cart.find_one({'user_id': ObjectId(user_id)})

    if not cart:
        return {'items': [], 'user_id': user_id}

    populated_items = _populate_cart_items(cart.get('items', []))
    return {
        '_id': str(cart['_id']),
        'user_id': user_id,
        'items': populated_items,
    }


def add_to_cart(user_id, book_id, quantity):
    """Add a book to the cart or update quantity if already present."""
    db = get_db()

    # Verify book exists and has stock
    book = db.books.find_one({'_id': ObjectId(book_id)})
    if not book:
        return None, 'Book not found'
    if book['stock'] < quantity:
        return None, f'Only {book["stock"]} copies available'

    cart = db.cart.find_one({'user_id': ObjectId(user_id)})

    if not cart:
        # Create new cart
        cart_doc = {
            'user_id': ObjectId(user_id),
            'items': [{'book_id': ObjectId(book_id), 'quantity': quantity}],
            'updated_at': utc_now(),
        }
        db.cart.insert_one(cart_doc)
    else:
        # Check if book already in cart
        existing_item = None
        for item in cart.get('items', []):
            if str(item['book_id']) == book_id:
                existing_item = item
                break

        if existing_item:
            new_qty = existing_item['quantity'] + quantity
            if new_qty > book['stock']:
                return None, f'Only {book["stock"]} copies available'
            db.cart.update_one(
                {'user_id': ObjectId(user_id), 'items.book_id': ObjectId(book_id)},
                {'$set': {'items.$.quantity': new_qty, 'updated_at': utc_now()}}
            )
        else:
            db.cart.update_one(
                {'user_id': ObjectId(user_id)},
                {
                    '$push': {'items': {'book_id': ObjectId(book_id), 'quantity': quantity}},
                    '$set': {'updated_at': utc_now()},
                }
            )

    return get_cart(user_id), None


def update_cart_item(user_id, book_id, quantity):
    """Update the quantity of a specific cart item."""
    db = get_db()

    # Verify stock
    book = db.books.find_one({'_id': ObjectId(book_id)})
    if not book:
        return None, 'Book not found'
    if quantity > book['stock']:
        return None, f'Only {book["stock"]} copies available'

    result = db.cart.update_one(
        {'user_id': ObjectId(user_id), 'items.book_id': ObjectId(book_id)},
        {'$set': {'items.$.quantity': quantity, 'updated_at': utc_now()}}
    )

    if result.matched_count == 0:
        return None, 'Item not found in cart'

    return get_cart(user_id), None


def remove_from_cart(user_id, book_id):
    """Remove a specific item from the cart."""
    db = get_db()

    db.cart.update_one(
        {'user_id': ObjectId(user_id)},
        {
            '$pull': {'items': {'book_id': ObjectId(book_id)}},
            '$set': {'updated_at': utc_now()},
        }
    )

    return get_cart(user_id), None


def clear_cart(user_id):
    """Clear all items from the user's cart."""
    db = get_db()
    db.cart.update_one(
        {'user_id': ObjectId(user_id)},
        {'$set': {'items': [], 'updated_at': utc_now()}}
    )
    return None

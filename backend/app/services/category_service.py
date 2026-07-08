"""
Category service.
Handles category CRUD operations.
"""
from bson import ObjectId

from ..extensions import get_db
from ..utils.helpers import serialize_doc, utc_now


def get_all_categories():
    """Get all categories sorted by name."""
    db = get_db()
    categories = list(db.categories.find().sort('name', 1))
    return serialize_doc(categories)


def create_category(data):
    """Create a new category."""
    db = get_db()

    # Check for duplicate name
    if db.categories.find_one({'name': {'$regex': f'^{data["name"]}$', '$options': 'i'}}):
        return None, 'Category already exists'

    category_doc = {
        'name': data['name'],
        'description': data.get('description', ''),
        'created_at': utc_now(),
    }

    result = db.categories.insert_one(category_doc)
    category_doc['_id'] = result.inserted_id

    return serialize_doc(category_doc), None


def update_category(category_id, data):
    """Update a category."""
    db = get_db()

    try:
        category = db.categories.find_one({'_id': ObjectId(category_id)})
    except Exception:
        return None, 'Invalid category ID'

    if not category:
        return None, 'Category not found'

    # Check name uniqueness
    if 'name' in data and data['name'].lower() != category['name'].lower():
        if db.categories.find_one({'name': {'$regex': f'^{data["name"]}$', '$options': 'i'}}):
            return None, 'Category name already exists'

    update_fields = {}
    if 'name' in data:
        update_fields['name'] = data['name']
    if 'description' in data:
        update_fields['description'] = data['description']

    if update_fields:
        db.categories.update_one(
            {'_id': ObjectId(category_id)},
            {'$set': update_fields}
        )

    updated = db.categories.find_one({'_id': ObjectId(category_id)})
    return serialize_doc(updated), None


def delete_category(category_id):
    """Delete a category. Books in this category will lose their category reference."""
    db = get_db()

    try:
        category = db.categories.find_one({'_id': ObjectId(category_id)})
    except Exception:
        return 'Invalid category ID'

    if not category:
        return 'Category not found'

    # Unset category_id from books that reference this category
    db.books.update_many(
        {'category_id': ObjectId(category_id)},
        {'$unset': {'category_id': ''}}
    )

    db.categories.delete_one({'_id': ObjectId(category_id)})
    return None

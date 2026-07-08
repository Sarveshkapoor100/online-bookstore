"""
Authentication service.
Handles user registration, login, and profile management.
"""
import bcrypt
from bson import ObjectId
from flask_jwt_extended import create_access_token

from ..extensions import get_db
from ..utils.helpers import serialize_doc, utc_now


def register_user(data):
    """Register a new user."""
    db = get_db()

    # Check if email already exists
    if db.users.find_one({'email': data['email'].lower()}):
        return None, 'Email already registered'

    # Hash password
    hashed = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())

    user_doc = {
        'name': data['name'],
        'email': data['email'].lower(),
        'password': hashed,
        'role': 'user',
        'phone': data.get('phone', ''),
        'address': {},
        'created_at': utc_now(),
        'updated_at': utc_now(),
    }

    result = db.users.insert_one(user_doc)
    user_doc['_id'] = result.inserted_id

    # Generate JWT token
    token = create_access_token(identity=str(result.inserted_id))

    user_response = serialize_doc({
        '_id': user_doc['_id'],
        'name': user_doc['name'],
        'email': user_doc['email'],
        'role': user_doc['role'],
    })

    return {'user': user_response, 'token': token}, None


def login_user(data):
    """Authenticate a user and return JWT token."""
    db = get_db()

    user = db.users.find_one({'email': data['email'].lower()})
    if not user:
        return None, 'Invalid email or password'

    if not bcrypt.checkpw(data['password'].encode('utf-8'), user['password']):
        return None, 'Invalid email or password'

    # Generate JWT token
    token = create_access_token(identity=str(user['_id']))

    user_response = serialize_doc({
        '_id': user['_id'],
        'name': user['name'],
        'email': user['email'],
        'role': user['role'],
    })

    return {'user': user_response, 'token': token}, None


def get_user_profile(user_id):
    """Get user profile by ID."""
    db = get_db()
    user = db.users.find_one(
        {'_id': ObjectId(user_id)},
        {'password': 0}  # Exclude password
    )
    if not user:
        return None, 'User not found'
    return serialize_doc(user), None


def update_user_profile(user_id, data):
    """Update user profile."""
    db = get_db()

    update_fields = {'updated_at': utc_now()}
    if 'name' in data:
        update_fields['name'] = data['name']
    if 'phone' in data:
        update_fields['phone'] = data['phone']
    if 'address' in data:
        update_fields['address'] = data['address']

    db.users.update_one(
        {'_id': ObjectId(user_id)},
        {'$set': update_fields}
    )

    user = db.users.find_one({'_id': ObjectId(user_id)}, {'password': 0})
    return serialize_doc(user), None

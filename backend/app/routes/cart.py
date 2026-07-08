"""
Cart routes.
GET    /api/cart              - Get user's cart
POST   /api/cart              - Add item to cart
PUT    /api/cart/:book_id     - Update item quantity
DELETE /api/cart/:book_id     - Remove item
DELETE /api/cart              - Clear cart
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from ..models.cart import CartAddSchema, CartUpdateSchema
from ..services.cart_service import (
    get_cart, add_to_cart, update_cart_item, remove_from_cart, clear_cart
)
from ..utils.validators import validate_input

cart_bp = Blueprint('cart', __name__)


@cart_bp.route('', methods=['GET'])
@jwt_required()
def view_cart():
    user_id = get_jwt_identity()
    cart = get_cart(user_id)
    return jsonify({'success': True, 'data': cart}), 200


@cart_bp.route('', methods=['POST'])
@jwt_required()
def add_item():
    user_id = get_jwt_identity()
    data, errors = validate_input(CartAddSchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    cart, error = add_to_cart(user_id, data['book_id'], data['quantity'])
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': cart, 'message': 'Item added to cart'}), 200


@cart_bp.route('/<book_id>', methods=['PUT'])
@jwt_required()
def update_item(book_id):
    user_id = get_jwt_identity()
    data, errors = validate_input(CartUpdateSchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    cart, error = update_cart_item(user_id, book_id, data['quantity'])
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': cart, 'message': 'Cart updated'}), 200


@cart_bp.route('/<book_id>', methods=['DELETE'])
@jwt_required()
def remove_item(book_id):
    user_id = get_jwt_identity()
    cart, error = remove_from_cart(user_id, book_id)
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': cart, 'message': 'Item removed from cart'}), 200


@cart_bp.route('', methods=['DELETE'])
@jwt_required()
def empty_cart():
    user_id = get_jwt_identity()
    clear_cart(user_id)
    return jsonify({'success': True, 'data': {'items': []}, 'message': 'Cart cleared'}), 200

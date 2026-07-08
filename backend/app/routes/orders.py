"""
Order routes.
POST /api/orders         - Place order
GET  /api/orders         - Get user's orders
GET  /api/orders/:id     - Get order details
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from ..models.order import OrderCreateSchema
from ..services.order_service import place_order, get_user_orders, get_order_by_id
from ..utils.validators import validate_input

orders_bp = Blueprint('orders', __name__)


@orders_bp.route('', methods=['POST'])
@jwt_required()
def create_order():
    user_id = get_jwt_identity()
    data, errors = validate_input(OrderCreateSchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    order, error = place_order(user_id, data)
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': order, 'message': 'Order placed successfully'}), 201


@orders_bp.route('', methods=['GET'])
@jwt_required()
def list_orders():
    user_id = get_jwt_identity()
    orders, pagination = get_user_orders(user_id, request.args)
    return jsonify({
        'success': True,
        'data': orders,
        'pagination': pagination,
    }), 200


@orders_bp.route('/<order_id>', methods=['GET'])
@jwt_required()
def get_order(order_id):
    user_id = get_jwt_identity()
    order, error = get_order_by_id(user_id, order_id)
    if error:
        return jsonify({'success': False, 'message': error}), 404

    return jsonify({'success': True, 'data': order}), 200

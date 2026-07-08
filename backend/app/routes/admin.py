"""
Admin routes.
GET /api/admin/dashboard      - Dashboard stats
GET /api/admin/orders          - All orders
PUT /api/admin/orders/:id      - Update order status
"""
from flask import Blueprint, request, jsonify

from ..models.order import OrderStatusUpdateSchema
from ..services.order_service import get_all_orders, update_order_status, get_dashboard_stats
from ..middleware.auth import admin_required
from ..utils.validators import validate_input

admin_bp = Blueprint('admin', __name__)


@admin_bp.route('/dashboard', methods=['GET'])
@admin_required
def dashboard():
    stats = get_dashboard_stats()
    return jsonify({'success': True, 'data': stats}), 200


@admin_bp.route('/orders', methods=['GET'])
@admin_required
def list_all_orders():
    orders, pagination = get_all_orders(request.args)
    return jsonify({
        'success': True,
        'data': orders,
        'pagination': pagination,
    }), 200


@admin_bp.route('/orders/<order_id>', methods=['PUT'])
@admin_required
def change_order_status(order_id):
    data, errors = validate_input(OrderStatusUpdateSchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    order, error = update_order_status(order_id, data['status'])
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': order, 'message': 'Order status updated'}), 200

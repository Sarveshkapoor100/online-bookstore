"""
Category routes.
GET    /api/categories         - List all categories
POST   /api/categories         - Create category (admin)
PUT    /api/categories/:id     - Update category (admin)
DELETE /api/categories/:id     - Delete category (admin)
"""
from flask import Blueprint, request, jsonify

from ..models.category import CategorySchema
from ..services.category_service import (
    get_all_categories, create_category, update_category, delete_category
)
from ..middleware.auth import admin_required
from ..utils.validators import validate_input

categories_bp = Blueprint('categories', __name__)


@categories_bp.route('', methods=['GET'])
def list_categories():
    categories = get_all_categories()
    return jsonify({'success': True, 'data': categories}), 200


@categories_bp.route('', methods=['POST'])
@admin_required
def add_category():
    data, errors = validate_input(CategorySchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    category, error = create_category(data)
    if error:
        return jsonify({'success': False, 'message': error}), 409

    return jsonify({'success': True, 'data': category, 'message': 'Category created'}), 201


@categories_bp.route('/<category_id>', methods=['PUT'])
@admin_required
def edit_category(category_id):
    data, errors = validate_input(CategorySchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    category, error = update_category(category_id, data)
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': category, 'message': 'Category updated'}), 200


@categories_bp.route('/<category_id>', methods=['DELETE'])
@admin_required
def remove_category(category_id):
    error = delete_category(category_id)
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'message': 'Category deleted'}), 200

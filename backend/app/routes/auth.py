"""
Authentication routes.
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/profile
PUT  /api/auth/profile
"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from ..models.user import UserRegisterSchema, UserLoginSchema, UserUpdateSchema
from ..services.auth_service import register_user, login_user, get_user_profile, update_user_profile
from ..utils.validators import validate_input

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/register', methods=['POST'])
def register():
    data, errors = validate_input(UserRegisterSchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    result, error = register_user(data)
    if error:
        return jsonify({'success': False, 'message': error}), 409

    return jsonify({'success': True, 'data': result, 'message': 'Registration successful'}), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data, errors = validate_input(UserLoginSchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    result, error = login_user(data)
    if error:
        return jsonify({'success': False, 'message': error}), 401

    return jsonify({'success': True, 'data': result, 'message': 'Login successful'}), 200


@auth_bp.route('/profile', methods=['GET'])
@jwt_required()
def profile():
    user_id = get_jwt_identity()
    user, error = get_user_profile(user_id)
    if error:
        return jsonify({'success': False, 'message': error}), 404

    return jsonify({'success': True, 'data': user}), 200


@auth_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    data, errors = validate_input(UserUpdateSchema, request.get_json())
    if errors:
        return jsonify({'success': False, 'message': 'Validation failed', 'errors': errors}), 400

    user, error = update_user_profile(user_id, data)
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': user, 'message': 'Profile updated'}), 200

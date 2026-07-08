"""
Book routes.
GET    /api/books         - List books (paginated, filtered, sorted)
GET    /api/books/:id     - Get book details
POST   /api/books         - Add book (admin)
PUT    /api/books/:id     - Update book (admin)
DELETE /api/books/:id     - Delete book (admin)
"""
from flask import Blueprint, request, jsonify

from ..services.book_service import get_books, get_book_by_id, create_book, update_book, delete_book
from ..middleware.auth import admin_required

books_bp = Blueprint('books', __name__)


@books_bp.route('', methods=['GET'])
def list_books():
    books, pagination = get_books(request.args)
    return jsonify({
        'success': True,
        'data': books,
        'pagination': pagination,
    }), 200


@books_bp.route('/<book_id>', methods=['GET'])
def get_book(book_id):
    book, error = get_book_by_id(book_id)
    if error:
        return jsonify({'success': False, 'message': error}), 404
    return jsonify({'success': True, 'data': book}), 200


@books_bp.route('', methods=['POST'])
@admin_required
def add_book():
    data = request.form.to_dict()
    cover_file = request.files.get('cover_image')

    # Basic validation
    required = ['title', 'author', 'publisher', 'isbn', 'category_id', 'description', 'price', 'stock']
    for field in required:
        if not data.get(field):
            return jsonify({'success': False, 'message': f'{field} is required'}), 400

    book, error = create_book(data, cover_file)
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': book, 'message': 'Book added successfully'}), 201


@books_bp.route('/<book_id>', methods=['PUT'])
@admin_required
def edit_book(book_id):
    data = request.form.to_dict()
    cover_file = request.files.get('cover_image')

    book, error = update_book(book_id, data, cover_file)
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'data': book, 'message': 'Book updated successfully'}), 200


@books_bp.route('/<book_id>', methods=['DELETE'])
@admin_required
def remove_book(book_id):
    error = delete_book(book_id)
    if error:
        return jsonify({'success': False, 'message': error}), 400

    return jsonify({'success': True, 'message': 'Book deleted successfully'}), 200

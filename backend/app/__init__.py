"""
Flask Application Factory.
Creates and configures the Flask app instance.
"""
import os
from flask import Flask
from flask_cors import CORS

from .config import config_by_name
from .extensions import init_mongo, init_cloudinary, jwt


def create_app(config_name=None):
    """Create and configure the Flask application."""
    if config_name is None:
        config_name = os.getenv('FLASK_ENV', 'development')

    app = Flask(__name__)
    app.config.from_object(config_by_name[config_name])

    # Initialize CORS
    CORS(app, resources={
        r"/api/*": {
            "origins": [app.config['FRONTEND_URL']],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"],
        }
    })

    # Initialize extensions
    jwt.init_app(app)
    init_mongo(app)
    init_cloudinary(app)

    # Register blueprints
    _register_blueprints(app)

    # Register error handlers
    _register_error_handlers(app)

    @app.route('/api/health')
    def health_check():
        return {'success': True, 'message': 'BookNest API is running!'}, 200

    return app


def _register_blueprints(app):
    """Register all route blueprints."""
    from .routes.auth import auth_bp
    from .routes.books import books_bp
    from .routes.categories import categories_bp
    from .routes.cart import cart_bp
    from .routes.orders import orders_bp
    from .routes.admin import admin_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(books_bp, url_prefix='/api/books')
    app.register_blueprint(categories_bp, url_prefix='/api/categories')
    app.register_blueprint(cart_bp, url_prefix='/api/cart')
    app.register_blueprint(orders_bp, url_prefix='/api/orders')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')


def _register_error_handlers(app):
    """Register global error handlers."""

    @app.errorhandler(400)
    def bad_request(e):
        return {'success': False, 'message': str(e.description)}, 400

    @app.errorhandler(401)
    def unauthorized(e):
        return {'success': False, 'message': 'Unauthorized'}, 401

    @app.errorhandler(403)
    def forbidden(e):
        return {'success': False, 'message': 'Forbidden'}, 403

    @app.errorhandler(404)
    def not_found(e):
        return {'success': False, 'message': 'Resource not found'}, 404

    @app.errorhandler(500)
    def internal_error(e):
        return {'success': False, 'message': 'Internal server error'}, 500

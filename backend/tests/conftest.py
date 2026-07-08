"""
Test fixtures and configuration.
Patches MongoClient to use mongomock in testing.
"""
import pytest
from unittest.mock import patch
import mongomock

# Mock the MongoClient at the start of all tests
# This ensures that no real connections are made to MongoDB during tests.
mongo_patcher = patch('app.extensions.MongoClient', new=mongomock.MongoClient)
mongo_patcher.start()

from app import create_app
from app.extensions import get_db


@pytest.fixture(scope='session', autouse=True)
def setup_mocks():
    """Start global mock patchers for tests."""
    # We started it imports-wise above to catch initializations
    yield
    mongo_patcher.stop()


@pytest.fixture
def app():
    """Create application for testing."""
    app = create_app('testing')
    yield app


@pytest.fixture
def client(app):
    """Create a test client."""
    return app.test_client()


@pytest.fixture
def db(app):
    """Get test database and clean up after tests."""
    with app.app_context():
        database = get_db()
        yield database
        # Cleanup: drop all collections in the mock database
        for col_name in database.list_collection_names():
            database[col_name].drop()


@pytest.fixture
def auth_headers(client, db):
    """Register a user and return auth headers."""
    res = client.post('/api/auth/register', json={
        'name': 'Test User',
        'email': 'test@example.com',
        'password': 'password123',
    })
    token = res.get_json()['data']['token']
    return {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}


@pytest.fixture
def admin_headers(client, db):
    """Create an admin user and return auth headers."""
    # Register user
    client.post('/api/auth/register', json={
        'name': 'Admin User',
        'email': 'admin@example.com',
        'password': 'admin123',
    })
    # Manually set role to admin
    db.users.update_one(
        {'email': 'admin@example.com'},
        {'$set': {'role': 'admin'}}
    )
    # Login
    res = client.post('/api/auth/login', json={
        'email': 'admin@example.com',
        'password': 'admin123',
    })
    token = res.get_json()['data']['token']
    return {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}

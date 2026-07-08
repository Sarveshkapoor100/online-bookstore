"""
Tests for authentication endpoints.
"""


class TestAuthRegister:
    def test_register_success(self, client, db):
        res = client.post('/api/auth/register', json={
            'name': 'John Doe',
            'email': 'john@example.com',
            'password': 'securepass123',
        })
        data = res.get_json()
        assert res.status_code == 201
        assert data['success'] is True
        assert 'token' in data['data']
        assert data['data']['user']['email'] == 'john@example.com'
        assert data['data']['user']['role'] == 'user'

    def test_register_duplicate_email(self, client, db):
        client.post('/api/auth/register', json={
            'name': 'User 1',
            'email': 'dup@example.com',
            'password': 'password123',
        })
        res = client.post('/api/auth/register', json={
            'name': 'User 2',
            'email': 'dup@example.com',
            'password': 'password456',
        })
        assert res.status_code == 409

    def test_register_missing_fields(self, client, db):
        res = client.post('/api/auth/register', json={'email': 'only@email.com'})
        assert res.status_code == 400

    def test_register_invalid_email(self, client, db):
        res = client.post('/api/auth/register', json={
            'name': 'User',
            'email': 'not-an-email',
            'password': 'password123',
        })
        assert res.status_code == 400


class TestAuthLogin:
    def test_login_success(self, client, db):
        # Register first
        client.post('/api/auth/register', json={
            'name': 'Login User',
            'email': 'login@example.com',
            'password': 'mypassword',
        })
        res = client.post('/api/auth/login', json={
            'email': 'login@example.com',
            'password': 'mypassword',
        })
        data = res.get_json()
        assert res.status_code == 200
        assert data['success'] is True
        assert 'token' in data['data']

    def test_login_wrong_password(self, client, db):
        client.post('/api/auth/register', json={
            'name': 'User',
            'email': 'wrong@example.com',
            'password': 'correctpass',
        })
        res = client.post('/api/auth/login', json={
            'email': 'wrong@example.com',
            'password': 'wrongpass',
        })
        assert res.status_code == 401

    def test_login_nonexistent_user(self, client, db):
        res = client.post('/api/auth/login', json={
            'email': 'nonexistent@example.com',
            'password': 'password123',
        })
        assert res.status_code == 401


class TestAuthProfile:
    def test_get_profile(self, client, auth_headers):
        res = client.get('/api/auth/profile', headers=auth_headers)
        data = res.get_json()
        assert res.status_code == 200
        assert data['data']['email'] == 'test@example.com'

    def test_get_profile_unauthorized(self, client):
        res = client.get('/api/auth/profile')
        assert res.status_code == 401

    def test_update_profile(self, client, auth_headers):
        res = client.put('/api/auth/profile', headers=auth_headers, json={
            'name': 'Updated Name',
            'phone': '9876543210',
        })
        data = res.get_json()
        assert res.status_code == 200
        assert data['data']['name'] == 'Updated Name'

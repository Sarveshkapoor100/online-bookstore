"""
Tests for book and category endpoints.
"""
from bson import ObjectId


def _create_category(client, admin_headers, name='Fiction'):
    res = client.post('/api/categories', headers=admin_headers, json={
        'name': name,
        'description': f'{name} books',
    })
    return res.get_json()['data']['_id']


class TestCategories:
    def test_create_category(self, client, admin_headers):
        res = client.post('/api/categories', headers=admin_headers, json={
            'name': 'Technology',
            'description': 'Tech books',
        })
        assert res.status_code == 201
        assert res.get_json()['data']['name'] == 'Technology'

    def test_list_categories(self, client, admin_headers):
        _create_category(client, admin_headers, 'Science')
        res = client.get('/api/categories')
        assert res.status_code == 200
        assert len(res.get_json()['data']) >= 1

    def test_create_category_unauthorized(self, client, auth_headers):
        res = client.post('/api/categories', headers=auth_headers, json={
            'name': 'Forbidden',
        })
        assert res.status_code == 403

    def test_delete_category(self, client, admin_headers):
        cat_id = _create_category(client, admin_headers, 'ToDelete')
        res = client.delete(f'/api/categories/{cat_id}', headers=admin_headers)
        assert res.status_code == 200


class TestBooks:
    def test_create_book(self, client, admin_headers):
        cat_id = _create_category(client, admin_headers)
        res = client.post('/api/books', headers=admin_headers,
                          data={
                              'title': 'Test Book',
                              'author': 'Author',
                              'publisher': 'Publisher',
                              'isbn': '1234567890',
                              'category_id': cat_id,
                              'description': 'A test book description',
                              'price': '299',
                              'stock': '10',
                          },
                          content_type='multipart/form-data')
        assert res.status_code == 201
        assert res.get_json()['data']['title'] == 'Test Book'

    def test_list_books(self, client, admin_headers):
        cat_id = _create_category(client, admin_headers, 'ListCat')
        client.post('/api/books', headers=admin_headers,
                    data={
                        'title': 'List Book',
                        'author': 'Author',
                        'publisher': 'Pub',
                        'isbn': '1111111111',
                        'category_id': cat_id,
                        'description': 'Desc',
                        'price': '100',
                        'stock': '5',
                    },
                    content_type='multipart/form-data')
        res = client.get('/api/books')
        assert res.status_code == 200
        assert len(res.get_json()['data']) >= 1

    def test_get_book_detail(self, client, admin_headers):
        cat_id = _create_category(client, admin_headers, 'DetailCat')
        create_res = client.post('/api/books', headers=admin_headers,
                                 data={
                                     'title': 'Detail Book',
                                     'author': 'Author',
                                     'publisher': 'Pub',
                                     'isbn': '2222222222',
                                     'category_id': cat_id,
                                     'description': 'Detail desc',
                                     'price': '200',
                                     'stock': '3',
                                 },
                                 content_type='multipart/form-data')
        book_id = create_res.get_json()['data']['_id']
        res = client.get(f'/api/books/{book_id}')
        assert res.status_code == 200
        assert res.get_json()['data']['title'] == 'Detail Book'

    def test_get_nonexistent_book(self, client):
        fake_id = str(ObjectId())
        res = client.get(f'/api/books/{fake_id}')
        assert res.status_code == 404

    def test_delete_book(self, client, admin_headers):
        cat_id = _create_category(client, admin_headers, 'DelCat')
        create_res = client.post('/api/books', headers=admin_headers,
                                 data={
                                     'title': 'To Delete',
                                     'author': 'Author',
                                     'publisher': 'Pub',
                                     'isbn': '3333333333',
                                     'category_id': cat_id,
                                     'description': 'Will be deleted',
                                     'price': '150',
                                     'stock': '2',
                                 },
                                 content_type='multipart/form-data')
        book_id = create_res.get_json()['data']['_id']
        res = client.delete(f'/api/books/{book_id}', headers=admin_headers)
        assert res.status_code == 200

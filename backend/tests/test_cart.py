"""
Tests for cart endpoints.
"""
from bson import ObjectId


def _seed_book(client, admin_headers):
    """Helper: create a category and book, return book_id."""
    cat_res = client.post('/api/categories', headers=admin_headers, json={
        'name': f'CartCat-{ObjectId()}',
    })
    cat_id = cat_res.get_json()['data']['_id']

    isbn = str(ObjectId())[:13]
    book_res = client.post('/api/books', headers=admin_headers,
                           data={
                               'title': 'Cart Test Book',
                               'author': 'Author',
                               'publisher': 'Pub',
                               'isbn': isbn,
                               'category_id': cat_id,
                               'description': 'For cart testing',
                               'price': '250',
                               'stock': '10',
                           },
                           content_type='multipart/form-data')
    return book_res.get_json()['data']['_id']


class TestCart:
    def test_get_empty_cart(self, client, auth_headers):
        res = client.get('/api/cart', headers=auth_headers)
        assert res.status_code == 200
        assert len(res.get_json()['data']['items']) == 0

    def test_add_to_cart(self, client, auth_headers, admin_headers):
        book_id = _seed_book(client, admin_headers)
        res = client.post('/api/cart', headers=auth_headers, json={
            'book_id': book_id,
            'quantity': 2,
        })
        assert res.status_code == 200
        assert len(res.get_json()['data']['items']) == 1

    def test_update_cart_quantity(self, client, auth_headers, admin_headers):
        book_id = _seed_book(client, admin_headers)
        client.post('/api/cart', headers=auth_headers, json={
            'book_id': book_id,
            'quantity': 1,
        })
        res = client.put(f'/api/cart/{book_id}', headers=auth_headers, json={
            'quantity': 3,
        })
        assert res.status_code == 200

    def test_remove_from_cart(self, client, auth_headers, admin_headers):
        book_id = _seed_book(client, admin_headers)
        client.post('/api/cart', headers=auth_headers, json={
            'book_id': book_id,
            'quantity': 1,
        })
        res = client.delete(f'/api/cart/{book_id}', headers=auth_headers)
        assert res.status_code == 200

    def test_clear_cart(self, client, auth_headers, admin_headers):
        book_id = _seed_book(client, admin_headers)
        client.post('/api/cart', headers=auth_headers, json={
            'book_id': book_id,
            'quantity': 1,
        })
        res = client.delete('/api/cart', headers=auth_headers)
        assert res.status_code == 200
        assert len(res.get_json()['data']['items']) == 0

    def test_cart_unauthorized(self, client):
        res = client.get('/api/cart')
        assert res.status_code == 401

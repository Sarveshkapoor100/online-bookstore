"""
Tests for order endpoints.
"""
from bson import ObjectId


def _setup_order(client, auth_headers, admin_headers):
    """Helper: seed a book, add to cart, return book_id."""
    cat_res = client.post('/api/categories', headers=admin_headers, json={
        'name': f'OrderCat-{ObjectId()}',
    })
    cat_id = cat_res.get_json()['data']['_id']

    isbn = str(ObjectId())[:13]
    book_res = client.post('/api/books', headers=admin_headers,
                           data={
                               'title': 'Order Test Book',
                               'author': 'Author',
                               'publisher': 'Pub',
                               'isbn': isbn,
                               'category_id': cat_id,
                               'description': 'For order testing',
                               'price': '500',
                               'stock': '20',
                           },
                           content_type='multipart/form-data')
    book_id = book_res.get_json()['data']['_id']

    # Add to cart
    client.post('/api/cart', headers=auth_headers, json={
        'book_id': book_id,
        'quantity': 2,
    })
    return book_id


class TestOrders:
    def test_place_order(self, client, auth_headers, admin_headers):
        _setup_order(client, auth_headers, admin_headers)
        res = client.post('/api/orders', headers=auth_headers, json={
            'shipping_address': {
                'street': '123 Main St',
                'city': 'Mumbai',
                'state': 'Maharashtra',
                'zip_code': '400001',
                'country': 'India',
            },
            'payment_method': 'cod',
        })
        data = res.get_json()
        assert res.status_code == 201
        assert data['data']['status'] == 'pending'
        assert data['data']['total_amount'] == 1000.0

    def test_place_order_empty_cart(self, client, auth_headers):
        res = client.post('/api/orders', headers=auth_headers, json={
            'shipping_address': {'street': '123'},
            'payment_method': 'cod',
        })
        assert res.status_code == 400

    def test_get_order_history(self, client, auth_headers, admin_headers):
        _setup_order(client, auth_headers, admin_headers)
        client.post('/api/orders', headers=auth_headers, json={
            'shipping_address': {'street': '123', 'city': 'Test'},
            'payment_method': 'upi',
        })
        res = client.get('/api/orders', headers=auth_headers)
        assert res.status_code == 200
        assert len(res.get_json()['data']) >= 1

    def test_admin_get_all_orders(self, client, auth_headers, admin_headers):
        _setup_order(client, auth_headers, admin_headers)
        client.post('/api/orders', headers=auth_headers, json={
            'shipping_address': {'street': '456'},
            'payment_method': 'card',
        })
        res = client.get('/api/admin/orders', headers=admin_headers)
        assert res.status_code == 200

    def test_admin_update_order_status(self, client, auth_headers, admin_headers):
        _setup_order(client, auth_headers, admin_headers)
        order_res = client.post('/api/orders', headers=auth_headers, json={
            'shipping_address': {'street': '789'},
            'payment_method': 'cod',
        })
        order_id = order_res.get_json()['data']['_id']
        res = client.put(f'/api/admin/orders/{order_id}', headers=admin_headers, json={
            'status': 'confirmed',
        })
        assert res.status_code == 200
        assert res.get_json()['data']['status'] == 'confirmed'

    def test_admin_dashboard(self, client, admin_headers):
        res = client.get('/api/admin/dashboard', headers=admin_headers)
        assert res.status_code == 200
        data = res.get_json()['data']
        assert 'total_books' in data
        assert 'total_orders' in data
        assert 'total_revenue' in data

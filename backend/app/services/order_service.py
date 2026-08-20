"""
Order service.
Handles order placement, retrieval, and admin management.
"""
from bson import ObjectId

from ..extensions import get_db
from ..utils.helpers import serialize_doc, paginate, utc_now


def place_order(user_id, data):
    """
    Place an order from the user's cart.
    Validates stock, creates order, decrements stock, clears cart.
    """
    db = get_db()

    # Get user's cart
    cart = db.cart.find_one({'user_id': ObjectId(user_id)})
    if not cart or not cart.get('items') or len(cart['items']) == 0:
        return None, 'Your cart is empty'

    # Validate stock and build order items with price snapshots
    order_items = []
    total_amount = 0

    for item in cart['items']:
        book = db.books.find_one({'_id': item['book_id']})
        if not book:
            return None, f'Book not found in your cart'
        if book['stock'] < item['quantity']:
            return None, f'"{book["title"]}" has only {book["stock"]} copies available'

        order_items.append({
            'book_id': item['book_id'],
            'title': book['title'],
            'author': book['author'],
            'price': book['price'],
            'quantity': item['quantity'],
            'cover_image_url': book.get('cover_image_url', ''),
        })
        total_amount += book['price'] * item['quantity']

    # Create order document
    order_doc = {
        'user_id': ObjectId(user_id),
        'items': order_items,
        'total_amount': round(total_amount, 2),
        'status': 'pending',
        'shipping_address': data['shipping_address'],
        'payment_method': data['payment_method'],
        'created_at': utc_now(),
        'updated_at': utc_now(),
    }

    result = db.orders.insert_one(order_doc)

    # Decrement stock for each book
    for item in cart['items']:
        db.books.update_one(
            {'_id': item['book_id']},
            {'$inc': {'stock': -item['quantity']}}
        )

    # Clear the cart
    db.cart.update_one(
        {'user_id': ObjectId(user_id)},
        {'$set': {'items': [], 'updated_at': utc_now()}}
    )

    order_doc['_id'] = result.inserted_id
    return serialize_doc(order_doc), None


def get_user_orders(user_id, params):
    """Get paginated orders for a specific user."""
    db = get_db()

    page = int(params.get('page', 1))
    limit = int(params.get('limit', 10))
    skip = (page - 1) * limit

    query = {'user_id': ObjectId(user_id)}
    total = db.orders.count_documents(query)

    orders = list(
        db.orders.find(query)
        .sort('created_at', -1)
        .skip(skip)
        .limit(limit)
    )

    pagination_info = paginate(orders, page, limit, total)
    return serialize_doc(orders), pagination_info


def get_order_by_id(user_id, order_id):
    """Get a specific order for a user."""
    db = get_db()

    try:
        order = db.orders.find_one({
            '_id': ObjectId(order_id),
            'user_id': ObjectId(user_id),
        })
    except Exception:
        return None, 'Invalid order ID'

    if not order:
        return None, 'Order not found'

    return serialize_doc(order), None


def get_all_orders(params):
    """Admin: Get all orders with optional status filter."""
    db = get_db()

    page = int(params.get('page', 1))
    limit = int(params.get('limit', 10))
    skip = (page - 1) * limit

    query = {}
    status = params.get('status')
    if status:
        query['status'] = status

    total = db.orders.count_documents(query)

    orders_cursor = db.orders.find(query).sort('created_at', -1).skip(skip).limit(limit)

    orders = []
    for order in orders_cursor:
        # Populate user name
        user = db.users.find_one({'_id': order['user_id']}, {'name': 1, 'email': 1})
        order['user'] = serialize_doc(user) if user else None
        orders.append(serialize_doc(order))

    pagination_info = paginate(orders, page, limit, total)
    return orders, pagination_info


def update_order_status(order_id, new_status):
    """Admin: Update the status of an order."""
    db = get_db()

    try:
        order = db.orders.find_one({'_id': ObjectId(order_id)})
    except Exception:
        return None, 'Invalid order ID'

    if not order:
        return None, 'Order not found'

    db.orders.update_one(
        {'_id': ObjectId(order_id)},
        {'$set': {'status': new_status, 'updated_at': utc_now()}}
    )

    updated = db.orders.find_one({'_id': ObjectId(order_id)})
    return serialize_doc(updated), None


def get_dashboard_stats():
    """Admin: Get dashboard statistics."""
    db = get_db()

    total_books = db.books.count_documents({})
    total_users = db.users.count_documents({'role': 'user'})
    total_orders = db.orders.count_documents({})

    # Calculate total revenue
    revenue_pipeline = [
        {'$group': {'_id': None, 'total': {'$sum': '$total_amount'}}}
    ]
    revenue_result = list(db.orders.aggregate(revenue_pipeline))
    total_revenue = revenue_result[0]['total'] if revenue_result else 0

    # Order status counts
    status_pipeline = [
        {'$group': {'_id': '$status', 'count': {'$sum': 1}}}
    ]
    status_results = list(db.orders.aggregate(status_pipeline))
    order_status_counts = {s['_id']: s['count'] for s in status_results}

    # Recent orders (last 5)
    recent_orders_cursor = db.orders.find().sort('created_at', -1).limit(5)
    recent_orders = []
    for order in recent_orders_cursor:
        user = db.users.find_one({'_id': order['user_id']}, {'name': 1, 'email': 1})
        order['user'] = serialize_doc(user) if user else None
        recent_orders.append(serialize_doc(order))

    # Stock alerts: books with low or zero stock
    low_stock_books = list(
        db.books.find(
            {'stock': {'$lte': 5}},
            {'title': 1, 'author': 1, 'stock': 1, 'cover_image_url': 1}
        ).sort('stock', 1)
    )
    stock_alerts = []
    for book in low_stock_books:
        stock_alerts.append({
            **serialize_doc(book),
            'alert_type': 'out_of_stock' if book['stock'] == 0 else 'low_stock'
        })

    return {
        'total_books': total_books,
        'total_users': total_users,
        'total_orders': total_orders,
        'total_revenue': round(total_revenue, 2),
        'order_status_counts': order_status_counts,
        'recent_orders': recent_orders,
        'stock_alerts': stock_alerts,
    }

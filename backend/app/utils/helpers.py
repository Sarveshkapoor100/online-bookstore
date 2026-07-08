"""
General helper utilities.
"""
from bson import ObjectId
from datetime import datetime, timezone


def serialize_doc(doc):
    """
    Convert a MongoDB document to a JSON-serializable dict.
    Converts ObjectId to string and handles nested ObjectIds.
    """
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize_doc(d) for d in doc]

    result = {}
    for key, value in doc.items():
        if isinstance(value, ObjectId):
            result[key] = str(value)
        elif isinstance(value, datetime):
            result[key] = value.isoformat()
        elif isinstance(value, dict):
            result[key] = serialize_doc(value)
        elif isinstance(value, list):
            result[key] = [
                serialize_doc(item) if isinstance(item, dict) else
                str(item) if isinstance(item, ObjectId) else item
                for item in value
            ]
        else:
            result[key] = value
    return result


def paginate(query_result, page, limit, total):
    """
    Build pagination metadata.
    """
    pages = max(1, -(-total // limit))  # Ceiling division
    return {
        'page': page,
        'limit': limit,
        'total': total,
        'pages': pages,
    }


def utc_now():
    """Get current UTC datetime."""
    return datetime.now(timezone.utc)

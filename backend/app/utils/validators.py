"""
Input validation helpers.
"""
from marshmallow import ValidationError


def validate_input(schema_class, data):
    """
    Validate input data against a Marshmallow schema.
    Returns (validated_data, None) on success or (None, errors) on failure.
    """
    schema = schema_class()
    try:
        validated = schema.load(data)
        return validated, None
    except ValidationError as e:
        return None, e.messages

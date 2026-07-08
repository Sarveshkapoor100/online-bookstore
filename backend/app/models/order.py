"""
Order model validation schema.
"""
from marshmallow import Schema, fields, validate


class OrderCreateSchema(Schema):
    shipping_address = fields.Dict(required=True)
    payment_method = fields.Str(
        required=True,
        validate=validate.OneOf(['cod', 'card', 'upi'])
    )


class OrderStatusUpdateSchema(Schema):
    status = fields.Str(
        required=True,
        validate=validate.OneOf(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])
    )

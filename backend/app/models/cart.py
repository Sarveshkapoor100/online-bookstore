"""
Cart model validation schema.
"""
from marshmallow import Schema, fields, validate


class CartAddSchema(Schema):
    book_id = fields.Str(required=True)
    quantity = fields.Int(required=True, validate=validate.Range(min=1))


class CartUpdateSchema(Schema):
    quantity = fields.Int(required=True, validate=validate.Range(min=1))

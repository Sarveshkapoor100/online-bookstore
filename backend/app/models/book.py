"""
Book model validation schema.
"""
from marshmallow import Schema, fields, validate


class BookSchema(Schema):
    title = fields.Str(required=True, validate=validate.Length(min=1, max=200))
    author = fields.Str(required=True, validate=validate.Length(min=1, max=100))
    publisher = fields.Str(required=True, validate=validate.Length(min=1, max=100))
    isbn = fields.Str(required=True, validate=validate.Length(min=10, max=13))
    category_id = fields.Str(required=True)
    description = fields.Str(required=True, validate=validate.Length(min=1, max=2000))
    price = fields.Float(required=True, validate=validate.Range(min=0.01))
    stock = fields.Int(required=True, validate=validate.Range(min=0))


class BookUpdateSchema(Schema):
    title = fields.Str(validate=validate.Length(min=1, max=200))
    author = fields.Str(validate=validate.Length(min=1, max=100))
    publisher = fields.Str(validate=validate.Length(min=1, max=100))
    isbn = fields.Str(validate=validate.Length(min=10, max=13))
    category_id = fields.Str()
    description = fields.Str(validate=validate.Length(min=1, max=2000))
    price = fields.Float(validate=validate.Range(min=0.01))
    stock = fields.Int(validate=validate.Range(min=0))

"""
Category model validation schema.
"""
from marshmallow import Schema, fields, validate


class CategorySchema(Schema):
    name = fields.Str(required=True, validate=validate.Length(min=2, max=50))
    description = fields.Str(validate=validate.Length(max=200))

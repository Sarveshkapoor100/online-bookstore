"""
Cloudinary service.
Handles image upload and deletion.
"""
import cloudinary.uploader


def upload_image(file, folder='bookstore/covers'):
    """
    Upload an image to Cloudinary.
    Returns the secure URL of the uploaded image.
    """
    try:
        result = cloudinary.uploader.upload(
            file,
            folder=folder,
            resource_type='image',
            allowed_formats=['jpg', 'jpeg', 'png', 'webp'],
            transformation=[
                {'width': 400, 'height': 600, 'crop': 'fill', 'gravity': 'center'},
                {'quality': 'auto', 'fetch_format': 'auto'},
            ]
        )
        return result.get('secure_url'), None
    except Exception as e:
        return None, f'Image upload failed: {str(e)}'


def delete_image(image_url):
    """
    Delete an image from Cloudinary by its URL.
    Extracts the public_id from the URL.
    """
    try:
        if not image_url or 'cloudinary' not in image_url:
            return

        # Extract public_id from URL
        # URL format: https://res.cloudinary.com/<cloud>/image/upload/v123/folder/filename.ext
        parts = image_url.split('/upload/')
        if len(parts) > 1:
            public_id = parts[1].rsplit('.', 1)[0]  # Remove extension
            # Remove version number if present
            if public_id.startswith('v') and '/' in public_id:
                public_id = public_id.split('/', 1)[1]
            cloudinary.uploader.destroy(public_id)
    except Exception:
        pass  # Non-critical — log in production

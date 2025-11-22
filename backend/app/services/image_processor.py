from PIL import Image, ImageEnhance, ImageFilter
import io
import numpy as np


def apply_brightness(image_data: bytes, value: int) -> bytes:
    """Apply brightness adjustment (-100 to +100)"""
    img = Image.open(io.BytesIO(image_data))
    enhancer = ImageEnhance.Brightness(img)
    factor = 1.0 + (value / 100.0)
    enhanced = enhancer.enhance(factor)
    
    output = io.BytesIO()
    enhanced.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_contrast(image_data: bytes, value: int) -> bytes:
    """Apply contrast adjustment (-100 to +100)"""
    img = Image.open(io.BytesIO(image_data))
    enhancer = ImageEnhance.Contrast(img)
    factor = 1.0 + (value / 100.0)
    enhanced = enhancer.enhance(factor)
    
    output = io.BytesIO()
    enhanced.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_saturation(image_data: bytes, value: int) -> bytes:
    """Apply saturation adjustment (-100 to +100)"""
    img = Image.open(io.BytesIO(image_data))
    enhancer = ImageEnhance.Color(img)
    factor = 1.0 + (value / 100.0)
    enhanced = enhancer.enhance(factor)
    
    output = io.BytesIO()
    enhanced.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_sharpness(image_data: bytes, value: int) -> bytes:
    """Apply sharpness adjustment (-100 to +100)"""
    img = Image.open(io.BytesIO(image_data))
    enhancer = ImageEnhance.Sharpness(img)
    factor = 1.0 + (value / 100.0)
    enhanced = enhancer.enhance(factor)
    
    output = io.BytesIO()
    enhanced.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_exposure(image_data: bytes, value: float) -> bytes:
    """Apply exposure adjustment (-2.0 to +2.0)"""
    img = Image.open(io.BytesIO(image_data))
    # Convert to numpy array for exposure adjustment
    img_array = np.array(img, dtype=np.float32)
    img_array = img_array * (2 ** value)
    img_array = np.clip(img_array, 0, 255).astype(np.uint8)
    enhanced = Image.fromarray(img_array)
    
    output = io.BytesIO()
    enhanced.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_highlights_shadows(image_data: bytes, highlights: int, shadows: int) -> bytes:
    """Apply highlights and shadows adjustment"""
    img = Image.open(io.BytesIO(image_data))
    img_array = np.array(img, dtype=np.float32)
    
    # Simple highlights/shadows adjustment
    if highlights != 0:
        mask = img_array > 128
        img_array[mask] = np.clip(img_array[mask] + (highlights / 100.0 * 50), 0, 255)
    
    if shadows != 0:
        mask = img_array < 128
        img_array[mask] = np.clip(img_array[mask] + (shadows / 100.0 * 50), 0, 255)
    
    enhanced = Image.fromarray(img_array.astype(np.uint8))
    
    output = io.BytesIO()
    enhanced.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_blur(image_data: bytes, radius: int = 5) -> bytes:
    """Apply Gaussian blur"""
    img = Image.open(io.BytesIO(image_data))
    blurred = img.filter(ImageFilter.GaussianBlur(radius=radius))
    
    output = io.BytesIO()
    blurred.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_black_white(image_data: bytes) -> bytes:
    """Convert image to black and white"""
    img = Image.open(io.BytesIO(image_data))
    bw = img.convert('L').convert('RGB')
    
    output = io.BytesIO()
    bw.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_sepia(image_data: bytes) -> bytes:
    """Apply sepia filter"""
    img = Image.open(io.BytesIO(image_data))
    img_array = np.array(img, dtype=np.float32)
    
    # Sepia matrix
    sepia_matrix = np.array([
        [0.393, 0.769, 0.189],
        [0.349, 0.686, 0.168],
        [0.272, 0.534, 0.131]
    ])
    
    sepia = img_array.dot(sepia_matrix.T)
    sepia = np.clip(sepia, 0, 255).astype(np.uint8)
    sepia_img = Image.fromarray(sepia)
    
    output = io.BytesIO()
    sepia_img.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_vintage(image_data: bytes) -> bytes:
    """Apply vintage filter"""
    img = Image.open(io.BytesIO(image_data))
    # Apply slight desaturation and warm tone
    enhancer = ImageEnhance.Color(img)
    img = enhancer.enhance(0.8)
    
    img_array = np.array(img, dtype=np.float32)
    # Add warm tone
    img_array[:, :, 0] = np.clip(img_array[:, :, 0] * 1.1, 0, 255)  # Red
    img_array[:, :, 2] = np.clip(img_array[:, :, 2] * 0.9, 0, 255)  # Blue
    
    vintage = Image.fromarray(img_array.astype(np.uint8))
    
    output = io.BytesIO()
    vintage.save(output, format=img.format or 'PNG')
    return output.getvalue()


def rotate_image(image_data: bytes, angle: float) -> bytes:
    """Rotate image by angle in degrees"""
    img = Image.open(io.BytesIO(image_data))
    rotated = img.rotate(-angle, expand=True, fillcolor=(255, 255, 255))
    
    output = io.BytesIO()
    rotated.save(output, format=img.format or 'PNG')
    return output.getvalue()


def flip_image(image_data: bytes, direction: str) -> bytes:
    """Flip image horizontally or vertically"""
    img = Image.open(io.BytesIO(image_data))
    if direction == "horizontal":
        flipped = img.transpose(Image.FLIP_LEFT_RIGHT)
    else:
        flipped = img.transpose(Image.FLIP_TOP_BOTTOM)
    
    output = io.BytesIO()
    flipped.save(output, format=img.format or 'PNG')
    return output.getvalue()


def crop_image(image_data: bytes, x: int, y: int, width: int, height: int) -> bytes:
    """Crop image"""
    img = Image.open(io.BytesIO(image_data))
    cropped = img.crop((x, y, x + width, y + height))
    
    output = io.BytesIO()
    cropped.save(output, format=img.format or 'PNG')
    return output.getvalue()


def resize_image(image_data: bytes, width: int, height: int, maintain_aspect: bool = True) -> bytes:
    """Resize image"""
    img = Image.open(io.BytesIO(image_data))
    if maintain_aspect:
        img.thumbnail((width, height), Image.Resampling.LANCZOS)
    else:
        img = img.resize((width, height), Image.Resampling.LANCZOS)
    
    output = io.BytesIO()
    img.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_temperature(image_data: bytes, value: int) -> bytes:
    """Apply temperature adjustment (-100 to +100, negative = cool/blue, positive = warm/orange)"""
    img = Image.open(io.BytesIO(image_data))
    
    # Convert to RGB if needed
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Convert to numpy array for processing
    import numpy as np
    arr = np.array(img, dtype=np.float32)
    
    # Temperature adjustment: positive = warmer (add orange), negative = cooler (add blue)
    if value > 0:
        # Warmer: increase red and green channels
        arr[:, :, 0] = np.clip(arr[:, :, 0] + (value * 2.55), 0, 255)  # Red
        arr[:, :, 1] = np.clip(arr[:, :, 1] + (value * 1.27), 0, 255)  # Green
    elif value < 0:
        # Cooler: increase blue channel
        arr[:, :, 2] = np.clip(arr[:, :, 2] + (abs(value) * 2.55), 0, 255)  # Blue
    
    # Convert back to Image
    result = Image.fromarray(arr.astype(np.uint8))
    
    output = io.BytesIO()
    result.save(output, format=img.format or 'PNG')
    return output.getvalue()


def apply_tint(image_data: bytes, value: int) -> bytes:
    """Apply tint adjustment (-100 to +100, negative = green, positive = magenta)"""
    img = Image.open(io.BytesIO(image_data))
    
    # Convert to RGB if needed
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Convert to numpy array for processing
    import numpy as np
    arr = np.array(img, dtype=np.float32)
    
    # Tint adjustment: positive = magenta (increase red/blue), negative = green (increase green)
    if value > 0:
        # Magenta: increase red and blue channels
        arr[:, :, 0] = np.clip(arr[:, :, 0] + (value * 2.55), 0, 255)  # Red
        arr[:, :, 2] = np.clip(arr[:, :, 2] + (value * 2.55), 0, 255)  # Blue
    elif value < 0:
        # Green: increase green channel
        arr[:, :, 1] = np.clip(arr[:, :, 1] + (abs(value) * 2.55), 0, 255)  # Green
    
    # Convert back to Image
    result = Image.fromarray(arr.astype(np.uint8))
    
    output = io.BytesIO()
    result.save(output, format=img.format or 'PNG')
    return output.getvalue()


def auto_enhance(image_data: bytes) -> bytes:
    """Auto enhance image (auto brightness and contrast)"""
    img = Image.open(io.BytesIO(image_data))
    original_mode = img.mode
    
    # Convert RGBA to RGB for processing (autocontrast doesn't support RGBA)
    if img.mode == 'RGBA':
        # Create RGB version for processing
        rgb_img = Image.new('RGB', img.size, (255, 255, 255))
        rgb_img.paste(img, mask=img.split()[3])  # Use alpha channel as mask
        img = rgb_img
    elif img.mode not in ('RGB', 'L'):
        # Convert other modes to RGB
        img = img.convert('RGB')
    
    # Auto contrast
    from PIL import ImageOps
    img = ImageOps.autocontrast(img)
    
    # Slight brightness boost
    enhancer = ImageEnhance.Brightness(img)
    img = enhancer.enhance(1.1)
    
    # Slight saturation boost (only for RGB)
    if img.mode == 'RGB':
        enhancer = ImageEnhance.Color(img)
        img = enhancer.enhance(1.1)
    
    # Convert back to original mode if it was RGBA
    if original_mode == 'RGBA':
        # Convert RGB back to RGBA
        rgba_img = img.convert('RGBA')
        # Preserve original alpha if possible
        original_alpha = Image.open(io.BytesIO(image_data)).split()[3]
        rgba_img.putalpha(original_alpha)
        img = rgba_img
    elif original_mode != img.mode:
        # Try to convert back to original mode
        try:
            img = img.convert(original_mode)
        except:
            pass  # Keep current mode if conversion fails
    
    output = io.BytesIO()
    # Determine format based on original or default to PNG
    format = 'PNG' if original_mode == 'RGBA' else (img.format or 'PNG')
    img.save(output, format=format)
    return output.getvalue()


import cv2
import numpy as np
from PIL import Image
import io


def remove_background(image_data: bytes) -> bytes:
    """Remove background using OpenCV grabcut algorithm"""
    img = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)
    
    # Create mask
    mask = np.zeros(img.shape[:2], np.uint8)
    bgd_model = np.zeros((1, 65), np.float64)
    fgd_model = np.zeros((1, 65), np.float64)
    
    # Define rectangle for foreground (use image center)
    h, w = img.shape[:2]
    rect = (int(w * 0.1), int(h * 0.1), int(w * 0.8), int(h * 0.8))
    
    cv2.grabCut(img, mask, rect, bgd_model, fgd_model, 5, cv2.GC_INIT_WITH_RECT)
    
    # Create mask where 2 and 0 are put to 0, and 1 and 3 are put to 1
    mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
    
    # Create alpha channel
    result = img * mask2[:, :, np.newaxis]
    
    # Convert to RGBA
    result_rgba = cv2.cvtColor(result, cv2.COLOR_BGR2BGRA)
    result_rgba[:, :, 3] = mask2 * 255
    
    # Convert to PIL Image
    result_pil = Image.fromarray(cv2.cvtColor(result_rgba, cv2.COLOR_BGRA2RGBA))
    
    output = io.BytesIO()
    result_pil.save(output, format='PNG')
    return output.getvalue()


def remove_object(image_data: bytes, x: int, y: int, width: int, height: int) -> bytes:
    """Remove object using inpainting"""
    img = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)
    
    # Create mask for the object to remove
    mask = np.zeros(img.shape[:2], np.uint8)
    mask[y:y+height, x:x+width] = 255
    
    # Inpaint
    result = cv2.inpaint(img, mask, 3, cv2.INPAINT_TELEA)
    
    # Convert to PIL Image
    result_pil = Image.fromarray(cv2.cvtColor(result, cv2.COLOR_BGR2RGB))
    
    output = io.BytesIO()
    result_pil.save(output, format='PNG')
    return output.getvalue()


def apply_motion_blur(image_data: bytes, size: int = 15, angle: float = 0) -> bytes:
    """Apply motion blur"""
    img = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)
    
    # Create motion blur kernel
    kernel = np.zeros((size, size))
    kernel[int((size-1)/2), :] = np.ones(size)
    kernel = kernel / size
    
    # Rotate kernel
    M = cv2.getRotationMatrix2D((size/2, size/2), angle, 1)
    kernel = cv2.warpAffine(kernel, M, (size, size))
    
    # Apply blur
    result = cv2.filter2D(img, -1, kernel)
    
    # Convert to PIL Image
    result_pil = Image.fromarray(cv2.cvtColor(result, cv2.COLOR_BGR2RGB))
    
    output = io.BytesIO()
    result_pil.save(output, format='PNG')
    return output.getvalue()


def apply_radial_blur(image_data: bytes, strength: int = 10) -> bytes:
    """Apply radial blur effect"""
    img = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)
    h, w = img.shape[:2]
    center = (w // 2, h // 2)
    
    # Create radial blur
    map_x = np.zeros((h, w), np.float32)
    map_y = np.zeros((h, w), np.float32)
    
    for y in range(h):
        for x in range(w):
            dx = x - center[0]
            dy = y - center[1]
            distance = np.sqrt(dx*dx + dy*dy)
            if distance > 0:
                angle = np.arctan2(dy, dx)
                new_distance = distance + strength
                map_x[y, x] = center[0] + new_distance * np.cos(angle)
                map_y[y, x] = center[1] + new_distance * np.sin(angle)
            else:
                map_x[y, x] = x
                map_y[y, x] = y
    
    result = cv2.remap(img, map_x, map_y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    
    # Convert to PIL Image
    result_pil = Image.fromarray(cv2.cvtColor(result, cv2.COLOR_BGR2RGB))
    
    output = io.BytesIO()
    result_pil.save(output, format='PNG')
    return output.getvalue()


def apply_unsharp_mask(image_data: bytes, radius: int = 1, amount: float = 1.0) -> bytes:
    """Apply unsharp mask for sharpening"""
    img = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)
    
    # Apply Gaussian blur
    blurred = cv2.GaussianBlur(img, (0, 0), radius)
    
    # Create unsharp mask
    sharpened = cv2.addWeighted(img, 1.0 + amount, blurred, -amount, 0)
    
    # Convert to PIL Image
    result_pil = Image.fromarray(cv2.cvtColor(sharpened, cv2.COLOR_BGR2RGB))
    
    output = io.BytesIO()
    result_pil.save(output, format='PNG')
    return output.getvalue()


def reduce_noise(image_data: bytes) -> bytes:
    """Reduce noise in image"""
    img = cv2.imdecode(np.frombuffer(image_data, np.uint8), cv2.IMREAD_COLOR)
    
    # Apply bilateral filter for noise reduction
    result = cv2.bilateralFilter(img, 9, 75, 75)
    
    # Convert to PIL Image
    result_pil = Image.fromarray(cv2.cvtColor(result, cv2.COLOR_BGR2RGB))
    
    output = io.BytesIO()
    result_pil.save(output, format='PNG')
    return output.getvalue()


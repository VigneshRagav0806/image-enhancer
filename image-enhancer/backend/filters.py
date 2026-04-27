"""
Modular filter implementations using OpenCV.
Each filter function accepts a numpy image array and returns the processed array.
"""

import cv2
import numpy as np


def contrast_stretching(image: np.ndarray) -> np.ndarray:
    """Stretch the contrast to the full 0-255 range per channel."""
    result = np.zeros_like(image, dtype=np.float32)
    if len(image.shape) == 3:
        for i in range(image.shape[2]):
            channel = image[:, :, i].astype(np.float32)
            c_min, c_max = channel.min(), channel.max()
            if c_max > c_min:
                result[:, :, i] = (channel - c_min) / (c_max - c_min) * 255.0
            else:
                result[:, :, i] = channel
    else:
        c_min, c_max = image.min(), image.max()
        if c_max > c_min:
            result = (image.astype(np.float32) - c_min) / (c_max - c_min) * 255.0
        else:
            result = image.astype(np.float32)
    return np.clip(result, 0, 255).astype(np.uint8)


def histogram_equalization(image: np.ndarray) -> np.ndarray:
    """Apply histogram equalization (CLAHE on color images for better results)."""
    if len(image.shape) == 3:
        # Convert to YCrCb and equalize only the Y channel
        ycrcb = cv2.cvtColor(image, cv2.COLOR_BGR2YCrCb)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        ycrcb[:, :, 0] = clahe.apply(ycrcb[:, :, 0])
        return cv2.cvtColor(ycrcb, cv2.COLOR_YCrCb2BGR)
    else:
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        return clahe.apply(image)


def gamma_correction(image: np.ndarray, gamma: float = 1.5) -> np.ndarray:
    """Apply gamma correction using a lookup table."""
    inv_gamma = 1.0 / gamma
    table = np.array(
        [((i / 255.0) ** inv_gamma) * 255 for i in range(256)], dtype=np.uint8
    )
    return cv2.LUT(image, table)


def gaussian_blur(image: np.ndarray, kernel_size: int = 15, sigma: float = 0) -> np.ndarray:
    """Apply Gaussian blur for noise reduction."""
    # Ensure kernel size is odd
    if kernel_size % 2 == 0:
        kernel_size += 1
    return cv2.GaussianBlur(image, (kernel_size, kernel_size), sigma)


def median_filter(image: np.ndarray, kernel_size: int = 5) -> np.ndarray:
    """Apply median filter — effective for salt-and-pepper noise."""
    if kernel_size % 2 == 0:
        kernel_size += 1
    return cv2.medianBlur(image, kernel_size)


def sobel_edge_detection(image: np.ndarray) -> np.ndarray:
    """Apply Sobel edge detection and return a 3-channel result."""
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if len(image.shape) == 3 else image
    sobel_x = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
    sobel_y = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
    magnitude = np.sqrt(sobel_x ** 2 + sobel_y ** 2)
    magnitude = np.clip(magnitude, 0, 255).astype(np.uint8)
    # Return as BGR so the frontend can display it uniformly
    return cv2.cvtColor(magnitude, cv2.COLOR_GRAY2BGR)


# Registry mapping filter names to callables
FILTER_REGISTRY = {
    "contrast_stretching": contrast_stretching,
    "histogram_equalization": histogram_equalization,
    "gamma_correction": gamma_correction,
    "gaussian_blur": gaussian_blur,
    "median_filter": median_filter,
    "sobel_edge_detection": sobel_edge_detection,
}

"""
Metrics engine: computes quantitative statistics for input/output images
and generates qualitative analysis text.
"""

import cv2
import numpy as np
from scipy.stats import entropy as scipy_entropy


def _to_gray(image: np.ndarray) -> np.ndarray:
    if len(image.shape) == 3:
        return cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    return image


def mean_intensity(image: np.ndarray) -> float:
    return float(np.mean(_to_gray(image)))


def std_deviation(image: np.ndarray) -> float:
    return float(np.std(_to_gray(image)))


def image_entropy(image: np.ndarray) -> float:
    gray = _to_gray(image)
    hist, _ = np.histogram(gray.flatten(), bins=256, range=(0, 256))
    hist = hist / hist.sum()  # normalize to probability
    return float(scipy_entropy(hist + 1e-10, base=2))


def edge_strength(image: np.ndarray) -> float:
    gray = _to_gray(image).astype(np.float32)
    sx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
    sy = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
    magnitude = np.sqrt(sx ** 2 + sy ** 2)
    return float(np.mean(magnitude))


def compute_metrics(image: np.ndarray) -> dict:
    return {
        "mean": round(mean_intensity(image), 2),
        "std": round(std_deviation(image), 2),
        "entropy": round(image_entropy(image), 4),
        "edge_strength": round(edge_strength(image), 2),
    }


def _pct_change(before: float, after: float) -> float:
    if before == 0:
        return 0.0
    return round((after - before) / before * 100, 1)


def compute_changes(input_metrics: dict, output_metrics: dict) -> dict:
    return {
        "brightness_change": round(output_metrics["mean"] - input_metrics["mean"], 2),
        "contrast_change_pct": _pct_change(input_metrics["std"], output_metrics["std"]),
        "entropy_change": round(output_metrics["entropy"] - input_metrics["entropy"], 4),
        "edge_strength_change_pct": _pct_change(
            input_metrics["edge_strength"], output_metrics["edge_strength"]
        ),
    }


def qualitative_analysis(changes: dict, filter_name: str) -> list[str]:
    """Return a list of human-readable insight strings."""
    insights = []

    brightness = changes["brightness_change"]
    contrast_pct = changes["contrast_change_pct"]
    entropy_delta = changes["entropy_change"]
    edge_pct = changes["edge_strength_change_pct"]

    # Brightness
    if brightness > 5:
        insights.append("Brightness Increased")
    elif brightness < -5:
        insights.append("Brightness Decreased")
    else:
        insights.append("Brightness Unchanged")

    # Contrast
    if contrast_pct > 5:
        insights.append("Contrast Improved")
    elif contrast_pct < -5:
        insights.append("Contrast Reduced")
    else:
        insights.append("Contrast Stable")

    # Entropy / detail
    if entropy_delta > 0.1:
        insights.append("Detail / Texture Increased")
    elif entropy_delta < -0.1:
        insights.append("Detail / Texture Reduced")

    # Edges
    if edge_pct > 10:
        insights.append("Edges Enhanced")
    elif edge_pct < -10:
        insights.append("Edges Slightly Reduced")

    # Filter-specific insights
    if filter_name in ("gaussian_blur", "median_filter"):
        insights.append("Noise Reduced")
    if filter_name == "sobel_edge_detection":
        insights.append("Edge Map Generated")
    if filter_name == "histogram_equalization":
        insights.append("Histogram Redistributed")
    if filter_name == "gamma_correction":
        insights.append("Gamma Applied (γ=1.5)")
    if filter_name == "contrast_stretching":
        insights.append("Full Dynamic Range Utilized")

    return insights

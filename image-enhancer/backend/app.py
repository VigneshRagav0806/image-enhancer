"""
Flask backend for the Image Enhancement & Analysis application.
"""

import io
import base64
import cv2
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image

from filters import FILTER_REGISTRY
from metrics import compute_metrics, compute_changes, qualitative_analysis

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# ─── Helpers ──────────────────────────────────────────────────────────────────

def _decode_image(file_storage) -> np.ndarray:
    """Read a FileStorage object into an OpenCV BGR numpy array."""
    file_bytes = np.frombuffer(file_storage.read(), dtype=np.uint8)
    image = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("Could not decode image. Unsupported format.")
    return image


def _encode_image_b64(image: np.ndarray) -> str:
    """Encode a numpy BGR image to a base64 PNG data-URI string."""
    success, buffer = cv2.imencode(".png", image)
    if not success:
        raise ValueError("Failed to encode processed image.")
    b64 = base64.b64encode(buffer).decode("utf-8")
    return f"data:image/png;base64,{b64}"


def _file_size_label(size_bytes: int) -> str:
    if size_bytes < 1024:
        return f"{size_bytes} B"
    elif size_bytes < 1024 ** 2:
        return f"{size_bytes / 1024:.1f} KB"
    else:
        return f"{size_bytes / (1024 ** 2):.2f} MB"


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/upload", methods=["POST"])
def upload():
    """
    Accept an image file and return metadata.
    Response: { filename, width, height, channels, file_size, image_b64 }
    """
    if "image" not in request.files:
        return jsonify({"error": "No image field in request."}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "Empty filename."}), 400

    raw_bytes = file.read()
    size_bytes = len(raw_bytes)

    # Decode via OpenCV
    file_bytes = np.frombuffer(raw_bytes, dtype=np.uint8)
    image = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
    if image is None:
        return jsonify({"error": "Unsupported or corrupt image file."}), 422

    h, w = image.shape[:2]
    channels = image.shape[2] if len(image.shape) == 3 else 1

    # Re-encode as PNG for consistent display
    _, buffer = cv2.imencode(".png", image)
    b64 = base64.b64encode(buffer).decode("utf-8")
    image_b64 = f"data:image/png;base64,{b64}"

    return jsonify({
        "filename": file.filename,
        "width": w,
        "height": h,
        "channels": channels,
        "file_size": _file_size_label(size_bytes),
        "image_b64": image_b64,
    })


@app.route("/apply-filter", methods=["POST"])
def apply_filter():
    """
    Apply a filter to an uploaded image.
    Form fields: image (file), filter_name (string)
    Response: { processed_b64, input_metrics, output_metrics, changes, insights, logs }
    """
    if "image" not in request.files:
        return jsonify({"error": "No image field in request."}), 400

    filter_name = request.form.get("filter_name", "").strip()
    if not filter_name:
        return jsonify({"error": "filter_name is required."}), 400
    if filter_name not in FILTER_REGISTRY:
        return jsonify({"error": f"Unknown filter: {filter_name}"}), 400

    try:
        image = _decode_image(request.files["image"])
    except ValueError as e:
        return jsonify({"error": str(e)}), 422

    # Compute input metrics
    input_metrics = compute_metrics(image)

    # Apply filter
    filter_fn = FILTER_REGISTRY[filter_name]
    processed = filter_fn(image)

    # Compute output metrics and changes
    output_metrics = compute_metrics(processed)
    changes = compute_changes(input_metrics, output_metrics)
    insights = qualitative_analysis(changes, filter_name)

    # Encode processed image
    processed_b64 = _encode_image_b64(processed)

    # Build log lines
    display_name = filter_name.replace("_", " ").title()
    logs = [
        f"> Applying {display_name}...",
        "> Done.",
        f"> Input  Mean: {input_metrics['mean']}  |  Std: {input_metrics['std']}",
        f"> Output Mean: {output_metrics['mean']}  |  Std: {output_metrics['std']}",
        f"> Input  Entropy: {input_metrics['entropy']}  |  Edge Strength: {input_metrics['edge_strength']}",
        f"> Output Entropy: {output_metrics['entropy']}  |  Edge Strength: {output_metrics['edge_strength']}",
        f"> Brightness Change: {changes['brightness_change']:+.2f}",
        f"> Contrast Change: {changes['contrast_change_pct']:+.1f}%",
        f"> Entropy Change: {changes['entropy_change']:+.4f}",
        f"> Edge Strength Change: {changes['edge_strength_change_pct']:+.1f}%",
        "> ── Qualitative Analysis ──",
    ] + [f">   • {insight}" for insight in insights]

    return jsonify({
        "processed_b64": processed_b64,
        "input_metrics": input_metrics,
        "output_metrics": output_metrics,
        "changes": changes,
        "insights": insights,
        "logs": logs,
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

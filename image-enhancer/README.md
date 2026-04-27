# ImageEnhancer - Modern Image Processing Web Application

A full-stack web application for real-time image enhancement and analysis using OpenCV, Flask, and React.

## 🎯 Features

- **6 Enhancement Filters**: Contrast Stretching, Histogram Equalization, Gamma Correction, Gaussian Blur, Median Filter, Sobel Edge Detection
- **Real-time Processing**: Instant visual feedback with side-by-side comparison
- **Quantitative Analysis**: Mean intensity, standard deviation, entropy, edge strength metrics
- **Qualitative Insights**: Human-readable analysis of image changes
- **Modern Dark UI**: Clean, responsive dashboard with drag-and-drop upload

## 🧱 Tech Stack

**Frontend:**
- React.js with Hooks
- Tailwind CSS v4
- Vite

**Backend:**
- Python Flask
- OpenCV (cv2)
- NumPy, SciPy

## 📦 Installation

### Backend Setup

1. Navigate to backend directory:
```bash
cd image-enhancer/backend
```

2. Create virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd image-enhancer/frontend
```

2. Dependencies should already be installed. If not:
```bash
npm install
```

## 🚀 Running the Application

### Start Backend Server (Terminal 1)

```bash
cd image-enhancer/backend
python app.py
```

Backend will run on: **http://localhost:5000**

### Start Frontend Server (Terminal 2)

```bash
cd image-enhancer/frontend
npm run dev
```

Frontend will run on: **http://localhost:5173**

## 🖥️ Usage

1. Open **http://localhost:5173** in your browser
2. Upload an image using the right panel (drag & drop or click)
3. Select a filter from the left panel
4. View the processed result instantly in the center
5. Check the analysis console at the bottom for detailed metrics

## 📊 Filters Explained

- **Contrast Stretching**: Expands the intensity range to full 0-255
- **Histogram Equalization**: Redistributes pixel intensities for better contrast
- **Gamma Correction**: Adjusts brightness using power-law transformation (γ=1.5)
- **Gaussian Blur**: Smooths image to reduce noise
- **Median Filter**: Removes salt-and-pepper noise
- **Sobel Edge Detection**: Highlights edges and boundaries

## 🎨 UI Layout

```
┌─────────────────────────────────────────────────────────────┐
│                        Top Bar                               │
├──────────┬─────────────────────────────────┬────────────────┤
│  Filter  │   Original   │   Processed      │    Upload      │
│  Menu    │   Image      │   Image          │    Panel       │
│          │              │                  │                │
├──────────┴─────────────────────────────────┴────────────────┤
│              Analysis Console (Metrics & Logs)               │
└─────────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
image-enhancer/
├── backend/
│   ├── app.py              # Flask API server
│   ├── filters.py          # OpenCV filter implementations
│   ├── metrics.py          # Metrics computation engine
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── api.js          # API client
│   │   ├── App.jsx         # Main app component
│   │   └── index.css       # Tailwind styles
│   ├── index.html
│   ├── vite.config.js      # Vite configuration
│   └── package.json
└── README.md
```

## 🔧 API Endpoints

### POST /upload
Upload an image and receive metadata.

**Request:** multipart/form-data with `image` field

**Response:**
```json
{
  "filename": "example.jpg",
  "width": 1920,
  "height": 1080,
  "channels": 3,
  "file_size": "2.4 MB",
  "image_b64": "data:image/png;base64,..."
}
```

### POST /apply-filter
Apply a filter to an image.

**Request:** multipart/form-data with `image` and `filter_name` fields

**Response:**
```json
{
  "processed_b64": "data:image/png;base64,...",
  "input_metrics": { "mean": 82.3, "std": 45.2, ... },
  "output_metrics": { "mean": 75.2, "std": 52.1, ... },
  "changes": { "brightness_change": -7.1, ... },
  "insights": ["Contrast Improved", "Noise Reduced"],
  "logs": ["> Applying Gaussian Blur...", "> Done.", ...]
}
```

## 🎯 Metrics Computed

**Per Image:**
- Mean Intensity
- Standard Deviation (contrast measure)
- Entropy (information content)
- Edge Strength (Sobel-based)

**Changes:**
- Brightness Change (Δ mean)
- Contrast Change (% Δ std)
- Entropy Change (Δ entropy)
- Edge Strength Change (% Δ edge)

## 🚫 Constraints

- Only basic OpenCV filters (no AI/ML models)
- Client-side processing via backend API
- Supports common image formats: PNG, JPG, BMP, TIFF

## 📝 License

MIT License - Feel free to use and modify!

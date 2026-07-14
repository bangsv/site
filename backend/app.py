from pathlib import Path

from flask import Flask, jsonify, send_from_directory

ROOT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = ROOT_DIR / "frontend"
app = Flask(__name__, static_folder=None)


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/api/hello")
def hello():
    return jsonify({"message": "Hello World from Flask backend"})


@app.get("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/<path:filename>")
def frontend_files(filename: str):
    requested_path = FRONTEND_DIR / filename
    if requested_path.is_file():
        return send_from_directory(FRONTEND_DIR, filename)
    return send_from_directory(FRONTEND_DIR, "index.html")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)

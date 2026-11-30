"""Build index.html from the editable sources with the Python standard library."""

import base64
import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
IMAGE_TYPES = {".webp": "image/webp", ".svg": "image/svg+xml", ".png": "image/png"}
CSS_URL = re.compile(r"""url\((["']?)([^"')]+)\1\)""")


def local_file(directory, name):
    path = (directory / name).resolve()
    path.relative_to(SRC)
    return path


def inline_stylesheet(match):
    path = local_file(SRC, match[1])

    def inline_artwork(url):
        name = url[2]
        if name.startswith("#"):
            return url[0]
        asset = local_file(path.parent, name)
        media_type = IMAGE_TYPES[asset.suffix.lower()]
        encoded = base64.b64encode(asset.read_bytes()).decode("ascii")
        return f'url("data:{media_type};base64,{encoded}")'

    stylesheet = CSS_URL.sub(inline_artwork, path.read_text(encoding="utf-8"))
    return f"<style>\n{stylesheet.rstrip()}\n</style>"


def inline_script(match):
    script = local_file(SRC, match[1]).read_text(encoding="utf-8")
    return f"<script>\n{script.rstrip()}\n</script>"


def build():
    page = (SRC / "atlas.html").read_text(encoding="utf-8")
    curriculum = json.loads((SRC / "curriculum.json").read_text(encoding="utf-8"))
    # Escape '<' so subject text can never close the surrounding script element.
    subjects = json.dumps(curriculum, ensure_ascii=False, indent=2).replace("<", "\\u003c")
    page = page.replace("/* CURRICULUM */ []", subjects)
    page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_stylesheet, page)
    page = re.sub(r'<script src="([^"]+)"></script>', inline_script, page)
    (ROOT / "index.html").write_bytes(page.encode("utf-8"))


if __name__ == "__main__":
    build()

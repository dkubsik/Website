#!/usr/bin/env python3
"""Rebuild gallery/gallery.json from the photos in the gallery/ folders.

Each sub-folder of gallery/ is a category (aging-in-place, bathrooms,
windows-doors, interiors, or any new folder you create). The caption comes
from the file name: "walk-in-shower-naperville.jpg" -> "Walk in shower naperville".

Runs automatically on GitHub after each upload; you can also run it yourself:
    python3 scripts/build_gallery.py
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
GALLERY = ROOT / "gallery"
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
ORDER = ["aging-in-place", "bathrooms", "windows-doors", "interiors"]


def caption(path):
    words = re.sub(r"[-_]+", " ", path.stem).strip()
    words = re.sub(r"^\d+\s*", "", words)  # allow "01-..." ordering prefixes
    return words[:1].upper() + words[1:] if words else "Project photo"


def main():
    photos = []
    folders = sorted((d for d in GALLERY.iterdir() if d.is_dir()),
                     key=lambda d: (ORDER.index(d.name) if d.name in ORDER else len(ORDER), d.name))
    for folder in folders:
        files = sorted(f for f in folder.iterdir() if f.suffix.lower() in EXTS)
        for f in files:
            photos.append({
                "src": f.relative_to(ROOT).as_posix(),
                "category": folder.name,
                "caption": caption(f),
            })
    out = GALLERY / "gallery.json"
    out.write_text(json.dumps(photos, indent=2) + "\n")
    print(f"Wrote {len(photos)} photo(s) to {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()

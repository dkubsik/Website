#!/usr/bin/env python3
"""Rebuild gallery/gallery.json from the photos in the gallery/ folders.

- Each sub-folder of gallery/ is a category (aging-in-place, bathrooms,
  windows-doors, interiors, or any new folder you create).
- The caption comes from the file name:
  "walk-in-shower-naperville.jpg" -> "Walk in shower naperville".
  A leading number like "01-" only sets the order and is not shown.
- gallery/before-after/ is special: name photos "<project>-before.jpg" and
  "<project>-after.jpg" and they become a drag-to-compare slider.

Runs automatically on GitHub after each upload; you can also run it yourself:
    python3 scripts/build_gallery.py
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
GALLERY = ROOT / "gallery"
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"}
ORDER = ["bathrooms", "kitchens", "windows-doors", "interiors", "aging-in-place"]
BEFORE_AFTER = "before-after"


def caption(stem):
    words = re.sub(r"[-_]+", " ", stem).strip()
    words = re.sub(r"^\d+\s*", "", words)
    return words[:1].upper() + words[1:] if words else "Project photo"


def images(folder):
    return sorted(f for f in folder.iterdir() if f.suffix.lower() in EXTS)


def rel(f):
    return f.relative_to(ROOT).as_posix()


def main():
    photos, pairs = [], []
    folders = sorted((d for d in GALLERY.iterdir() if d.is_dir()),
                     key=lambda d: (ORDER.index(d.name) if d.name in ORDER else len(ORDER), d.name))
    for folder in folders:
        if folder.name == BEFORE_AFTER:
            found = {}
            for f in images(folder):
                m = re.match(r"(.+?)[-_ ](before|after)$", f.stem, re.I)
                if m:
                    found.setdefault(m.group(1), {})[m.group(2).lower()] = rel(f)
                else:
                    print(f"  skipped {rel(f)}: name must end in -before or -after")
            for key in sorted(found):
                p = found[key]
                if "before" in p and "after" in p:
                    pairs.append({"title": caption(key), "before": p["before"], "after": p["after"]})
                else:
                    print(f"  skipped '{key}': needs both a -before and an -after photo")
            continue
        for f in images(folder):
            photos.append({"src": rel(f), "category": folder.name, "caption": caption(f.stem)})

    out = GALLERY / "gallery.json"
    out.write_text(json.dumps({"beforeAfter": pairs, "photos": photos}, indent=2) + "\n")
    print(f"Wrote {len(photos)} photo(s) and {len(pairs)} before/after pair(s) to {rel(out)}")


if __name__ == "__main__":
    main()

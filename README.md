# Everbylt Construction website

A simple, mobile-friendly website: plain HTML, CSS and JavaScript, with no build step.

| Page | File |
|---|---|
| Home | `index.html` |
| Services | `services.html` |
| Everable (aging-in-place division, reached from the nav dropdown) | `aging-in-place.html` |
| Gallery | `gallery.html` |
| About | `about.html` |
| Contact | `contact.html` |

Styles live in `css/styles.css`, and scripts live in `js/`.

## Adding gallery photos

1. On GitHub, open the `gallery/` folder and pick a category folder:
   - `bathrooms/`
   - `kitchens/`
   - `windows-doors/`
   - `interiors/`
   - `aging-in-place/` (Everable photos; shown under the Everable filter, not in "All projects")
   - `before-after/` (see below)
2. Click **Add file → Upload files**, drag your photos in, and click **Commit changes**.
3. That's it. A GitHub Action (`.github/workflows/gallery.yml`) rebuilds
   `gallery/gallery.json` within a minute or two, and the photos appear on the Gallery page.

Tips:
- **The file name becomes the caption.** For example, `curbless-shower-oak-park.jpg` shows as
  "Curbless shower oak park".
- To control the order, start names with numbers, such as `01-…` and `02-…`. The numbers are
  not shown in the caption.
- **Before & after sliders:** Put both photos in `gallery/before-after/`, with names that
  match except for the ending `-before` or `-after`. For example, use `04-hall-bath-before.jpg`
  and `04-hall-bath-after.jpg`. Each pair becomes a slider on the Gallery page that visitors drag to compare.
- **Before uploading,** shrink photos to about 1600px on the long side. Most phones can
  "export" or "share" a smaller size, and this makes the page load quickly on phones.
- To add a new category, create a new folder inside `gallery/`.
- To remove a photo, delete it from the folder.

If you edit the site on your own computer instead of on GitHub, run `python3 scripts/build_gallery.py`
after adding photos.

## Things to replace before going live

Search the files for these placeholder values and replace them with your own:

- **Phone:** `(630) 555-0100` and `+16305550100`, in every `.html` file.
- **Email:** `contact@everableconstruction.com` is set. To change it, replace it in every `.html` file and in `js/main.js`.
- **Home, services & guide photos:** These use specific gallery photos, listed in `index.html`,
  `services.html`, `aging-in-place.html`, and near the top of `css/styles.css` (the home page hero background). If you rename
  or delete one of those photos, update it there too.
- **Contact form:** In `contact.html`, replace `YOUR_FORM_ID`. Create a free form at
  [formspree.io](https://formspree.io) and it will email each submission to you.
  Until you do this, the form opens the visitor's email app with their request already written out to you.
- **About page story, service area and business hours:** Look for the `EDIT ME` comments in
  `about.html` and `contact.html`.
- **"Licensed & insured":** This appears in the footer and on the About page. Keep it only if it
  applies to you.

## Colors

All colors are defined at the top of `css/styles.css`. Navy is the main color. Two browns are
the secondary colors: `--walnut` for the Everable division and `--brown` for buttons and highlights.

## Publishing (free with GitHub Pages)

1. In the repository, go to **Settings → Pages**.
2. Under **Source**, choose **Deploy from a branch**, then select your main branch and the `/ (root)` folder.
3. The site goes live at `https://<username>.github.io/<repo>/`. You can connect your own domain
   on that same settings page.

Also turn on **Settings → Actions → General → Workflow permissions → Read and write**
so that the gallery update can save its changes.

## Previewing locally

```
python3 -m http.server
```

Then open http://localhost:8000.

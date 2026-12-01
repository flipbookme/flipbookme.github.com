# pdf_to_flipbook

Creates HTML flipbook from PDF - really cool

```
https://github.com/igiteam/pdftoflipbook/
index.html
upload.html
convert_flipbook.py
netlify/functions/dispatch-flipbook.js
.github/workflows/convert-pdf.yml
flipbookfavs/*.png

https://github.com/igiteam/pdftoflipbook/releases
*_flipbook.zip

https://flipbook.macosxjs.com
https://flipbook.macosxjs.com/upload
```

this works offline html
```
<script type="text/javascript" src="https://cdn.jsdelivr.net/gh/igiteam/pdftoflipbook@main/jquery-1.12.4.min.js"></script>
<script type="text/javascript" src="https://cdn.jsdelivr.net/gh/igiteam/pdftoflipbook@main/magazine_turn.js"></script>
```

this works online html
```
<script type="text/javascript" src="https://raw.githubusercontent.com/igiteam/pdftoflipbook/refs/heads/main/jquery-1.12.4.min.js"></script>
<script type="text/javascript" src="https://raw.githubusercontent.com/igiteam/pdftoflipbook/refs/heads/main/magazine_turn.js"></script>
```

the new version should handle both if not check this pls

```
Here is the 1-by-1 list of files to change for magazin-progress.json live tracking across the full pipeline:
1. convert_flipbook.py
  - Compute cache_key (MD5 of source_url) right up front and write an initial queued / downloading entry to magazin-progress.json.
  - Update magazin-progress.json periodically during PDF rendering (pdftoppm) and CBZ extraction (current_page, total_pages, percent, stage, message, updated_at), plus after thumbnail/OG generation, ZIP creation, and release upload.
  - Mark status: "completed" (percent: 100) after updating magazines.json, or status: "failed" with the error message in main()'s except block if anything fails.
2. .github/workflows/convert-pdf.yml
  - Commit and push magazin-progress.json right at the start of the job so the UI sees progress immediately instead of waiting 20 minutes.
  - Run a lightweight background sync loop while convert_flipbook.py runs that checks if magazin-progress.json changed and rebases/pushes only magazin-progress.json on an interval.
  - In the final commit step, stage magazines.json, flipbookfavs/, and magazin-progress.json together.
3. dispatch-flipbook.js (your Netlify dispatch function)
  - Compute and return the id (cache_key MD5 of the URL) along with title, format, and source_url in the 202 JSON response so the frontend knows the exact key to poll in magazin-progress.json.
4. upload.html
  - Add a live progress card/banner that activates on form submit and displays elapsed time, stage, message, and percentage (0%–100%).
  - Poll magazin-progress.json (with cache busting) every few seconds and cross-check magazines.json, stopping on status === "completed" (refreshing the catalog/ready state) or status === "failed" (showing the error).
5. magazin-progress.json (new file in repo root)
  - Initialize as {} in the repo (or let the workflow create/update it on main) so fetches from the site/repo succeed cleanly from the first run.

  - 
```

## Screenshots

![Example Output](https://raw.githubusercontent.com/igiteam/pdftoflipbook/refs/heads/main/pdf-to-flipbook-example.gif)


## What is this?

This is an application that converts any PDF document into an interactive HTML flipbook with realistic page-turning effects. Just drag and drop a PDF, click convert, and you get a beautiful browser-based flipbook that works on desktop and mobile devices.

## Features

- Drag & drop PDF conversion
- Creates high-quality PNG images from each page
- Generates interactive HTML flipbook using Turn.js
- Bookmark ribbon for quick page navigation
- Mouse wheel scrolling support
- Touch-friendly for mobile devices
- Remembers last page you were reading
- Dual-page view in landscape, single-page in portrait
- Native macOS app with custom icon

## Installation Ubuntu
```
curl -o "pdf_to_flipbook_install_do.sh" "https://raw.githubusercontent.com/igiteam/pdftoflipbook/refs/heads/main/pdf_to_flipbook_install_do.sh" && chmod +x "pdf_to_flipbook_install_do.sh" && sudo ./"pdf_to_flipbook_install_do.sh"
```

## Installation MACOSX

1. Run the `One-Click-Install.command` script
2. The app will be installed to `~/Applications/`
3. A copy will also be placed on your Desktop
4. The app will automatically launch after installation

## Usage

1. Launch PDF to FlipBook from your Applications folder or Desktop
2. Drag and drop any PDF file onto the app window
3. Click "Convert PDF to FlipBook"
4. Find your flipbook in the Downloads folder under `[PDFname]_FlipBook/`
5. Open the `[name]_flipbook.html` file in any web browser

## Requirements

- macOS 10.15 or later
- Xcode Command Line Tools (install with `xcode-select --install`)

## Output

The converter creates:

- PNG images of each page (saved as `[name]_page_1.png`, etc.)
- Interactive HTML flipbook (`[name]_flipbook.html`)
- All files saved to your Downloads folder

## How the Flipbook Works

- **Mouse/Touch**: Click and drag page corners to flip
- **Scroll wheel**: Scroll anywhere to navigate pages
- **Bookmark ribbon**: Drag the ribbon on the left side to jump pages
- **Orientation**: Automatically switches between single and dual-page view
- **Memory**: Saves your last read page in browser storage
- **Keyboard**: Left/right arrow keys to navigate

## Notes

- Large PDFs may take a few moments to convert
- Output images are optimized JPEGs (80% quality) for good balance of quality and file size
- The flipbook works offline once generated - all assets are self-contained

## License

Free to use and modify
![macOS App](https://raw.githubusercontent.com/igiteam/pdftoflipbook/refs/heads/main/pdf-to-flipbook-macosx.png)

---
name: mermaid-to-image
description: Convert Mermaid diagrams to high-resolution PNG/JPG images using Edge/Chrome browser. Use when user asks to convert Mermaid code to images, export flowcharts as pictures, render diagrams to PNG/JPG, or needs diagram images for Word/PowerPoint documents.
---

# Mermaid to Image Conversion

Convert Mermaid diagram code to high-resolution PNG/JPG images using the system's Edge or Chrome browser.

## Prerequisites

Before first use, install required npm packages in the target directory:

```bash
npm install puppeteer-core sharp
```

## Workflow

### Step 1: Extract Mermaid Code

Extract Mermaid diagram code from the source (Markdown file or user input). Save each diagram to a separate `.mmd` file.

### Step 2: Create HTML Wrapper

For each `.mmd` file, create an HTML file using this template:

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Mermaid Diagram</title>
    <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: white;
            padding: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            margin: 0;
        }
        .mermaid { background: white; }
    </style>
</head>
<body>
    <div class="mermaid">
[MERMAID_CODE_HERE]
    </div>
    <script>
        mermaid.initialize({ 
            startOnLoad: true,
            theme: 'default',
            flowchart: { useMaxWidth: false, htmlLabels: true }
        });
    </script>
</body>
</html>
```

### Step 3: Render to PNG

Use the render script to convert HTML to PNG:

```bash
node scripts/render-mermaid.js input.html output.png [width]
```

- Default width: 2400px (high resolution)
- deviceScaleFactor: 2 (retina quality)

### Step 4: Convert to JPG (Optional)

If JPG format is needed:

```bash
node scripts/convert-to-jpg.js input.png output.jpg [quality]
```

- Default quality: 95 (high quality)

## Browser Detection

The script auto-detects browser in this order:
1. `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
2. `C:\Program Files\Google\Chrome\Application\chrome.exe`
3. `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
4. `/usr/bin/google-chrome`

## Scripts Reference

- **render-mermaid.js**: Renders HTML with Mermaid to PNG
- **convert-to-jpg.js**: Converts PNG to high-quality JPG

See [scripts/](scripts/) directory for implementations.

## Quick Example

```javascript
// Minimal render example
const puppeteer = require('puppeteer-core');

const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true
});

const page = await browser.newPage();
await page.setViewport({ width: 2400, height: 1600, deviceScaleFactor: 2 });
await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle0' });
await page.waitForSelector('.mermaid svg', { timeout: 30000 });

const svgElement = await page.$('.mermaid svg');
const box = await svgElement.boundingBox();
await page.screenshot({
    path: 'output.png',
    clip: { x: box.x - 40, y: box.y - 40, width: box.width + 80, height: box.height + 80 }
});

await browser.close();
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Browser not found | Verify Edge/Chrome installation path |
| Network error (proxy) | Use `puppeteer-core` instead of `puppeteer` to skip browser download |
| Diagram not rendering | Increase wait time after page load |
| Chinese text garbled | Ensure HTML has `<meta charset="UTF-8">` |

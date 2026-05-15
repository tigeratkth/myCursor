/**
 * Render Mermaid HTML to PNG image
 * Usage: node render-mermaid.js <input.html> <output.png> [width]
 */

const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

// Browser paths for different OS
const BROWSER_PATHS = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser'
];

function findBrowser() {
    for (const browserPath of BROWSER_PATHS) {
        if (fs.existsSync(browserPath)) {
            return browserPath;
        }
    }
    throw new Error('No compatible browser found. Please install Edge or Chrome.');
}

async function renderMermaid(htmlFile, outputFile, width = 2400) {
    const browserPath = findBrowser();
    console.log(`Using browser: ${browserPath}`);
    
    const browser = await puppeteer.launch({
        executablePath: browserPath,
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
    });
    
    try {
        const page = await browser.newPage();
        
        // Set high resolution viewport
        await page.setViewport({
            width: width,
            height: 1600,
            deviceScaleFactor: 2  // Retina quality
        });
        
        const htmlPath = path.resolve(htmlFile);
        console.log(`Loading: ${htmlPath}`);
        
        await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle0' });
        
        // Wait for Mermaid to render
        await page.waitForSelector('.mermaid svg', { timeout: 30000 });
        await new Promise(r => setTimeout(r, 2000)); // Extra wait for complete rendering
        
        // Get the SVG element bounds
        const svgElement = await page.$('.mermaid svg');
        if (!svgElement) {
            throw new Error('SVG element not found. Mermaid may have failed to render.');
        }
        
        const boundingBox = await svgElement.boundingBox();
        
        // Take screenshot of just the SVG with padding
        const padding = 40;
        await page.screenshot({
            path: outputFile,
            type: 'png',
            clip: {
                x: Math.max(0, boundingBox.x - padding),
                y: Math.max(0, boundingBox.y - padding),
                width: boundingBox.width + padding * 2,
                height: boundingBox.height + padding * 2
            }
        });
        
        console.log(`Generated: ${outputFile}`);
        console.log(`Dimensions: ${Math.round(boundingBox.width)}x${Math.round(boundingBox.height)}px (2x scale)`);
        
    } finally {
        await browser.close();
    }
}

// CLI execution
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length < 2) {
        console.log('Usage: node render-mermaid.js <input.html> <output.png> [width]');
        console.log('');
        console.log('Arguments:');
        console.log('  input.html  - HTML file containing Mermaid diagram');
        console.log('  output.png  - Output PNG file path');
        console.log('  width       - Viewport width in pixels (default: 2400)');
        process.exit(1);
    }
    
    const [inputFile, outputFile, width] = args;
    
    renderMermaid(inputFile, outputFile, parseInt(width) || 2400)
        .catch(err => {
            console.error('Error:', err.message);
            process.exit(1);
        });
}

module.exports = { renderMermaid, findBrowser };

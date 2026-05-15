/**
 * Batch convert Mermaid diagrams to images
 * Usage: node batch-convert.js <input.md> [output-dir] [format]
 * 
 * Extracts all Mermaid code blocks from a Markdown file and converts them to images.
 */

const fs = require('fs');
const path = require('path');
const { renderMermaid } = require('./render-mermaid');
const { convertToJpg } = require('./convert-to-jpg');

// HTML template for Mermaid rendering
const HTML_TEMPLATE = `<!DOCTYPE html>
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
{{MERMAID_CODE}}
    </div>
    <script>
        mermaid.initialize({ 
            startOnLoad: true,
            theme: 'default',
            flowchart: { useMaxWidth: false, htmlLabels: true }
        });
    </script>
</body>
</html>`;

function extractMermaidBlocks(markdown) {
    const blocks = [];
    const regex = /```mermaid\s*([\s\S]*?)```/g;
    let match;
    let index = 1;
    
    while ((match = regex.exec(markdown)) !== null) {
        blocks.push({
            index: index++,
            code: match[1].trim()
        });
    }
    
    return blocks;
}

function generateHtml(mermaidCode) {
    return HTML_TEMPLATE.replace('{{MERMAID_CODE}}', mermaidCode);
}

async function batchConvert(inputMd, outputDir = '.', format = 'png') {
    // Read markdown file
    const markdown = fs.readFileSync(inputMd, 'utf8');
    const baseName = path.basename(inputMd, path.extname(inputMd));
    
    // Extract mermaid blocks
    const blocks = extractMermaidBlocks(markdown);
    
    if (blocks.length === 0) {
        console.log('No Mermaid diagrams found in the file.');
        return;
    }
    
    console.log(`Found ${blocks.length} Mermaid diagram(s)`);
    
    // Ensure output directory exists
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Process each block
    for (const block of blocks) {
        const htmlFile = path.join(outputDir, `${baseName}_diagram_${block.index}.html`);
        const pngFile = path.join(outputDir, `${baseName}_diagram_${block.index}.png`);
        const jpgFile = path.join(outputDir, `${baseName}_diagram_${block.index}.jpg`);
        
        console.log(`\nProcessing diagram ${block.index}...`);
        
        // Generate HTML
        const html = generateHtml(block.code);
        fs.writeFileSync(htmlFile, html, 'utf8');
        
        // Render to PNG
        await renderMermaid(htmlFile, pngFile, 2400);
        
        // Convert to JPG if requested
        if (format === 'jpg' || format === 'both') {
            await convertToJpg(pngFile, jpgFile, 95);
        }
        
        // Clean up HTML file
        fs.unlinkSync(htmlFile);
        
        // Clean up PNG if only JPG was requested
        if (format === 'jpg') {
            fs.unlinkSync(pngFile);
        }
    }
    
    console.log('\nDone!');
}

// CLI execution
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length < 1) {
        console.log('Usage: node batch-convert.js <input.md> [output-dir] [format]');
        console.log('');
        console.log('Arguments:');
        console.log('  input.md    - Markdown file containing Mermaid diagrams');
        console.log('  output-dir  - Output directory (default: current directory)');
        console.log('  format      - Output format: png, jpg, or both (default: png)');
        console.log('');
        console.log('Example:');
        console.log('  node batch-convert.js README.md ./images both');
        process.exit(1);
    }
    
    const [inputMd, outputDir, format] = args;
    
    batchConvert(inputMd, outputDir || '.', format || 'png')
        .catch(err => {
            console.error('Error:', err.message);
            process.exit(1);
        });
}

module.exports = { batchConvert, extractMermaidBlocks, generateHtml };

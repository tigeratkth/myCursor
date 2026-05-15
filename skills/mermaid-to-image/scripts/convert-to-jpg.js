/**
 * Convert PNG to high-quality JPG
 * Usage: node convert-to-jpg.js <input.png> <output.jpg> [quality]
 */

const sharp = require('sharp');
const fs = require('fs');

async function convertToJpg(inputFile, outputFile, quality = 95) {
    if (!fs.existsSync(inputFile)) {
        throw new Error(`Input file not found: ${inputFile}`);
    }
    
    await sharp(inputFile)
        .jpeg({ quality: quality })
        .toFile(outputFile);
    
    const stats = fs.statSync(outputFile);
    console.log(`Converted: ${outputFile}`);
    console.log(`Size: ${Math.round(stats.size / 1024)} KB`);
}

// CLI execution
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.length < 2) {
        console.log('Usage: node convert-to-jpg.js <input.png> <output.jpg> [quality]');
        console.log('');
        console.log('Arguments:');
        console.log('  input.png   - Input PNG file path');
        console.log('  output.jpg  - Output JPG file path');
        console.log('  quality     - JPEG quality 1-100 (default: 95)');
        process.exit(1);
    }
    
    const [inputFile, outputFile, quality] = args;
    
    convertToJpg(inputFile, outputFile, parseInt(quality) || 95)
        .catch(err => {
            console.error('Error:', err.message);
            process.exit(1);
        });
}

module.exports = { convertToJpg };

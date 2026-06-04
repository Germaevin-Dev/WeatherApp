const fs = require('fs');
const { minify } = require('terser');
const CleanCSS = require('clean-css');

console.log('Building Weather Pro...');

// Minify JS
const jsCode = fs.readFileSync('script.js', 'utf8');
minify(jsCode, {
    compress: true,
    mangle: true,
    sourceMap: false
}).then(result => {
    fs.writeFileSync('script.min.js', result.code);
    const originalSize = Buffer.byteLength(jsCode);
    const minifiedSize = Buffer.byteLength(result.code);
    const savings = ((1 - minifiedSize / originalSize) * 100).toFixed(2);
    console.log(`✓ script.min.js (${minifiedSize} bytes, ${savings}% reduction)`);
}).catch(err => {
    console.error('JS minification error:', err);
});

// Minify CSS
const cssCode = fs.readFileSync('style.css', 'utf8');
const cleanCss = new CleanCSS();
const minifiedCss = cleanCss.minify(cssCode);
fs.writeFileSync('style.min.css', minifiedCss.styles);
const originalCssSize = Buffer.byteLength(cssCode);
const minifiedCssSize = Buffer.byteLength(minifiedCss.styles);
const cssSavings = ((1 - minifiedCssSize / originalCssSize) * 100).toFixed(2);
console.log(`✓ style.min.css (${minifiedCssSize} bytes, ${cssSavings}% reduction)`);

// Update HTML to use minified files
let htmlCode = fs.readFileSync('index.html', 'utf8');
htmlCode = htmlCode.replace('script.js', 'script.min.js');
htmlCode = htmlCode.replace('style.css', 'style.min.css');
fs.writeFileSync('index.min.html', htmlCode);
console.log('✓ index.min.html (references minified files)');

console.log('\nBuild complete! Use index.min.html for production.');

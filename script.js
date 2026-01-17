// ========== BRAT GENERATOR ==========

// State
let state = {
    backgroundColor: '#000000',
    textColor: '#FFFFFF',
    text: 'brat',
    fontSize: 60,
    fontFamily: 'Arial Black',
    textPosition: 'center',
    padding: 40
};

// DOM Elements
const canvas = document.getElementById('bratCanvas');
const ctx = canvas.getContext('2d');
const bratText = document.getElementById('bratText');
const fontSizeSlider = document.getElementById('fontSize');
const fontSizeValue = document.getElementById('fontSizeValue');
const fontFamilySelect = document.getElementById('fontFamily');
const paddingSlider = document.getElementById('padding');
const paddingValue = document.getElementById('paddingValue');
const downloadBtn = document.getElementById('downloadBtn');
const copyBtn = document.getElementById('copyBtn');
const resetBtn = document.getElementById('resetBtn');

// Initialize
function init() {
    setupCanvas();
    setupEventListeners();
    draw();
}

function setupCanvas() {
    // Set canvas size (1080x1080 - square format like brat)
    canvas.width = 1080;
    canvas.height = 1080;
}

function setupEventListeners() {
    // Text input
    bratText.addEventListener('input', function() {
        state.text = this.value || 'brat';
        draw();
    });
    
    // Font size slider
    fontSizeSlider.addEventListener('input', function() {
        state.fontSize = parseInt(this.value);
        fontSizeValue.textContent = this.value + 'px';
        draw();
    });
    
    // Font family select
    fontFamilySelect.addEventListener('change', function() {
        state.fontFamily = this.value;
        draw();
    });
    
    // Padding slider
    paddingSlider.addEventListener('input', function() {
        state.padding = parseInt(this.value);
        paddingValue.textContent = this.value + 'px';
        draw();
    });
    
    // Background color buttons
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            if (this.dataset.color === 'black') {
                state.backgroundColor = '#000000';
            } else {
                state.backgroundColor = '#FFFFFF';
                // Auto change text color to black for contrast
                state.textColor = '#000000';
                updateTextColorButtons();
            }
            draw();
        });
    });
    
    // Text color buttons
    document.querySelectorAll('.text-color-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.text-color-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            state.textColor = this.dataset.color;
            draw();
        });
    });
    
    // Align buttons
    document.querySelectorAll('.align-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.align-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            state.textPosition = this.dataset.align;
            draw();
        });
    });
    
    // Download button
    downloadBtn.addEventListener('click', downloadImage);
    
    // Copy button
    copyBtn.addEventListener('click', copyToClipboard);
    
    // Reset button
    resetBtn.addEventListener('click', resetAll);
}

function updateTextColorButtons() {
    document.querySelectorAll('.text-color-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.color === '#000000') {
            btn.classList.add('active');
        }
    });
}

function draw() {
    const width = canvas.width;
    const height = canvas.height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw background
    ctx.fillStyle = state.backgroundColor;
    ctx.fillRect(0, 0, width, height);
    
    // Configure text
    ctx.fillStyle = state.textColor;
    ctx.font = `bold ${state.fontSize}px "${state.fontFamily}", Arial, sans-serif`;
    ctx.textAlign = 'center';
    
    // Calculate text position based on padding and alignment
    const maxWidth = width - (state.padding * 2);
    const words = state.text.split(' ');
    let line = '';
    let lines = [];
    
    // Simple word wrap
    for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > maxWidth && i > 0) {
            lines.push(line.trim());
            line = words[i] + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line.trim());
    
    // Draw lines
    const lineHeight = state.fontSize * 1.2;
    const totalTextHeight = lines.length * lineHeight;
    
    let startY;
    switch (state.textPosition) {
        case 'top':
            startY = state.padding + state.fontSize;
            break;
        case 'middle':
            startY = (height - totalTextHeight) / 2 + state.fontSize;
            break;
        case 'bottom':
            startY = height - state.padding - totalTextHeight + state.fontSize;
            break;
        default: // center
            startY = (height - totalTextHeight) / 2 + state.fontSize;
    }
    
    lines.forEach((line, index) => {
        const y = startY + (index * lineHeight);
        ctx.fillText(line, width / 2, y);
    });
}

function downloadImage() {
    // Show loading
    downloadBtn.innerHTML = '<span class="loading"></span>Memproses...';
    
    setTimeout(() => {
        const link = document.createElement('a');
        link.download = `brat-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        
        // Reset button
        downloadBtn.innerHTML = '📥 Download Gambar';
        showToast('✅ Gambar berhasil di-download!');
    }, 500);
}

async function copyToClipboard() {
    // Show loading
    copyBtn.innerHTML = '<span class="loading"></span>Memproses...';
    
    try {
        // Convert canvas to blob
        canvas.toBlob(async (blob) => {
            try {
                // Try Clipboard API
                await navigator.clipboard.write([
                    new ClipboardItem({
                        'image/png': blob
                    })
                ]);
                copyBtn.innerHTML = '📋 Copy ke Clipboard';
                showToast('✅ Gambar berhasil di-copy!');
            } catch (err) {
                // Fallback: copy as data URL
                const dataUrl = canvas.toDataURL('image/png');
                await navigator.clipboard.writeText(dataUrl);
                copyBtn.innerHTML = '📋 Copy ke Clipboard';
                showToast('⚠️ URL gambar di-copy (paste di browser untuk download)');
            }
        }, 'image/png');
    } catch (err) {
        copyBtn.innerHTML = '📋 Copy ke Clipboard';
        showToast('❌ Gagal meng-copy gambar');
    }
}

function resetAll() {
    // Reset state
    state = {
        backgroundColor: '#000000',
        textColor: '#FFFFFF',
        text: 'brat',
        fontSize: 60,
        fontFamily: 'Arial Black',
        textPosition: 'center',
        padding: 40
    };
    
    // Reset UI
    bratText.value = 'brat';
    fontSizeSlider.value = 60;
    fontSizeValue.textContent = '60px';
    paddingSlider.value = 40;
    paddingValue.textContent = '40px';
    fontFamilySelect.value = 'Arial Black';
    
    // Reset buttons
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.color === 'black') {
            btn.classList.add('active');
        }
    });
    
    document.querySelectorAll('.text-color-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.color === '#FFFFFF') {
            btn.classList.add('active');
        }
    });
    
    document.querySelectorAll('.align-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.align === 'center') {
            btn.classList.add('active');
        }
    });
    
    // Redraw
    draw();
    showToast('🔄 Pengaturan direset!');
}

function showToast(message) {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // Create new toast
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Also initialize immediately if DOM is already loaded
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
}


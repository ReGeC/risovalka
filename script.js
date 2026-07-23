const canvas = document.getElementById('drawingCanvas');
const ctx = canvas.getContext('2d');

// Настройка размеров канваса
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Переменные для рисования
let isDrawing = false;
let lastX = 0;
let lastY = 0;
const trailParticles = [];
let currentColor = '#ff0000';
let fadeSpeed = 20;

// Элементы управления
const colorPicker = document.getElementById('colorPicker');
const fadeSpeedSlider = document.getElementById('fadeSpeed');
const clearBtn = document.getElementById('clearBtn');

colorPicker.addEventListener('change', (e) => {
    currentColor = e.target.value;
});

fadeSpeedSlider.addEventListener('input', (e) => {
    fadeSpeed = parseInt(e.target.value);
    console.log(fadeSpeed)
});

clearBtn.addEventListener('click', () => {
    trailParticles.length = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// Класс для частиц исчезающей линии
class TrailParticle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.alpha = 1.0; // начальная непрозрачность
        this.radius = 5; // толщина линии
        this.speed = fadeSpeed / 1500; // скорость исчезновения
    }
    
    update() {
        // Уменьшаем прозрачность
        this.alpha -= this.speed;
        return this.alpha > 0; // возвращаем true если частица еще видима
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Функция для рисования линии между точками
function drawLineBetweenParticles(particle1, particle2) {
    if (particle1.alpha <= 0 || particle2.alpha <= 0) return;
    
    ctx.save();
    ctx.globalAlpha = Math.min(particle1.alpha, particle2.alpha) * 0.7;
    ctx.strokeStyle = particle1.color;
    ctx.lineWidth = particle1.radius * 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    ctx.beginPath();
    ctx.moveTo(particle1.x, particle1.y);
    ctx.lineTo(particle2.x, particle2.y);
    ctx.stroke();
    ctx.restore();
}

// Основной цикл анимации
function animate() {
    // Очищаем канвас
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Обновляем и рисуем все частицы
    for (let i = 0; i < trailParticles.length; i++) {
        if (!trailParticles[i].update()) {
            // Удаляем невидимые частицы
            trailParticles.splice(i, 1);
            i--;
            continue;
        }
        
        // Рисуем линии между соседними частицами
        if (i > 0) {
            drawLineBetweenParticles(trailParticles[i-1], trailParticles[i]);
        }
        
        trailParticles[i].draw();
    }
    
    requestAnimationFrame(animate);
}

// Обработчики событий мыши
canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    [lastX, lastY] = [e.clientX, e.clientY];
    // Добавляем первую частицу
    trailParticles.push(new TrailParticle(lastX, lastY, currentColor));
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    
    const currentX = e.clientX;
    const currentY = e.clientY;
    
    // Добавляем новую частицу
    trailParticles.push(new TrailParticle(currentX, currentY, currentColor));
    
    lastX = currentX;
    lastY = currentY;
});

canvas.addEventListener('mouseup', () => {
    isDrawing = false;
});

canvas.addEventListener('mouseout', () => {
    isDrawing = false;
});

animate();
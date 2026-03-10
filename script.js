// ==================== INPUT HANDLING ====================
var Input = {
    mouse: { x: 0, y: 0 }
};

document.addEventListener('mousemove', (e) => {
    Input.mouse.x = e.clientX;
    Input.mouse.y = e.clientY;
});

// Right click disable
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ==================== CANVAS SETUP ====================
var canvas = document.createElement('canvas');
document.body.appendChild(canvas);
var ctx = canvas.getContext('2d');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Styling
canvas.style.backgroundColor = '#0a0a0a';
canvas.style.display = 'block';
document.body.style.margin = '0';
document.body.style.overflow = 'hidden';

// ==================== SNAKE SEGMENT CLASS ====================
class Segment {
    constructor(x, y, index) {
        this.x = x;
        this.y = y;
        this.index = index;
        this.angle = 0;
        this.speed = 5;
    }

    // Follow target position
    follow(targetX, targetY) {
        let dx = targetX - this.x;
        let dy = targetY - this.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > 5) {
            this.x += (dx / dist) * this.speed;
            this.y += (dy / dist) * this.speed;
            this.angle = Math.atan2(dy, dx);
        }
        return dist;
    }

    draw(isHead = false) {
        if (isHead) {
            // Snake head - triangle
            ctx.fillStyle = '#4CAF50';
            ctx.shadowColor = '#4CAF50';
            ctx.shadowBlur = 20;
            
            ctx.beginPath();
            ctx.moveTo(
                this.x + 20 * Math.cos(this.angle),
                this.y + 20 * Math.sin(this.angle)
            );
            ctx.lineTo(
                this.x + 10 * Math.cos(this.angle + 2.2),
                this.y + 10 * Math.sin(this.angle + 2.2)
            );
            ctx.lineTo(
                this.x + 10 * Math.cos(this.angle - 2.2),
                this.y + 10 * Math.sin(this.angle - 2.2)
            );
            ctx.closePath();
            ctx.fill();
            
            // Eyes
            ctx.fillStyle = 'white';
            ctx.shadowBlur = 0;
            
            // Left eye
            ctx.beginPath();
            ctx.arc(
                this.x + 12 * Math.cos(this.angle - 0.3),
                this.y + 12 * Math.sin(this.angle - 0.3),
                3, 0, Math.PI * 2
            );
            ctx.fill();
            
            // Right eye
            ctx.beginPath();
            ctx.arc(
                this.x + 12 * Math.cos(this.angle + 0.3),
                this.y + 12 * Math.sin(this.angle + 0.3),
                3, 0, Math.PI * 2
            );
            ctx.fill();
            
            // Pupils
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(
                this.x + 13 * Math.cos(this.angle - 0.3),
                this.y + 13 * Math.sin(this.angle - 0.3),
                1.5, 0, Math.PI * 2
            );
            ctx.fill();
            ctx.beginPath();
            ctx.arc(
                this.x + 13 * Math.cos(this.angle + 0.3),
                this.y + 13 * Math.sin(this.angle + 0.3),
                1.5, 0, Math.PI * 2
            );
            ctx.fill();
            
            // Tongue (when moving fast)
            if (this.speed > 7) {
                ctx.strokeStyle = '#ff4444';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(
                    this.x + 22 * Math.cos(this.angle),
                    this.y + 22 * Math.sin(this.angle)
                );
                ctx.lineTo(
                    this.x + 30 * Math.cos(this.angle - 0.2),
                    this.y + 30 * Math.sin(this.angle - 0.2)
                );
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(
                    this.x + 22 * Math.cos(this.angle),
                    this.y + 22 * Math.sin(this.angle)
                );
                ctx.lineTo(
                    this.x + 30 * Math.cos(this.angle + 0.2),
                    this.y + 30 * Math.sin(this.angle + 0.2)
                );
                ctx.stroke();
            }
        } else {
            // Body segments - gradient
            let green = 80 + (this.index * 8);
            ctx.fillStyle = `rgb(30, ${green}, 30)`;
            ctx.shadowColor = '#4CAF50';
            ctx.shadowBlur = 15;
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
            ctx.fill();
            
            // Scales pattern
            ctx.strokeStyle = `rgb(20, ${green-20}, 20)`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(this.x - 3, this.y - 3, 4, 0, Math.PI);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(this.x + 3, this.y + 3, 4, 0, Math.PI);
            ctx.stroke();
        }
        
        ctx.shadowBlur = 0;
    }
}

// ==================== SNAKE CLASS ====================
class Snake {
    constructor(x, y) {
        this.segments = [];
        this.length = 20; // Snake length
        this.speed = 5;
        
        // Create snake segments
        for (let i = 0; i < this.length; i++) {
            this.segments.push(new Segment(x - i * 15, y, i));
        }
    }

    // Make snake follow cursor
    followCursor() {
        // Head follows cursor
        let head = this.segments[0];
        let distToCursor = head.follow(Input.mouse.x, Input.mouse.y);
        
        // Adjust speed based on distance
        head.speed = Math.min(8, distToCursor / 10);
        
        // Each segment follows the one in front
        for (let i = 1; i < this.segments.length; i++) {
            let prev = this.segments[i - 1];
            let current = this.segments[i];
            
            let dx = prev.x - current.x;
            let dy = prev.y - current.y;
            let dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > 18) { // Keep segments connected
                current.x += (dx / dist) * (dist - 18);
                current.y += (dy / dist) * (dist - 18);
            }
            
            // Copy angle from previous for smooth movement
            current.angle = prev.angle;
        }
    }

    draw() {
        // Draw segments from tail to head
        for (let i = this.segments.length - 1; i >= 0; i--) {
            this.segments[i].draw(i === 0); // Head if index 0
        }
    }
}

// ==================== GAME STATE ====================
let snake;
let mouseTrail = [];
let catchCount = 0;

// ==================== INITIALIZE ====================
function init() {
    snake = new Snake(
        window.innerWidth / 2,
        window.innerHeight / 2
    );
    console.log('🐍 Cursor Snake Started!');
    console.log('Mouse move karo - snake follow karega');
}

// ==================== ANIMATION LOOP ====================
function animate() {
    // Clear canvas with trail effect
    ctx.fillStyle = 'rgba(10, 10, 10, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw mouse trail
    mouseTrail.push({ x: Input.mouse.x, y: Input.mouse.y });
    if (mouseTrail.length > 20) mouseTrail.shift();
    
    for (let i = 0; i < mouseTrail.length; i++) {
        let alpha = i / mouseTrail.length;
        ctx.fillStyle = `rgba(255, 100, 100, ${alpha * 0.3})`;
        ctx.beginPath();
        ctx.arc(mouseTrail[i].x, mouseTrail[i].y, 5, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Draw cursor target
    ctx.strokeStyle = '#ff4444';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 10;
    
    // Outer circle
    ctx.beginPath();
    ctx.arc(Input.mouse.x, Input.mouse.y, 25, 0, Math.PI * 2);
    ctx.stroke();
    
    // Crosshair
    ctx.beginPath();
    ctx.moveTo(Input.mouse.x - 35, Input.mouse.y);
    ctx.lineTo(Input.mouse.x - 15, Input.mouse.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(Input.mouse.x + 15, Input.mouse.y);
    ctx.lineTo(Input.mouse.x + 35, Input.mouse.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(Input.mouse.x, Input.mouse.y - 35);
    ctx.lineTo(Input.mouse.x, Input.mouse.y - 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(Input.mouse.x, Input.mouse.y + 15);
    ctx.lineTo(Input.mouse.x, Input.mouse.y + 35);
    ctx.stroke();
    
    // Inner circle
    ctx.beginPath();
    ctx.arc(Input.mouse.x, Input.mouse.y, 8, 0, Math.PI * 2);
    ctx.strokeStyle = '#ff8888';
    ctx.stroke();
    
    ctx.shadowBlur = 0;
    
    // Check if snake head caught cursor
    if (snake) {
        let head = snake.segments[0];
        let distToCursor = Math.sqrt(
            (head.x - Input.mouse.x) ** 2 + 
            (head.y - Input.mouse.y) ** 2
        );
        
        if (distToCursor < 25) {
            catchCount++;
            
            // Visual feedback - snake glows
            ctx.shadowColor = 'gold';
            ctx.shadowBlur = 30;
            
            // Celebration particles
            for (let i = 0; i < 5; i++) {
                ctx.fillStyle = `hsl(${Math.random() * 360}, 100%, 50%)`;
                ctx.beginPath();
                ctx.arc(
                    head.x + (Math.random() - 0.5) * 50,
                    head.y + (Math.random() - 0.5) * 50,
                    3, 0, Math.PI * 2
                );
                ctx.fill();
            }
        }
        
        // Update and draw snake
        snake.followCursor();
        snake.draw();
    }
    
    // Draw catch counter
    ctx.fillStyle = 'white';
    ctx.font = 'bold 20px monospace';
    ctx.shadowBlur = 0;
    ctx.fillText(`🐍 CATCH: ${catchCount}`, 20, 40);
    
    // Draw instructions
    ctx.font = '14px monospace';
    ctx.fillStyle = '#888';
    ctx.fillText('Cursor move karo - snake pakdne ki koshish karega', 20, 80);
    ctx.fillText('🐍 Head cursor ko touch kare to catch count badhe', 20, 105);
    
    requestAnimationFrame(animate);
}

// ==================== RESET HANDLER ====================
document.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
        init();
        catchCount = 0;
        console.log('🔄 Snake reset!');
    }
});

// ==================== START ====================
init();
animate();

console.log('--------------------------------');
console.log('🎯 Snake cursor ko pakdne ki koshish karega');
console.log('⌨️ Press R to reset snake');
console.log('--------------------------------');


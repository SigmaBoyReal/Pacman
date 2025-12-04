// Tunggu sampai seluruh halaman siap sebelum menjalankan game
window.onload = function() {
    console.log("Game dimulai..."); // Cek Console browser (F12) jika ini tidak muncul

    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
        alert("Error: Canvas tidak ditemukan! Cek file index.html");
        return;
    }
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("score");

    // --- WARNA (HARDCODED AGAR PASTI MUNCUL) ---
    const COLORS = {
        WALL: "#b026ff",    // Ungu Neon
        DOT: "#00ffff",     // Cyan
        PACMAN: "#ffd700",  // Kuning Emas
        BG: "#000000"       // Hitam
    };

    // --- KONFIGURASI GAME ---
    const TILE_SIZE = 20;
    const ROWS = 20;
    const COLS = 20;
    let score = 0;
    let gameRunning = true;

    // 1 = Tembok, 0 = Titik, 2 = Kosong
    const map = [
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,0,1,1,0,1,0,1,1,0,1,1,1,0,0,1],
        [1,0,1,1,1,0,1,1,0,1,0,1,1,0,1,1,1,0,0,1],
        [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,0,1,0,1,1,1,1,1,1,0,1,0,1,1,0,1],
        [1,0,0,0,0,1,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
        [1,1,1,1,0,1,1,1,2,1,2,1,1,1,1,0,1,1,1,1],
        [1,0,0,0,0,1,2,2,2,2,2,2,2,1,0,0,0,0,0,1],
        [1,0,1,1,0,1,2,1,1,2,1,1,2,1,0,1,1,0,0,1],
        [1,0,1,1,0,1,2,1,2,2,2,1,2,1,0,1,1,0,0,1],
        [1,0,0,0,0,0,2,1,1,1,1,1,2,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,0,0,0,1,0,0,0,1,1,1,1,0,0,1],
        [1,0,0,0,1,0,0,1,0,1,0,1,0,0,1,0,0,0,0,1],
        [1,1,1,0,1,0,1,1,0,0,0,1,1,0,1,0,1,1,1,1],
        [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
        [1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,0,0,1],
        [1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1],
        [1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,1],
        [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
    ];

    function isWall(col, row) {
        if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return true;
        return map[row][col] === 1;
    }

    // --- KELAS PACMAN ---
    class Pacman {
        constructor(x, y) {
            this.x = x; this.y = y;
            this.vx = 0; this.vy = 0;
            this.nextVx = 0; this.nextVy = 0;
            this.speed = 2;
            this.radius = 8;
            this.mouthOpen = 0;
            this.mouthSpeed = 0.2;
        }

        update() {
            // Cek persimpangan (Grid align)
            if (this.x % TILE_SIZE === TILE_SIZE / 2 && this.y % TILE_SIZE === TILE_SIZE / 2) {
                let col = Math.floor(this.x / TILE_SIZE);
                let row = Math.floor(this.y / TILE_SIZE);

                // Cek apakah input selanjutnya valid (bukan tembok)
                if (!isWall(col + this.nextVx, row + this.nextVy)) {
                    this.vx = this.nextVx;
                    this.vy = this.nextVy;
                } 
                
                // Cek apakah arah sekarang menabrak tembok
                if (isWall(col + this.vx, row + this.vy)) {
                    this.vx = 0;
                    this.vy = 0;
                }
            }

            this.x += this.vx * this.speed;
            this.y += this.vy * this.speed;

            // Makan Dot
            let col = Math.floor(this.x / TILE_SIZE);
            let row = Math.floor(this.y / TILE_SIZE);
            if (map[row][col] === 0) {
                map[row][col] = 2; // Jadi kosong
                score += 10;
                if(scoreEl) scoreEl.innerText = score;
            }

            // Animasi mulut
            this.mouthOpen += this.mouthSpeed;
            if (this.mouthOpen > 0.2 * Math.PI || this.mouthOpen < 0) this.mouthSpeed *= -1;
        }

        draw() {
            ctx.fillStyle = COLORS.PACMAN;
            ctx.beginPath();
            let angle = 0;
            if (this.vx > 0) angle = 0;
            if (this.vx < 0) angle = Math.PI;
            if (this.vy > 0) angle = Math.PI / 2;
            if (this.vy < 0) angle = -Math.PI / 2;
            
            ctx.arc(this.x, this.y, this.radius, angle + this.mouthOpen, angle + 2 * Math.PI - this.mouthOpen);
            ctx.lineTo(this.x, this.y);
            ctx.fill();
        }
    }

    // --- KELAS GHOST ---
    class Ghost {
        constructor(x, y, color) {
            this.x = x; this.y = y;
            this.color = color;
            this.vx = 0; this.vy = 0;
            this.speed = 1;
        }

        update() {
            if (this.x % TILE_SIZE === TILE_SIZE / 2 && this.y % TILE_SIZE === TILE_SIZE / 2) {
                const moves = [{x:0, y:-1}, {x:0, y:1}, {x:-1, y:0}, {x:1, y:0}];
                
                // Cari Pacman
                let bestMove = null;
                let minDst = Infinity;

                // Filter move yang bukan tembok dan tidak putar balik langsung
                let validMoves = moves.filter(m => {
                    let c = Math.floor(this.x/TILE_SIZE) + m.x;
                    let r = Math.floor(this.y/TILE_SIZE) + m.y;
                    if(isWall(c,r)) return false;
                    if(m.x === -this.vx && m.y === -this.vy && this.vx !== 0) return false; 
                    return true;
                });

                if(validMoves.length === 0) {
                    // Jalan buntu, boleh putar balik
                    validMoves = moves.filter(m => !isWall(Math.floor(this.x/TILE_SIZE)+m.x, Math.floor(this.y/TILE_SIZE)+m.y));
                }

                validMoves.forEach(m => {
                    let targetX = this.x + m.x * TILE_SIZE;
                    let targetY = this.y + m.y * TILE_SIZE;
                    let dst = Math.hypot(targetX - pacman.x, targetY - pacman.y);
                    if(dst < minDst) { minDst = dst; bestMove = m; }
                });

                if(bestMove) { this.vx = bestMove.x; this.vy = bestMove.y; }
            }
            this.x += this.vx * this.speed;
            this.y += this.vy * this.speed;
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, 8, Math.PI, 0);
            ctx.lineTo(this.x+8, this.y+8);
            ctx.lineTo(this.x-8, this.y+8);
            ctx.fill();
        }
    }

    // --- ENGINE ---
    let pacman;
    let ghosts = [];

    function init() {
        pacman = new Pacman(1.5 * TILE_SIZE, 1.5 * TILE_SIZE);
        ghosts = [
            new Ghost(9.5*TILE_SIZE, 9.5*TILE_SIZE, "#ff0000"),
            new Ghost(10.5*TILE_SIZE, 9.5*TILE_SIZE, "#00ff00")
        ];
        gameLoop();
    }

    function drawMap() {
        ctx.fillStyle = COLORS.BG; // Bersihkan layar dengan hitam
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (map[r][c] === 1) {
                    ctx.fillStyle = COLORS.WALL;
                    ctx.fillRect(c*TILE_SIZE, r*TILE_SIZE, TILE_SIZE, TILE_SIZE);
                    ctx.strokeStyle = "#000";
                    ctx.strokeRect(c*TILE_SIZE, r*TILE_SIZE, TILE_SIZE, TILE_SIZE);
                } else if (map[r][c] === 0) {
                    ctx.fillStyle = COLORS.DOT;
                    ctx.beginPath();
                    ctx.arc(c*TILE_SIZE + TILE_SIZE/2, r*TILE_SIZE + TILE_SIZE/2, 3, 0, Math.PI*2);
                    ctx.fill();
                }
            }
        }
    }

    function gameLoop() {
        if(!gameRunning) return;
        drawMap();
        
        pacman.update();
        pacman.draw();

        ghosts.forEach(g => { g.update(); g.draw(); });

        // Collision Check
        ghosts.forEach(g => {
            if(Math.hypot(g.x - pacman.x, g.y - pacman.y) < 10) {
                gameRunning = false;
                alert("Game Over! Score: " + score);
                location.reload();
            }
        });

        requestAnimationFrame(gameLoop);
    }

    // --- CONTROLS ---
    window.addEventListener('keydown', e => {
        if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)) e.preventDefault();
        if(e.key === "ArrowUp") { pacman.nextVx = 0; pacman.nextVy = -1; }
        if(e.key === "ArrowDown") { pacman.nextVx = 0; pacman.nextVy = 1; }
        if(e.key === "ArrowLeft") { pacman.nextVx = -1; pacman.nextVy = 0; }
        if(e.key === "ArrowRight") { pacman.nextVx = 1; pacman.nextVy = 0; }
    });

    init();
};
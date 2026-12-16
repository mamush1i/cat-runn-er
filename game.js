(function () {
    "use strict";

    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas ? canvas.getContext("2d") : null;

    const gameWrapper = document.getElementById("gameWrapper");
    const startScreen = document.getElementById("startScreen");
    const startBtn = document.getElementById("startBtn");
    const gameOverScreen = document.getElementById("gameOverScreen");
    const restartBtn = document.getElementById("restartBtn");
    const changeSkinBtn = document.getElementById("changeSkinBtn");
    const skinCards = document.querySelectorAll(".skin-card");
        let bgmStarted = false;

    function startBgm() {
        if (bgmStarted) return;
        const intro = document.getElementById("bgm-intro");
        const loop = document.getElementById("bgm-loop");
        if (!intro || !loop) return;

        intro.volume = 0.2;
        loop.volume = 0.2;

        intro.play().catch(e => console.log("Интро не запустилось:", e));

        intro.addEventListener("ended", () => {
            loop.play().catch(e => console.log("Луп не запустился:", e));
        }, { once: true });

        bgmStarted = true;
    }


    const WIDTH = 800;
    const HEIGHT = 250;

    if (canvas) {
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
    }

    function loadSprite(src) {
        const img = new Image();
        img.loaded = false;
        img.onload = () => { img.loaded = true; };
        img.src = src;
        return img;
    }

    const SKINS = {
        mimi: {
            run1: loadSprite("assets/img/white_cat_run_1.png"),
            run2: loadSprite("assets/img/white_cat_run_2.png"),
            jump: loadSprite("assets/img/white_cat_jump.png"),
            duck: loadSprite("assets/img/white_cat_duck.png"),
            dead: loadSprite("assets/img/white_cat_end_of_the_game.png")
        },
        tiger: {
            run1: loadSprite("assets/img/tiger_run_1.png"),
            run2: loadSprite("assets/img/tiger_run_2.png"),
            jump: loadSprite("assets/img/tiger_jump.png"),
            duck: loadSprite("assets/img/tiger_duck.png"),
            dead: loadSprite("assets/img/tiger_end_of_the_game.png")
        },
        bars: {
            run1: loadSprite("assets/img/meimei_run_1.png"),
            run2: loadSprite("assets/img/meimei_run_2.png"),
            jump: loadSprite("assets/img/meimei_jump.png"),
            duck: loadSprite("assets/img/meimei_duck.png"),
            dead: loadSprite("assets/img/meimei_end_of_the_game.png")
        },
        doja: {
            run1: loadSprite("assets/img/doja_run_1.png"),
            run2: loadSprite("assets/img/doja_run_2.png"),
            jump: loadSprite("assets/img/doja_jump.png"),
            duck: loadSprite("assets/img/doja_duck.png"),
            dead: loadSprite("assets/img/doja_end_of_the_game.png")
        },
        chort: {
            run1: loadSprite("assets/img/cat_run_1 1.png"),
            run2: loadSprite("assets/img/cat_run_2 1.png"),
            jump: loadSprite("assets/img/cat_jump 1.png"),
            duck: loadSprite("assets/img/cat_duck 1.png"),
            dead: loadSprite("assets/img/cat_end_of_the_game 1.png")
        }
    };

    let selectedSkin = "mimi";

    const envSprites = {
        yarn: loadSprite("assets/img/obstacle_1 1.png"),
        box: loadSprite("assets/img/obstacle_2 2.png"),
        vacuum: loadSprite("assets/img/vacuum_cleaner.png"),
        bird1: loadSprite("assets/img/bird_1 1.png"),
        bird2: loadSprite("assets/img/bird_2 1.png"),
        ground: loadSprite("assets/img/ground.png"),
        dayBg: loadSprite("assets/img/day_background.png"),
        nightBg: loadSprite("assets/img/night_background.png")
    };



    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

    function playSound(type) {
        try {
            if (!audioCtx) audioCtx = new AudioCtx();
            if (audioCtx.state === "suspended") audioCtx.resume();

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            const now = audioCtx.currentTime;

            if (type === "jump") {
                osc.type = "square";
                osc.frequency.setValueAtTime(260, now);
                osc.frequency.exponentialRampToValueAtTime(580, now + 0.14);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
                osc.start(now);
                osc.stop(now + 0.14);
            } else if (type === "score") {
                osc.type = "square";
                osc.frequency.setValueAtTime(660, now);
                osc.frequency.setValueAtTime(880, now + 0.08);
                gain.gain.setValueAtTime(0.07, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
                osc.start(now);
                osc.stop(now + 0.22);
            } else if (type === "hit") {
                osc.type = "sawtooth";
                osc.frequency.setValueAtTime(160, now);
                osc.frequency.exponentialRampToValueAtTime(45, now + 0.28);
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
                osc.start(now);
                osc.stop(now + 0.28);
            } else if (type === "click") {
                osc.type = "triangle";
                osc.frequency.setValueAtTime(450, now);
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
                osc.start(now);
                osc.stop(now + 0.06);
            }
        } catch (e) {}
    }

    const groundY = HEIGHT - 28;
    let score = 0;
    let lastMilestone = 0;
    let isStarted = false;
    let isGameOver = false;
    let lastTime = 0;

    let gameSpeed = 320;
    let distance = 0;
    let animTimer = 0;
    let runFrame = 0;

    let isNight = false;
        let nightAlpha = 0;

    let dayNightTimer = 0;
    let bgScroll = 0;

    let obstacleTimer = 0;
    let nextObstacleTime = 1.4;
    let obstacles = [];

    const STARS = [
        { x: 90, y: 38 },
        { x: 210, y: 24 },
        { x: 340, y: 48 },
        { x: 470, y: 28 },
        { x: 580, y: 44 }
    ];



    const cat = {
        x: 60,
        y: groundY - 64,
        width: 64,
        height: 64,
        dy: 0,
        jumpForce: -650,
        gravity: 1800,
        isGrounded: true,
        isDucking: false,

        jump() {
            if (this.isGrounded && !isGameOver && isStarted) {
                this.dy = this.jumpForce;
                this.isGrounded = false;
                this.isDucking = false;
                playSound("jump");

                if (window.gameProgress && typeof window.gameProgress.addJump === "function") {
                    window.gameProgress.addJump();
                }
            }
        },

        setDuck(state) {
            if (!isStarted || isGameOver) return;
            if (state && this.isGrounded) {
                this.isDucking = true;
                this.height = 42;
                this.y = groundY - this.height;
            } else if (!state && this.isDucking) {
                this.isDucking = false;
                this.height = 64;
                this.y = groundY - this.height;
            }
        },

        update(deltaTime) {
            this.dy += this.gravity * deltaTime;
            this.y += this.dy * deltaTime;

            if (this.y + this.height >= groundY) {
                this.y = groundY - this.height;
                this.dy = 0;
                this.isGrounded = true;
            }
        },

        draw() {
            if (!ctx) return;
            const skinSet = SKINS[selectedSkin] || SKINS.mimi;
            let currentImg = skinSet.run1;

            if (isGameOver && skinSet.dead.loaded) {
                currentImg = skinSet.dead;
            } else if (!this.isGrounded && skinSet.jump.loaded) {
                currentImg = skinSet.jump;
            } else if (this.isDucking && skinSet.duck.loaded) {
                currentImg = skinSet.duck;
            } else if (runFrame === 1 && skinSet.run2.loaded) {
                currentImg = skinSet.run2;
            }

            if (currentImg && currentImg.loaded) {
                ctx.drawImage(currentImg, this.x, this.y, this.width, this.height);
            } else {
                ctx.fillStyle = "#EB7A34";
                ctx.fillRect(this.x + 8, this.y + 10, 48, this.height - 10);
            }
        }
    };

    skinCards.forEach(card => {
        card.addEventListener("click", () => {
            skinCards.forEach(c => c.classList.remove("active"));
            card.classList.add("active");
            selectedSkin = card.dataset.skin;
            playSound("click");
        });
    });

    function spawnObstacle() {
        const rand = Math.random();
        if (rand < 0.28) {
            obstacles.push({ type: "yarn", x: WIDTH, y: groundY - 44, width: 44, height: 44 });
        } else if (rand < 0.54) {
            obstacles.push({ type: "box", x: WIDTH, y: groundY - 50, width: 50, height: 50 });
        } else if (rand < 0.78) {
            obstacles.push({ type: "vacuum", x: WIDTH, y: groundY - 48, width: 76, height: 48 });
        } else {
            const isLowBird = Math.random() < 0.6;
            const birdY = isLowBird ? groundY - 62 : groundY - 85;
            obstacles.push({ type: "bird", x: WIDTH, y: birdY, width: 48, height: 36 });
        }
    }



    function updateObstacles(deltaTime) {
        obstacleTimer += deltaTime;
        if (obstacleTimer >= nextObstacleTime) {
            spawnObstacle();
            obstacleTimer = 0;
            const speedFactor = 320 / gameSpeed;
            nextObstacleTime = (1.15 + Math.random() * 0.75) * Math.max(0.55, speedFactor);
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.x -= gameSpeed * deltaTime;

            if (checkCollision(cat, obs)) {
                triggerGameOver();
                return;
            }
            if (obs.x + obs.width < 0) {
                obstacles.splice(i, 1);
            }
        }
    }

    function drawObstacles() {
        if (!ctx) return;
        obstacles.forEach(obs => {
            let img = envSprites.yarn;
            if (obs.type === "box") img = envSprites.box;
            if (obs.type === "vacuum") img = envSprites.vacuum;
            if (obs.type === "bird") img = runFrame === 0 ? envSprites.bird1 : envSprites.bird2;

            if (img && img.loaded) {
                ctx.drawImage(img, obs.x, obs.y, obs.width, obs.height);
            } else {
                ctx.fillStyle = "#E53935";
                ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            }
        });
    }


        function checkCollision(c, obs) {
        const margin = 10;
        const hitX = (c.x + margin < obs.x + obs.width - margin) && (c.x + c.width - margin > obs.x + margin);
        const hitY = (c.y + margin < obs.y + obs.height - margin) && (c.y + c.height - margin > obs.y + margin);
        return hitX && hitY;
    }

    function updateScore(deltaTime) {
        distance += gameSpeed * deltaTime;
        gameSpeed += 4 * deltaTime;

        const newScore = Math.floor(distance / 10);
        if (newScore > score) {
            const diff = newScore - score;
            score = newScore;

            if (Math.floor(score / 100) > lastMilestone) {
                lastMilestone = Math.floor(score / 100);
                playSound("score");
            }

            if (window.gameProgress && typeof window.gameProgress.updateScore === "function") {
                window.gameProgress.updateScore(diff);
            }
        }
    }

    function triggerGameOver() {
        if (isGameOver) return;
        isGameOver = true;
        playSound("hit");
        draw();

        if (gameOverScreen) gameOverScreen.style.display = "flex";
        if (window.gameProgress) {
            if (typeof window.gameProgress.saveHighScore === "function") window.gameProgress.saveHighScore();
            if (typeof window.gameProgress.resetStats === "function") window.gameProgress.resetStats();
            if (typeof window.gameProgress.resetScore === "function") window.gameProgress.resetScore();
        }
    }

    document.addEventListener("keydown", function (event) {
        if (event.code === "Space" || event.code === "ArrowUp") {
            event.preventDefault();
            if (!isStarted) {
                startGame();
                return;
            }
            if (!event.repeat && !isGameOver) cat.jump();
        } else if (event.code === "ArrowDown") {
            event.preventDefault();
            cat.setDuck(true);
        }
    });

    document.addEventListener("keyup", function (event) {
        if (event.code === "ArrowDown") {
            cat.setDuck(false);
        }
    });

     if (canvas) {
        canvas.addEventListener("pointerdown", function (event) {
            event.preventDefault();
            if (!isStarted || isGameOver) return;

            const rect = canvas.getBoundingClientRect();
            const touchX = event.clientX - rect.left;

            if (touchX < rect.width / 2) {
                cat.setDuck(true);
            } else {
                cat.jump();
            }
        });

        canvas.addEventListener("pointerup", function () {
            cat.setDuck(false);
        });

        canvas.addEventListener("pointercancel", function () {
            cat.setDuck(false);
        });
    }


    function drawBackground() {
        if (!ctx) return;
        ctx.imageSmoothingEnabled = false;
        const x = -(Math.floor(bgScroll * 0.4) % WIDTH);

        if (envSprites.dayBg && envSprites.dayBg.loaded) {
            ctx.globalAlpha = 1;
            ctx.drawImage(envSprites.dayBg, x, 0, WIDTH, HEIGHT);
            ctx.drawImage(envSprites.dayBg, x + WIDTH - 1, 0, WIDTH, HEIGHT);
        }

        if (nightAlpha > 0 && envSprites.nightBg && envSprites.nightBg.loaded) {
            ctx.globalAlpha = nightAlpha;
            ctx.drawImage(envSprites.nightBg, x, 0, WIDTH, HEIGHT);
            ctx.drawImage(envSprites.nightBg, x + WIDTH - 1, 0, WIDTH, HEIGHT);
            ctx.globalAlpha = 1;
        }
    }

    function drawGround() {
        if (!ctx) return;
        if (envSprites.ground && envSprites.ground.loaded) {
            ctx.drawImage(envSprites.ground, 0, groundY - 4, WIDTH, 32);
        } else {
            ctx.fillStyle = "#2B2623";
            ctx.fillRect(0, groundY, WIDTH, 3);
        }
    }

    function update(deltaTime) {
        if (isGameOver) return;

        dayNightTimer += deltaTime;
        if (dayNightTimer >= 60) {
            isNight = !isNight;
            dayNightTimer = 0;
        }

        const targetAlpha = isNight ? 1 : 0;
        if (nightAlpha < targetAlpha) {
            nightAlpha = Math.min(1, nightAlpha + deltaTime * 0.5);
        } else if (nightAlpha > targetAlpha) {
            nightAlpha = Math.max(0, nightAlpha - deltaTime * 0.5);
        }

        bgScroll += gameSpeed * deltaTime;
        animTimer += deltaTime;
        if (animTimer >= 0.12) {
            runFrame = runFrame === 0 ? 1 : 0;
            animTimer = 0;
        }

        cat.update(deltaTime);
        updateObstacles(deltaTime);
        if (isGameOver) return;
        updateScore(deltaTime);
    }

    function draw() {
        if (!ctx) return;
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        drawBackground();
        drawGround();
        cat.draw();
        drawObstacles();
    }

    function gameLoop(timestamp) {
        if (isGameOver || !isStarted) return;
        if (lastTime === 0) lastTime = timestamp;
        const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.05);
        lastTime = timestamp;

        update(deltaTime);
        draw();

        if (!isGameOver) requestAnimationFrame(gameLoop);
    }

    function startGame() {
        playSound("click");
        startBgm();
        isStarted = true;
        if (startScreen) startScreen.style.display = "none";
        if (gameWrapper) gameWrapper.classList.remove("menu-open");
        resetGame();
    }

    function openSkinMenu() {
        playSound("click");
        isStarted = false;
        isGameOver = false;
        if (gameOverScreen) gameOverScreen.style.display = "none";
        if (startScreen) startScreen.style.display = "flex";
        if (gameWrapper) gameWrapper.classList.add("menu-open");
    }

    function resetGame() {
        score = 0;
        lastMilestone = 0;
        distance = 0;
        gameSpeed = 320;
        obstacles.length = 0;
        obstacleTimer = 0;
        nextObstacleTime = 1.4;
        dayNightTimer = 0;
        isNight = false;
        nightAlpha = 0;

        cat.height = 64;
        cat.y = groundY - cat.height;
        cat.dy = 0;
        cat.isGrounded = true;
        cat.isDucking = false;

        lastTime = 0;
        isGameOver = false;

        if (gameOverScreen) gameOverScreen.style.display = "none";
        draw();
        requestAnimationFrame(gameLoop);
    }

    if (startBtn) startBtn.addEventListener("click", startGame);
    if (restartBtn) restartBtn.addEventListener("click", resetGame);
    if (changeSkinBtn) changeSkinBtn.addEventListener("click", openSkinMenu);

    setTimeout(draw, 100);
})();

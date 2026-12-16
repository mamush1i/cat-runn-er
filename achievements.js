const ACHIEVEMENTS = [
    {
        id: 'first_jump',
        title: 'Первый прыжок',
        desc: 'Прыгнуть 1 раз',
        icon: 'assets/img/heart.png',
        condition: (stats) => stats.jumps >= 1
    },
    {
        id: 'score_100',
        title: 'Сотня!',
        desc: 'Набрать 100 очков',
        icon: 'assets/img/heart.png',
        condition: (stats) => stats.score >= 100
    },
    {
        id: 'jumps_15',
        title: 'Попрыгунчик',
        desc: 'Прыгнуть 15 раз',
        icon: 'assets/img/heart.png',
        condition: (stats) => stats.jumps >= 15
    },
    {
        id: 'score_300',
        title: 'Шустрый котик',
        desc: 'Набрать 300 очков',
        icon: 'assets/img/heart.png',
        condition: (stats) => stats.score >= 300
    },
    {
        id: 'jumps_40',
        title: 'Кот-акробат',
        desc: 'Прыгнуть 40 раз',
        icon: 'assets/img/heart.png',
        condition: (stats) => stats.jumps >= 40
    },
    {
        id: 'score_600',
        title: 'Марафонец',
        desc: 'Набрать 600 очков',
        icon: 'assets/img/heart.png',
        condition: (stats) => stats.score >= 600
    },
    {
        id: 'games_5',
        title: 'Упрямый котик',
        desc: 'Сыграть 5 раз',
        icon: 'assets/img/heart.png',
        condition: (stats) => stats.gamesPlayed >= 5
    },
    {
        id: 'score_1000',
        title: 'Легенда крыш',
        desc: 'Набрать 1000 очков',
        icon: 'assets/img/heart.png',
        condition: (stats) => stats.score >= 1000
    }
];

let highScore = parseInt(localStorage.getItem('catRunner_highScore')) || 0;
let unlockedAchievements = JSON.parse(localStorage.getItem('catRunner_unlocked')) || [];
let totalGamesPlayed = parseInt(localStorage.getItem('catRunner_games')) || 0;

function formatNumber(num) {
    return String(num).padStart(5, '0');
}

let currentScore = 0;
const scoreElement = document.getElementById('score-display');
const highScoreEl = document.getElementById('highscore-display');

function updateScore(amount = 1) {
    currentScore += amount;
    if (scoreElement) scoreElement.innerText = formatNumber(currentScore);
    checkAchievements();
}

function resetScore() {
    currentScore = 0;
    if (scoreElement) scoreElement.innerText = '00000';
}

function saveHighScore() {
    totalGamesPlayed++;
    localStorage.setItem('catRunner_games', totalGamesPlayed);
    gameStats.gamesPlayed = totalGamesPlayed;
    checkAchievements();

    if (currentScore > highScore) {
        highScore = currentScore;
        localStorage.setItem('catRunner_highScore', highScore);
        if (highScoreEl) highScoreEl.innerText = formatNumber(highScore);
    }
}

function renderAchievements() {
    const listEl = document.getElementById('achievementsList');
    const counterEl = document.getElementById('achievementsCounter');
    if (!listEl) return;

    listEl.innerHTML = '';

    ACHIEVEMENTS.forEach(ach => {
        const isUnlocked = unlockedAchievements.includes(ach.id);
        const card = document.createElement('div');
        card.className = `achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`;

        if (isUnlocked) {
            card.innerHTML = `
                <img src="${ach.icon}" alt="">
                <div class="ach-info">
                    <div class="ach-title">${ach.title}</div>
                    <div class="ach-desc">${ach.desc}</div>
                </div>
            `;
        } else {
            card.innerHTML = `
                <div class="secret-box">
                    <div class="secret-mark">??????</div>
                    <div class="secret-label">Секрет</div>
                </div>
            `;
        }

        listEl.appendChild(card);
    });

    if (counterEl) {
        counterEl.innerText = `Открыто: ${unlockedAchievements.length} / ${ACHIEVEMENTS.length}`;
    }
}

function showToast(title) {
    const toast = document.getElementById('achievementToast');
    const toastTitle = document.getElementById('toastTitle');
    if (!toast || !toastTitle) return;

    toastTitle.innerText = title;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

window.addEventListener('DOMContentLoaded', () => {
    if (highScoreEl) highScoreEl.innerText = formatNumber(highScore);
    renderAchievements();
});

let gameStats = {
    jumps: 0,
    score: 0,
    gamesPlayed: totalGamesPlayed
};

function checkAchievements() {
    gameStats.score = currentScore;

    ACHIEVEMENTS.forEach(ach => {
        if (!unlockedAchievements.includes(ach.id)) {
            if (ach.condition(gameStats)) {
                unlockAchievement(ach);
            }
        }
    });
}

function unlockAchievement(ach) {
    unlockedAchievements.push(ach.id);
    localStorage.setItem('catRunner_unlocked', JSON.stringify(unlockedAchievements));
    renderAchievements();
    showToast(ach.title);
}

window.gameProgress = {
    updateScore: updateScore,
    resetScore: resetScore,
    saveHighScore: saveHighScore,
    addJump: () => { gameStats.jumps++; checkAchievements(); },
    resetStats: () => { gameStats.jumps = 0; gameStats.score = 0; }
};

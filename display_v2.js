// [display.js] --- 1. 기본 요소 준비 ---
const resultArea = document.getElementById('result-area');
const fullscreenButton = document.getElementById('fullscreen-button');
const mainTitle = document.getElementById('main-title');
const body = document.body;
console.log("[OK] Display JS loaded successfully.");

// ⭐ 소리 활성화 상태 추적 변수
let soundEnabled = false;

// --- 2. 사운드 파일 이름 저장 ---
const soundFiles = {
    'normal-hot': 'sound_normal_hot.mp3',
    'normal-cool': 'sound_normal_cool.mp3',
    'premium-hot': 'sound_premium_hot.mp3',
    'premium-cool': 'sound_premium_cool.mp3',
    'special-hot': 'sound_special_hot.mp3',
    'special-cool': 'sound_special_cool.mp3',
    'grand-hot': 'sound_grand_hot.mp3',
    'grand-cool': 'sound_grand_cool.mp3',
};

// --- 2-1. 8가지 등급별 애니메이션 매핑 ---
const animationMap = {
    'normal-hot': 'animate__tada',
    'normal-cool': 'animate__shakeY',
    'premium-hot': 'animate__flash',
    'premium-cool': 'animate__swing',
    'special-hot': 'animate__wobble',
    'special-cool': 'animate__jello',
    'grand-hot': 'animate__pulse',
    'grand-cool': 'animate__pulse'
};

// --- 3. 제어판 신호 감지 ---
let lastDataId = null;
window.addEventListener('storage', (event) => {
    console.log("[EVENT] Storage event detected:", event.key);
    if (event.key === 'luckyNumbers' && event.newValue) {
        try {
            const newData = JSON.parse(event.newValue);
            if (newData && newData.id && newData.id !== lastDataId) {
                console.log("[EVENT] New valid data received, updating display:", newData.id);
                lastDataId = newData.id;
                updateDisplay(event.newValue);
            } else if (newData && newData.id && newData.id === lastDataId) {
                console.log("[EVENT] Duplicate data ID received, ignoring:", newData.id);
            } else {
                console.warn("[EVENT] Received data without valid ID, ignoring or handling carefully.");
            }
        } catch (e) {
            console.error("[ERROR] Error parsing storage data:", e, "Raw data:", event.newValue);
        }
    } else if (event.key === 'luckyNumbers' && !event.newValue) {
        console.log("[EVENT] Storage cleared, resetting display.");
        lastDataId = null;
        updateDisplay(null);
    }
});


// --- 4. 화면 업데이트 메인 함수 ---
function updateDisplay(dataString) {
    console.log("[FUNC] updateDisplay called.");
    if (!dataString) {
        console.log("[DEBUG] updateDisplay: Resetting display.");
        resultArea.innerHTML = '';
        body.className = '';
        mainTitle.textContent = "오늘의 행운의 주인공은?";
        mainTitle.style.display = 'block';
        body.classList.add('theme-nightsky');
        console.log("[OK] Display reset complete.");
        return;
    }

    try {
        const data = JSON.parse(dataString);
        lastDataId = data.id;
        console.log("[DEBUG] Processing data:", data);

        // 테마 및 리셋 처리
        console.log("[DEBUG] updateDisplay: Applying theme and reset logic...");
        if (!data.isAdditive || !data.numbers || data.numbers.length === 0) {
            resultArea.innerHTML = '';
            body.className = '';
        }
        body.className = '';
        body.classList.add(data.theme || 'theme-nightsky');
        console.log("[DEBUG] updateDisplay: Theme applied:", data.theme || 'theme-nightsky');

        // 제목 처리
        console.log("[DEBUG] updateDisplay: Applying title...");
        if (data.title && data.title.trim() !== '') {
            mainTitle.textContent = data.title;
            mainTitle.style.display = 'block';
        } else {
            mainTitle.style.display = 'none';
        }
        console.log("[DEBUG] updateDisplay: Title applied.");

        // 번호 없으면 종료
        if (!data.numbers || data.numbers.length === 0) {
            console.log("[DEBUG] updateDisplay: No numbers to display (reset state).");
            return;
        }

        const [rank, style] = data.rank.split('-');
        console.log("[DEBUG] updateDisplay: Rank:", rank, "Style:", style);

        // 등급별 효과 실행
        console.log("[DEBUG] updateDisplay: Triggering effects...");
        // ⭐ 등급별 효과 및 시간 조절 (일반/고급에 별 효과 복구)
        switch (rank) {
            case 'premium': // ⭐ 고급: 중앙 폭죽(cannon) -> 별(star) -> 배경 눈(snow) (5초)
                body.classList.add('spotlight-effect');
                triggerConfetti('cannon', 5000);             // 1. 중앙 폭죽
                setTimeout(() => triggerConfetti('star'), 1000); // ⭐ 2. 1초 뒤 별 터짐 (복구)
                setTimeout(() => triggerConfetti('snow', 5000), 300); // 3. 배경 눈 (5초)
                break;
            case 'special': // 특별 (변경 없음)
                body.classList.add('spotlight-effect');
                triggerConfetti('cannon');
                setTimeout(() => triggerConfetti('shoot'), 500);
                setTimeout(() => triggerConfetti('star'), 800);
                setTimeout(() => triggerConfetti('shoot'), 1100);
                setTimeout(() => triggerConfetti('star'), 1400);
                setTimeout(() => triggerConfetti('shoot'), 1700);
                setTimeout(() => triggerConfetti('star'), 2000);
                setTimeout(() => triggerConfetti('fall', 10000), 1000);
                break;
            case 'grand': // 대상 (변경 없음)
                body.classList.add('spotlight-effect');
                triggerConfetti('fireworks', 10000);
                setTimeout(() => triggerConfetti('shoot'), 500);
                setTimeout(() => triggerConfetti('star'), 800);
                setTimeout(() => triggerConfetti('shoot'), 1100);
                setTimeout(() => triggerConfetti('star'), 1400);
                setTimeout(() => triggerConfetti('shoot'), 1700);
                setTimeout(() => triggerConfetti('star'), 2000);
                setTimeout(() => triggerConfetti('snow', 10000), 1000);
                break;
            default: // ⭐ 'normal' 등급 (일반): 중앙 폭죽(cannon) -> 별(star)
                triggerConfetti('cannon', 5000);             // 1. 중앙 폭죽
                setTimeout(() => triggerConfetti('star'), 1000); // ⭐ 2. 1초 뒤 별 터짐 (복구)
                break;
        }
        console.log("[DEBUG] updateDisplay: Effects triggered.");

        // 사운드 재생
        console.log("[DEBUG] updateDisplay: Playing sound...");
        // ⭐ 사운드 재생 (canplaythrough 제거하여 지연 감소 시도)
        if (soundEnabled && soundFiles[data.rank]) {
            try {
                console.log("[DEBUG] Attempting to play sound (direct):", soundFiles[data.rank]);
                const sound = new Audio(soundFiles[data.rank]);

                // ⭐ 바로 재생 시도
                sound.play().catch(error => {
                    // NotAllowedError는 사용자 인터랙션 부족이므로 경고만 표시
                    if (error.name === 'NotAllowedError') {
                        console.warn("[WARN] Audio play prevented by browser policy (interact first).");
                    } else {
                        console.error("[ERROR] Audio play failed:", error);
                    }
                });

                // 로딩 오류 처리 (필수)
                sound.addEventListener('error', (e) => {
                    console.error("[ERROR] Audio file loading error:", soundFiles[data.rank], e);
                });

                // sound.load(); // play()가 자동으로 로드를 시작하므로 제거 가능

            } catch (e) {
                console.error("[ERROR] Audio object creation error:", e);
            }
        } else if (!soundEnabled) {
            console.log("[INFO] Sound is not enabled yet. Click the screen or fullscreen button.");
        } else {
            console.warn("[WARN] Sound file not found for rank:", data.rank);
        }
        console.log("[DEBUG] updateDisplay: Sound play attempt finished.");

        // 당첨 번호 추가
        console.log("[DEBUG] updateDisplay: Adding winner numbers...");
        const existingWinnersCount = resultArea.childElementCount;
        const remainingSlots = 10 - existingWinnersCount;
        const newWinners = data.numbers.slice(0, remainingSlots);
        console.log("[DEBUG] updateDisplay: Winners to add:", newWinners);

        newWinners.forEach(winnerNumber => {
            const winnerBox = document.createElement('div');
            winnerBox.classList.add('winner-box');
            if (style) { winnerBox.classList.add(style); }
            if (data.shape) { winnerBox.classList.add(data.shape); }
            if (rank === 'grand') { winnerBox.classList.add('grand'); }

            const animation = animationMap[data.rank];
            if (animation) {
                winnerBox.classList.add('animate__animated', animation);
                if (rank === 'grand') {
                    winnerBox.classList.add('animate__infinite');
                } else if (rank === 'special') {
                    winnerBox.classList.add('animate__repeat-3');
                }
            }
            winnerBox.textContent = winnerNumber;
            resultArea.appendChild(winnerBox);
        });
        console.log("[OK] Display update complete.");

    } catch (error) {
        console.error("[ERROR] Critical error during updateDisplay:", error, "Raw data:", dataString);
    }
}


// --- 5. 보조 함수들 ---
function triggerConfetti(type, durationInMs = 5000) {
    console.log(`[FUNC] triggerConfetti called with type: "${type}", duration: ${durationInMs}ms`);
    if (typeof confetti === 'undefined') {
        console.error("[ERROR] confetti library is not loaded!");
        return;
    }
    const duration = durationInMs;
    const animationEnd = Date.now() + duration;
    function randomInRange(min, max) { return Math.random() * (max - min) + min; }
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    try {
        if (type === 'fall' || type === 'rain') {
            console.log("[DEBUG] Triggering effect: fall/rain");
            const bgDefaults = { ...defaults, startVelocity: 15, zIndex: 0 };
            const interval = setInterval(function () {
                const timeLeft = animationEnd - Date.now();
                if (timeLeft <= 0) return clearInterval(interval);
                const particleCount = 80 * (timeLeft / duration);
                confetti(Object.assign({}, bgDefaults, { particleCount, origin: { x: randomInRange(0.1, 0.4), y: Math.random() - 0.2 } }));
                confetti(Object.assign({}, bgDefaults, { particleCount, origin: { x: randomInRange(0.6, 0.9), y: Math.random() - 0.2 } }));
            }, 200);
        } else if (type === 'shoot') {
            console.log("[DEBUG] Triggering effect: shoot");
            confetti({ ...defaults, particleCount: 100, spread: 70, origin: { y: 0.6, x: 0 }, angle: 60, ticks: 200 });
            confetti({ ...defaults, particleCount: 100, spread: 70, origin: { y: 0.6, x: 1 }, angle: 120, ticks: 200 });
        } else if (type === 'fireworks') {
            console.log("[DEBUG] Triggering effect: fireworks");
            const interval = setInterval(function () {
                const timeLeft = animationEnd - Date.now();
                if (timeLeft <= 0) return clearInterval(interval);
                confetti({
                    ...defaults,
                    particleCount: 100,
                    startVelocity: 30,
                    spread: 120,
                    gravity: 0.8,
                    origin: { x: Math.random(), y: 0.9 + Math.random() * 0.1 },
                    ticks: 300,
                });
            }, 350);
        } else if (type === 'cannon') {
            console.log("[DEBUG] Triggering effect: cannon");
            const cannonDefaults = { ...defaults, origin: { y: 0.7 } };
            function fire(particleRatio, opts) { confetti(Object.assign({}, cannonDefaults, opts, { particleCount: Math.floor(200 * particleRatio) })); }
            fire(0.25, { spread: 26, startVelocity: 55 });
            fire(0.2, { spread: 60 });
            fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
            fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
            fire(0.1, { spread: 120, startVelocity: 45 });
        } else if (type === 'snow') {
            console.log("[DEBUG] Triggering effect: snow");
            const snowDefaults = { ...defaults, zIndex: 0 };
            const interval = setInterval(function () {
                const timeLeft = animationEnd - Date.now();
                if (timeLeft <= 0) return clearInterval(interval);
                const particleCount = 60 * (timeLeft / duration);
                confetti({
                    ...snowDefaults,
                    startVelocity: 0,
                    particleCount: particleCount,
                    origin: { x: Math.random(), y: Math.random() - 0.2 },
                    colors: ['#FFFFFF', '#F0F0F0', '#E0E0E0'],
                    shapes: ['circle'],
                    gravity: randomInRange(0.6, 0.8),
                    scalar: randomInRange(0.5, 1.2),
                    drift: randomInRange(-0.5, 0.5)
                });
            }, 200);
        } else if (type === 'star') {
            console.log("[DEBUG] Triggering effect: star");
            const starDefaults = {
                ...defaults,
                spread: 360, ticks: 100, gravity: 0, decay: 0.94,
                startVelocity: 30, shapes: ['star'],
                colors: ['#FFE400', '#FFD000', '#FFFA00', '#FFFFFF']
            };
            confetti(Object.assign({}, starDefaults, { particleCount: 80, scalar: 1.3, shapes: ['star'] }));
            confetti(Object.assign({}, starDefaults, { particleCount: 30, scalar: 0.8, shapes: ['circle'] }));
        } else {
            console.warn("[WARN] Unknown confetti type:", type);
        }
    } catch (e) {
        console.error(`[ERROR] Error occurred inside triggerConfetti for type "${type}":`, e);
    }
}


// [display.js] --- 로고 이미지 자동 숨김/표시 기능 (수정) ---
document.addEventListener('DOMContentLoaded', () => {
    console.log("[EVENT] DOMContentLoaded, checking logos.");
    function handleLogoVisibility(logoId) {
        const logoImg = document.querySelector(`#${logoId} img`);
        const logoContainer = document.getElementById(logoId);

        if (logoImg && logoContainer) {
            // ⭐ 이미지 로딩 성공 시: display: block 으로 보이게 함
            logoImg.onload = () => {
                logoContainer.style.display = 'block'; // none -> block
                console.log(`[OK] ${logoId} image loaded. Showing.`);
            };

            // ⭐ 이미지 로딩 실패 시: display: none 유지 (CSS 기본값)
            logoImg.onerror = () => {
                logoContainer.style.display = 'none'; // 명시적으로 숨김 처리
                console.log(`[INFO] ${logoId} image failed. Remains hidden.`);
            };

            // 초기 상태 확인 (캐시 등) - 로딩 실패 시 확실히 숨김
            if (logoImg.complete) {
                if (logoImg.naturalHeight !== 0 && logoImg.naturalWidth !== 0) { // 성공
                    logoContainer.style.display = 'block';
                    console.log(`[OK] ${logoId} image already complete. Showing.`);
                } else { // 실패
                    console.log(`[INFO] ${logoId} seems already failed (complete but no size). Remains hidden.`);
                    logoContainer.style.display = 'none'; // 명시적 숨김
                }
            } else if (!logoImg.getAttribute('src') || logoImg.getAttribute('src') === "") {
                console.log(`[INFO] ${logoId} has no src. Remains hidden.`);
                logoContainer.style.display = 'none'; // 명시적 숨김
            }
            // else: 아직 로딩 중 -> onload / onerror 기다림

        } else {
            console.log(`[WARN] ${logoId} container or img not found.`);
            if (logoContainer) logoContainer.style.display = 'none'; // 컨테이너만 있어도 숨김
        }
    }

    handleLogoVisibility('logo-left');
    handleLogoVisibility('logo-right');
});
// --- 기능 끝 ---

// --- 전체 화면 기능 ---
document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        console.log("[DEBUG] Entered fullscreen, hiding button.");
        if (fullscreenButton) fullscreenButton.style.display = 'none';
    } else {
        console.log("[DEBUG] Exited fullscreen, showing button.");
        if (fullscreenButton) fullscreenButton.style.display = 'block';
    }
});
document.addEventListener('webkitfullscreenchange', () => {
    if (document.webkitFullscreenElement) {
        console.log("[DEBUG] Entered webkit fullscreen, hiding button.");
        if (fullscreenButton) fullscreenButton.style.display = 'none';
    } else {
        console.log("[DEBUG] Exited webkit fullscreen, showing button.");
        if (fullscreenButton) fullscreenButton.style.display = 'block';
    }
});

// ⭐ 전체 화면 버튼 클릭 리스너를 DOMContentLoaded 안으로 이동
if (fullscreenButton) {
    fullscreenButton.addEventListener('click', () => {
        console.log("[EVENT] Fullscreen button clicked!"); // 이제 클릭 시 이 메시지가 떠야 합니다.
        try {
            if (!document.fullscreenElement && !document.webkitFullscreenElement) {
                console.log("[DEBUG] Requesting fullscreen...");
                if (document.documentElement.requestFullscreen) {
                    document.documentElement.requestFullscreen().catch(err => console.error("[ERROR] requestFullscreen failed:", err));
                } else if (document.documentElement.webkitRequestFullscreen) {
                    document.documentElement.webkitRequestFullscreen();
                    console.log("[DEBUG] webkitRequestFullscreen called.");
                } else {
                    console.warn("[WARN] Fullscreen API not supported.");
                }
            } else {
                console.log("[DEBUG] Exiting fullscreen...");
                if (document.exitFullscreen) {
                    document.exitFullscreen().catch(err => console.error("[ERROR] exitFullscreen failed:", err));
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                    console.log("[DEBUG] webkitExitFullscreen called.");
                } else {
                    console.warn("[WARN] Exit Fullscreen API not supported.");
                }
            }
        } catch (e) {
            console.error("[ERROR] Error in fullscreen button click handler:", e);
        }
    });
    console.log("[OK] Fullscreen button event listener attached."); // 페이지 로드 시 이 메시지가 떠야 합니다.
} else {
    console.error("[ERROR] Fullscreen button element not found!");
}

// --- 로고 이미지 자동 숨김/표시 기능 ---
// --- ⭐ 클릭/터치 시 소리 활성화 ---
function enableSoundOnClick() {
    if (!soundEnabled) {
        soundEnabled = true;
        console.log("[OK] Sound enabled by user interaction.");
        // 테스트용으로 짧은 소리 재생 시도 (브라우저 정책 우회 목적)
        try {
            const testSound = new Audio(); // 빈 오디오 객체
            testSound.volume = 0; // 소리 안 나게
            testSound.play().catch(() => { }); // 오류 무시하고 재생 시도
        } catch (e) { }
        // 이벤트 리스너 제거 (한 번만 실행되도록)
        document.body.removeEventListener('click', enableSoundOnClick);
        document.body.removeEventListener('touchend', enableSoundOnClick);
        if (fullscreenButton) fullscreenButton.removeEventListener('click', enableSoundOnClick);
    }
}
// 페이지 아무 곳이나 클릭, 터치, 또는 전체화면 버튼 클릭 시 활성화
document.body.addEventListener('click', enableSoundOnClick);
document.body.addEventListener('touchend', enableSoundOnClick); // 모바일 터치 대응
if (fullscreenButton) {
    fullscreenButton.addEventListener('click', enableSoundOnClick); // 전체화면 버튼 클릭으로도 활성화
}
// --- 소리 활성화 로직 끝 ---

// --- 6. 페이지 첫 로드 시 실행 ---
console.log("[INIT] Initializing display...");
localStorage.removeItem('luckyNumbers');
const defaultState = {
    numbers: [],
    title: "오늘의 행운의 주인공은?",
    theme: "theme-nightsky",
    shape: "shape-square",
    isAdditive: false,
    rank: 'normal-hot',
    id: 'reset'
};
try {
    updateDisplay(JSON.stringify(defaultState));
    console.log("[OK] Initial display set successfully.");
} catch (e) {
    console.error("[ERROR] Failed to set initial display:", e);
}

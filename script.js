// -- ELEMENTS --
// Tabs
const tabTimer = document.getElementById('tabTimer');
const tabStopwatch = document.getElementById('tabStopwatch');

// Timer UI
const setupMode = document.getElementById('setupMode');
const runningMode = document.getElementById('runningMode');
const timeInput = document.getElementById('timeInput');
const addBtns = document.querySelectorAll('.add-btn');
const timeLeftDisplay = document.getElementById('timeLeft');

// Stopwatch UI
const stopwatchMode = document.getElementById('stopwatchMode');
const stopwatchDisplay = document.getElementById('stopwatchDisplay');

// Footers
const timerFooter = document.getElementById('timerFooter');
const stopwatchFooter = document.getElementById('stopwatchFooter');

// Header Controls
const themeBtn = document.getElementById('themeBtn');
const colorMenu = document.getElementById('colorMenu');
const volumeBtn = document.getElementById('volumeBtn');
const volumeIcon = document.getElementById('volumeIcon');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const fullscreenIcon = document.getElementById('fullscreenIcon');

// Timer Controls
const startBtn = document.getElementById('startBtn');
const runningControls = document.getElementById('runningControls');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const pauseIcon = document.getElementById('pauseIcon');

// Stopwatch Controls
const swStartBtn = document.getElementById('swStartBtn');
const swRunningControls = document.getElementById('swRunningControls');
const swPauseBtn = document.getElementById('swPauseBtn');
const swResetBtn = document.getElementById('swResetBtn');
const swPauseIcon = document.getElementById('swPauseIcon');

// SVG Ring
const circle = document.querySelector('.progress-ring__circle');
const radius = circle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;

circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = circumference; // Start empty

// -- TIMER STATE --
let totalTimeInSeconds = parseInt(localStorage.getItem('savedTimer')) || 300;
let timeRemaining = 0;
let isTimerRunning = false;
let timerInterval = null;
let timerEndTime = 0;

// -- AUDIO & SETTINGS --
let isMuted = false;
const alarmAudio = new Audio('timer-terminer.mp3');

function playAlarm() {
    if (isMuted) return;
    alarmAudio.currentTime = 0;
    alarmAudio.play().catch(err => console.log("Lỗi phát âm thanh:", err));
}

volumeBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    alarmAudio.muted = isMuted;
    if (isMuted) {
        volumeIcon.textContent = 'volume_off';
    } else {
        volumeIcon.textContent = 'volume_up';
    }
});

fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log(`Error attempting to enable fullscreen: ${err.message}`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
});

document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        fullscreenIcon.textContent = 'fullscreen_exit';
    } else {
        fullscreenIcon.textContent = 'fullscreen';
    }
});

// -- STOPWATCH STATE --
let swStartTime = 0;
let swElapsedTime = 0;
let isSwRunning = false;
let swInterval = null;

// -- TAB LOGIC --
tabTimer.addEventListener('click', () => {
    tabTimer.classList.add('active');
    tabStopwatch.classList.remove('active');
    
    // Show Timer UI
    if (isTimerRunning || timeRemaining > 0) {
        setupMode.style.display = 'none';
        runningMode.style.display = 'flex';
        startBtn.style.display = 'none';
        runningControls.style.display = 'flex';
    } else {
        setupMode.style.display = 'flex';
        runningMode.style.display = 'none';
        startBtn.style.display = 'flex';
        runningControls.style.display = 'none';
    }
    stopwatchMode.style.display = 'none';
    
    timerFooter.style.display = 'flex';
    stopwatchFooter.style.display = 'none';
});

tabStopwatch.addEventListener('click', () => {
    tabStopwatch.classList.add('active');
    tabTimer.classList.remove('active');
    
    // Show Stopwatch UI
    setupMode.style.display = 'none';
    runningMode.style.display = 'none';
    stopwatchMode.style.display = 'flex';
    
    timerFooter.style.display = 'none';
    stopwatchFooter.style.display = 'flex';
    
    if (isSwRunning || swElapsedTime > 0) {
        swStartBtn.style.display = 'none';
        swRunningControls.style.display = 'flex';
    } else {
        swStartBtn.style.display = 'flex';
        swRunningControls.style.display = 'none';
    }
});

// -- FORMATTING UTILS --
function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatStopwatch(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);
    
    if (m > 0) {
        return `${m}:${s.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
    }
    return `${s}.${centiseconds.toString().padStart(2, '0')}`;
}

function parseTime(timeStr) {
    let digits = timeStr.replace(/\D/g, '');
    if (!digits) return 0;
    
    if (timeStr.includes(':')) {
        const parts = timeStr.split(':');
        return parseInt(parts[0] || 0) * 60 + parseInt(parts[1] || 0);
    }
    
    if (digits.length <= 2) {
        return parseInt(digits) * 60;
    } else {
        let s = parseInt(digits.slice(-2));
        let m = parseInt(digits.slice(0, -2));
        return m * 60 + s;
    }
}

// -- TIMER LOGIC --
timeInput.addEventListener('blur', () => {
    let parsed = parseTime(timeInput.value);
    if (parsed < 0) parsed = 0;
    totalTimeInSeconds = parsed;
    localStorage.setItem('savedTimer', totalTimeInSeconds);
    timeInput.value = formatTime(totalTimeInSeconds);
});

timeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        timeInput.blur();
        startBtn.click();
    }
});

addBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const addSeconds = parseInt(btn.getAttribute('data-add'));
        totalTimeInSeconds += addSeconds;
        if (totalTimeInSeconds < 0) totalTimeInSeconds = 0;
        localStorage.setItem('savedTimer', totalTimeInSeconds);
        timeInput.value = formatTime(totalTimeInSeconds);
    });
});

function setProgress(percent) {
    // Đảm bảo percent nằm trong khoảng 0-100
    percent = Math.max(0, Math.min(100, percent));
    
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

function updateTimer() {
    if (!isTimerRunning) return;
    
    const now = Date.now();
    timeRemaining = (timerEndTime - now) / 1000;
    
    if (timeRemaining <= 0) {
        timeRemaining = 0;
        isTimerRunning = false;
        clearInterval(timerInterval);
        timeLeftDisplay.textContent = "0:00";
        document.title = "Hết giờ! - Web Timer";
        setProgress(0);
        playAlarm();
        return;
    }
    
    timeLeftDisplay.textContent = formatTime(timeRemaining);
    document.title = `(${formatTime(timeRemaining)}) Web Timer`;
    const percent = (timeRemaining / totalTimeInSeconds) * 100;
    setProgress(percent);
}

startBtn.addEventListener('click', () => {
    totalTimeInSeconds = parseTime(timeInput.value);
    if (totalTimeInSeconds <= 0) return;
    localStorage.setItem('savedTimer', totalTimeInSeconds);
    
    timeRemaining = totalTimeInSeconds;
    timerEndTime = Date.now() + timeRemaining * 1000;
    isTimerRunning = true;
    
    setupMode.style.display = 'none';
    startBtn.style.display = 'none';
    
    runningMode.style.display = 'flex';
    runningControls.style.display = 'flex';
    pauseIcon.textContent = 'pause';
    
    timeLeftDisplay.textContent = formatTime(timeRemaining);
    document.title = `(${formatTime(timeRemaining)}) Web Timer`;
    setProgress(100);
    
    clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 50);
});

pauseBtn.addEventListener('click', () => {
    if (isTimerRunning) {
        isTimerRunning = false;
        clearInterval(timerInterval);
        pauseIcon.textContent = 'play_arrow';
    } else {
        if (timeRemaining > 0) {
            isTimerRunning = true;
            timerEndTime = Date.now() + timeRemaining * 1000;
            timerInterval = setInterval(updateTimer, 50);
            pauseIcon.textContent = 'pause';
        }
    }
});

resetBtn.addEventListener('click', () => {
    isTimerRunning = false;
    clearInterval(timerInterval);
    timeRemaining = 0;
    
    runningMode.style.display = 'none';
    runningControls.style.display = 'none';
    
    setupMode.style.display = 'flex';
    startBtn.style.display = 'flex';
    
    timeInput.value = formatTime(totalTimeInSeconds);
    document.title = "Web Timer";
});

// -- STOPWATCH LOGIC --
function updateStopwatch() {
    if (!isSwRunning) return;
    const now = Date.now();
    swElapsedTime = now - swStartTime;
    stopwatchDisplay.textContent = formatStopwatch(swElapsedTime);
}

swStartBtn.addEventListener('click', () => {
    isSwRunning = true;
    swStartTime = Date.now() - swElapsedTime;
    
    swStartBtn.style.display = 'none';
    swRunningControls.style.display = 'flex';
    swPauseIcon.textContent = 'pause';
    
    clearInterval(swInterval);
    swInterval = setInterval(updateStopwatch, 10);
});

swPauseBtn.addEventListener('click', () => {
    if (isSwRunning) {
        isSwRunning = false;
        clearInterval(swInterval);
        swPauseIcon.textContent = 'play_arrow';
    } else {
        isSwRunning = true;
        swStartTime = Date.now() - swElapsedTime;
        swInterval = setInterval(updateStopwatch, 10);
        swPauseIcon.textContent = 'pause';
    }
});

swResetBtn.addEventListener('click', () => {
    isSwRunning = false;
    clearInterval(swInterval);
    swElapsedTime = 0;
    stopwatchDisplay.textContent = "0.00";
    
    swRunningControls.style.display = 'none';
    swStartBtn.style.display = 'flex';
});

// Init
timeInput.value = formatTime(totalTimeInSeconds);
stopwatchDisplay.textContent = "0.00";

// -- THEME LOGIC --
const themes = [
    { name: 'blue', color: '#8ab4f8' },
    { name: 'red', color: '#f28b82' },
    { name: 'orange', color: '#fbbc04' },
    { name: 'green', color: '#81c995' },
    { name: 'purple', color: '#c58af9' },
    { name: 'yellow', color: '#fde293' },
    { name: 'cyan', color: '#78d9ec' },
    { name: 'pink', color: '#f48fb1' }
];
let currentThemeIndex = parseInt(localStorage.getItem('savedTheme')) || 0;

function applyTheme(index) {
    const theme = themes[index];
    document.documentElement.style.setProperty('--primary-color', theme.color);
    localStorage.setItem('savedTheme', index);
    
    // Cập nhật trạng thái active trong menu
    document.querySelectorAll('.color-swatch').forEach((swatch, i) => {
        if (i === index) swatch.classList.add('active');
        else swatch.classList.remove('active');
    });
}

// Khởi tạo menu màu
themes.forEach((theme, index) => {
    const swatch = document.createElement('div');
    swatch.classList.add('color-swatch');
    swatch.style.backgroundColor = theme.color;
    swatch.title = theme.name;
    swatch.addEventListener('click', () => {
        currentThemeIndex = index;
        applyTheme(index);
        colorMenu.style.display = 'none'; // Đóng menu sau khi chọn
    });
    colorMenu.appendChild(swatch);
});

applyTheme(currentThemeIndex);

themeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    colorMenu.style.display = colorMenu.style.display === 'none' ? 'grid' : 'none';
});

// Đóng menu khi bấm ra ngoài
document.addEventListener('click', (e) => {
    if (!themeBtn.contains(e.target) && !colorMenu.contains(e.target)) {
        colorMenu.style.display = 'none';
    }
});

// -- KEYBOARD SHORTCUTS --
document.addEventListener('keydown', (e) => {
    if (document.activeElement.tagName === 'INPUT') return;
    
    const key = e.key.toLowerCase();
    
    if (key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (setupMode.style.display !== 'none') {
            startBtn.click();
        } else if (isTimerRunning) {
            pauseBtn.click();
        } else if (timeRemaining > 0) {
            pauseBtn.click();
        }
    } else if (key === 'r') {
        if (setupMode.style.display === 'none') resetBtn.click();
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (setupMode.style.display !== 'none') {
            totalTimeInSeconds += 1;
            localStorage.setItem('savedTimer', totalTimeInSeconds);
            timeInput.value = formatTime(totalTimeInSeconds);
        }
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (setupMode.style.display !== 'none') {
            totalTimeInSeconds -= 1;
            if (totalTimeInSeconds < 0) totalTimeInSeconds = 0;
            localStorage.setItem('savedTimer', totalTimeInSeconds);
            timeInput.value = formatTime(totalTimeInSeconds);
        }
    }
});

const player = document.getElementById('player');
const v = document.getElementById('video');
const play = document.getElementById('playPause');
const seek = document.getElementById('seek');
const time = document.getElementById('time');
const mute = document.getElementById('muteBtn');
const volume = document.getElementById('volume');
const fs = document.getElementById('fullscreen');

const hintLeft = player.querySelector('.seek-hint--left');
const hintRight = player.querySelector('.seek-hint--right');

function flashHint(el) {
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
}

v.addEventListener('dblclick', (e) => {
    const rect = v.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const w = rect.width;

    if (clickX < w * 0.33) {
        v.currentTime = Math.max(0, v.currentTime - 10);
        flashHint(hintLeft);
    } else if (clickX > w * 0.67) {
        v.currentTime = Math.min(v.duration, v.currentTime + 10);
        flashHint(hintRight);
    } else {
        fs.click();
    }
});

// play / pause
play.addEventListener('click', () => v.paused ? v.play() : v.pause());
v.addEventListener('play', () => { play.textContent = '⏸'; player.classList.remove('paused'); });
v.addEventListener('pause', () => { play.textContent = '▶'; player.classList.add('paused'); });

// تک‌کلیک روی ویدئو = play/pause
v.addEventListener('click', () => v.paused ? v.play() : v.pause());
// متادیتا -> تنظیم max نوار پیشرفت
v.addEventListener('loadedmetadata', () => {
    seek.max = v.duration;
    updateTime(); fillSeek();
});



// پیشرفت پخش
v.addEventListener('timeupdate', () => {
    seek.value = v.currentTime;
    updateTime();
    fillSeek();
});

// درگ نوار پیشرفت -> seek (اینجا Range Request جدید به API می‌خورد)
seek.addEventListener('input', () => {
    v.currentTime = seek.value;
    fillSeek();
});

// صدا
mute.addEventListener('click', () => {
    v.muted = !v.muted;
    mute.textContent = v.muted ? '🔇' : '🔊';
});
volume.addEventListener('input', () => {
    v.volume = volume.value;
    v.muted = volume.value == 0;
    mute.textContent = v.muted ? '🔇' : '🔊';
    fillVolume();
});


fillVolume();
// فول‌اسکرین - cross-browser
fs.addEventListener('click', () => {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        (player.requestFullscreen || player.webkitRequestFullscreen).call(player);
    } else {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    }
});


// -- helper ها ---
function updateTime() {
    time.textContent = `${fmt(v.currentTime)} / ${fmt(v.duration || 0)}`;
}
function fmt(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
}
// پر کردن بخش طی‌شده نوار پیشرفت با رنگ
function fillSeek() {
    const pct = (seek.value / (seek.max || 1)) * 100;
    seek.style.background = `linear-gradient(to right, #e50914 ${pct}%, rgba(255,255,255,.3) ${pct}%)`;
}

function fillVolume() {
    const pct = volume.value * 100;
    volume.style.background =
        `linear-gradient(to right, #e50914 ${pct}%, rgba(255,255,255,.3) ${pct}%)`;
}


// اضافه کن به انتهای کد قبلی
document.addEventListener('keydown', (e) => {
    // جلوگیری از اجرا وقتی focus روی input/textarea هست
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

    switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
            e.preventDefault();
            play.click();
            break;

        case 'f':
            e.preventDefault();
            fs.click();
            break;

        case 'm':
            e.preventDefault();
            mute.click();
            break;

        case 'arrowleft':
            e.preventDefault();
            v.currentTime = Math.max(0, v.currentTime - 5);
            flashHint(hintLeft);
            break;

        case 'arrowright':
            e.preventDefault();
            v.currentTime = Math.min(v.duration, v.currentTime + 5);
            flashHint(hintRight);
            break;

        case 'arrowup':
            e.preventDefault();
            v.volume = Math.min(1, v.volume + 0.05);
            break;

        case 'arrowdown':
            e.preventDefault();
            v.volume = Math.max(0, v.volume - 0.05);
            break;

        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
            e.preventDefault();
            v.currentTime = (v.duration * parseInt(e.key)) / 10;
            break;
    }
});


// اضافه کن به انتهای کد JS
let hideTimeout;

function showControls() {
    document.querySelector('.controls').style.opacity = '1';
    document.querySelector('.controls').style.pointerEvents = 'auto';
    document.body.style.cursor = 'default';

    clearTimeout(hideTimeout);
    hideTimeout = setTimeout(hideControls, 3000); // مخفی شدن بعد از 3 ثانیه
}

function hideControls() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        document.querySelector('.controls').style.opacity = '0';
        document.querySelector('.controls').style.pointerEvents = 'none';
        document.body.style.cursor = 'none';
    }
}

// نمایش کنترل‌ها با حرکت موس
document.querySelector('.player').addEventListener('mousemove', showControls);

// مخفی کردن فوری با خروج موس از player
document.querySelector('.player').addEventListener('mouseleave', () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
        clearTimeout(hideTimeout);
        hideControls();
    }
});

// نمایش کنترل‌ها با خروج از fullscreen
document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
        clearTimeout(hideTimeout);
        document.querySelector('.controls').style.opacity = '';
        document.querySelector('.controls').style.pointerEvents = '';
        document.body.style.cursor = '';
    }
});

document.addEventListener('webkitfullscreenchange', () => {
    if (!document.webkitFullscreenElement) {
        clearTimeout(hideTimeout);
        document.querySelector('.controls').style.opacity = '';
        document.querySelector('.controls').style.pointerEvents = '';
        document.body.style.cursor = '';
    }
});

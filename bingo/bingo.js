(() => {
    'use strict';
    const { items, boards } = BingoData;
    const storageKey = 'christmas-bingo-12-v1';
    const isPlay = new URLSearchParams(location.search).get('view') === 'play';
    document.body.classList.add(isPlay ? 'play-screen' : 'teacher-screen');
    document.querySelector('.teacher-panel').hidden = isPlay;
    document.querySelector('.winner-panel').hidden = isPlay;
    document.getElementById('download').hidden = isPlay;
    document.getElementById('teacher-link').hidden = !isPlay;
    document.getElementById('play-link').hidden = isPlay;
    if (isPlay) {
        document.getElementById('teacher-link').target = 'bingo-teacher';
    } else {
        window.name = 'bingo-teacher';
    }
    const text = {
            title: isPlay ? 'Christmas Bingo' : 'Bingo · Teacher view',
            intro: isPlay ? 'Match all 12 pictures on your printed card.' : 'Open the Play screen and move it to your classroom display. Both screens sync in this browser.',
            'language-label': 'Language', 'name-label': 'Show the word', draw: 'Next picture',
            undo: 'Undo', speak: 'Listen', 
            'teacher-label': '24 printed cards',
            'teacher-help': 'Numbers match the printed cards. Each count shows how many pictures have been drawn.',
            'history-label': 'Pictures already drawn', download: 'Download the 24 cards and large pictures',
            reset: 'New game', 'reset-title': 'Start a new game?',
            'reset-copy': 'This will clear all the pictures drawn in this game.',
            'cancel-reset': 'Keep playing', 'confirm-reset': 'New game',
            ready: 'Ready? Reveal the first picture.', done: 'All 30 pictures have been drawn.',
            none: 'No bingo yet. Keep playing!', card: 'Card', drawn: 'pictures drawn',
            bingo: 'Bingo!', unsaved: 'This browser cannot save the game. Keep this page open.',
    };
    let history = [];
    let showName = false;
    let canSave = true;
    let revealUntil = 0;
    let revealTimer;
    const revealDuration = 2200;
    function winningCards(pictures) {
        const called = new Set(pictures);
        return boards.map((board, index) => board.every(id => called.has(id)) ? index + 1 : null).filter(Boolean);
    }
    function readSavedGame() {
        try {
            const saved = JSON.parse(localStorage.getItem(storageKey));
            if (saved && Array.isArray(saved.history) &&
                saved.history.every(id => Number.isInteger(id) && id >= 0 && id < items.length) &&
                new Set(saved.history).size === saved.history.length) {
                history = saved.history;
                revealUntil = Number.isFinite(saved.revealUntil) ? Math.min(saved.revealUntil, Date.now() + revealDuration) : 0;
                showName = saved.showName === true;
            }
        } catch { canSave = false; }
    }
    readSavedGame();

    const $ = id => document.getElementById(id);
    function save() {
        try { localStorage.setItem(storageKey, JSON.stringify({ history, showName, revealUntil })); }
        catch { canSave = false; }
    }
    function image(id) {
        const img = document.createElement('img');
        img.src = 'assets/' + id + '.png';
        img.alt = items[id].en;
        return img;
    }
    function render() {
        clearTimeout(revealTimer);
        const revealing = history.length > 0 && revealUntil > Date.now();
        const visibleHistory = revealing ? history.slice(0, -1) : history;
        const t = text;
        Object.keys(t).forEach(id => { if ($(id)) $(id).textContent = t[id]; });
        $('show-name').checked = showName;
        $('counter').textContent = visibleHistory.length + ' / 30 ' + t.drawn;
        $('picture').replaceChildren();
        const current = history.at(-1);
        if (current !== undefined) {
            const img = image(current);
            if (revealing && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
                img.className = 'revealing-picture';
                img.style.animationDelay = '-' + (revealDuration - (revealUntil - Date.now())) + 'ms';
            }
            img.setAttribute('aria-hidden', String(revealing));
            $('picture').append(img);
        }
        else {
            const ready = document.createElement('span');
            ready.className = 'ready';
            ready.textContent = '✶';
            ready.setAttribute('aria-hidden', 'true');
            $('picture').append(ready);
        }
        $('word').textContent = current === undefined ? '' : items[current].en;
        $('word').hidden = !showName || current === undefined || revealing;
        $('draw-status').textContent = !canSave ? t.unsaved : history.length === 30 ? t.done : current === undefined ? t.ready : '';
        const completed = winningCards(visibleHistory);
        const gameOver = winningCards(history).length > 0;
        $('draw').disabled = revealing || gameOver || history.length === 30;
        if (revealing) $('draw-status').textContent = 'Revealing the next picture…';
        else if (gameOver) $('draw-status').textContent = 'Bingo! The game is complete.';
        $('draw').textContent = revealing ? 'Revealing…' : gameOver ? 'Game complete' : 'Next picture';
        $('undo').disabled = history.length === 0 || revealing || gameOver;
        $('speak').disabled = current === undefined || revealing || !('speechSynthesis' in window);
        const called = new Set(visibleHistory);
        $('celebration').hidden = !isPlay || completed.length === 0;
        $('celebration-cards').textContent = completed.map(n => 'Card ' + String(n).padStart(2, '0')).join(' · ');
        $('show-name').disabled = revealing;
        document.querySelector('.winner-panel').classList.toggle('has-winners', completed.length > 0);
        $('winner-title').textContent = completed.length ? 'Bingo!' : 'Waiting for bingo';
        $('winner-help').textContent = completed.length ? 'All 12 pictures drawn. Check these printed cards!' : 'Complete all 12 pictures on your printed card.';
        $('winners').replaceChildren(...completed.map(number => {
            const badge = document.createElement('span');
            badge.className = 'winner-card';
            const label = document.createElement('span');
            label.textContent = 'Card';
            const value = document.createElement('strong');
            value.textContent = String(number).padStart(2, '0');
            badge.append(label, value);
            return badge;
        }));
        $('boards').replaceChildren();
        boards.forEach((board, index) => {
            const count = board.filter(id => called.has(id)).length;
            const card = document.createElement('article');
            card.className = 'board' + (count === 12 ? ' complete' : '');
            const heading = document.createElement('h3');
            heading.textContent = t.card + ' ' + String(index + 1).padStart(2, '0');
            const score = document.createElement('span');
            score.textContent = count + '/12';
            heading.append(score);
            const grid = document.createElement('div');
            grid.className = 'board-grid';
            board.forEach(id => {
                const img = image(id);
                if (called.has(id)) img.className = 'called';
                grid.append(img);
            });
            card.append(heading, grid);
            $('boards').append(card);
        });
        $('history').replaceChildren(...visibleHistory.map(image));
        $('history-empty').hidden = visibleHistory.length > 0;
        if (revealing) revealTimer = setTimeout(render, Math.max(0, revealUntil - Date.now()) + 20);
    }
    $('draw').addEventListener('click', () => {
        readSavedGame();
        if (revealUntil > Date.now() || winningCards(history).length) return;
        const remaining = items.filter(item => !history.includes(item.id));
        if (!remaining.length) return;
        history.push(remaining[Math.floor(Math.random() * remaining.length)].id);
        revealUntil = Date.now() + revealDuration;
        save();
        render();
    });
    $('undo').addEventListener('click', () => { readSavedGame(); if (revealUntil > Date.now() || winningCards(history).length) return; history.pop(); revealUntil = 0; save(); render(); });
    $('show-name').addEventListener('change', event => { readSavedGame(); showName = event.target.checked; save(); render(); });
    $('speak').addEventListener('click', () => {
        const current = history.at(-1);
        if (current === undefined || !('speechSynthesis' in window)) return;
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(items[current].en);
        utterance.lang = 'en-GB';
        utterance.rate = 0.8;
        speechSynthesis.speak(utterance);
    });
    $('reset').addEventListener('click', () => $('reset-dialog').showModal());
    $('reset-dialog').addEventListener('close', () => {
        if ($('reset-dialog').returnValue !== 'reset') return;
        history = [];
        revealUntil = 0;
        save();
        render();
    });
    window.addEventListener('storage', event => {
        if (event.key !== storageKey) return;
        readSavedGame();
        render();
    });
    $('fullscreen').addEventListener('click', async () => {
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
        } catch {
            $('draw-status').textContent = 'Use your browser’s full screen option to expand this screen.';
        }
    });
    document.addEventListener('fullscreenchange', () => {
        $('fullscreen').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
    });
    for (let i = 0; i < 36; i++) {
        const piece = document.createElement('span');
        piece.style.setProperty('--x', (i * 37 % 100) + '%');
        piece.style.setProperty('--delay', (i % 7 * 0.08) + 's');
        piece.style.setProperty('--color', ['#f2cd72', '#f4cbd0', '#bcdacb', '#ffffff'][i % 4]);
        $('confetti').append(piece);
    }
    render();
})();

(() => {
    'use strict';
    const themes = globalThis.MemoryThemes;
    const themePicker = document.getElementById('theme');
    let currentTheme = themes ? themePicker.value : null;
    let pendingTheme = currentTheme;
    let items = themes ? themes[currentTheme].items : BingoData.items;
    const board = document.getElementById('board');
    const status = document.getElementById('status');
    const dialog = document.getElementById('restart-dialog');
    let cards = [];
    let selected = [];
    let matched = new Set();
    let attempts = 0;
    let hideTimer = null;

    function updateScore() {
        document.getElementById('pairs').textContent = matched.size;
        document.getElementById('moves').textContent = attempts;
    }

    function reveal(index, visible) {
        const card = board.children[index];
        card.classList.toggle('is-up', visible);
        card.setAttribute('aria-pressed', String(visible));
        card.setAttribute('aria-label', visible ? 'Card ' + (index + 1) + ', ' + cards[index].en : 'Card ' + (index + 1) + ', face down');
    }

    function choose(index) {
        if (selected.length === 2 || selected.includes(index) || matched.has(cards[index].id)) return;
        reveal(index, true);
        selected.push(index);
        if (selected.length === 1) {
            status.textContent = cards[index].en + '. Choose another card.';
            return;
        }

        attempts++;
        const [first, second] = selected;
        if (cards[first].id === cards[second].id) {
            matched.add(cards[first].id);
            for (const position of selected) {
                const card = board.children[position];
                card.classList.add('is-matched');
                card.disabled = true;
                card.setAttribute('aria-label', cards[position].en + ', matched');
            }
            selected = [];
            status.textContent = 'A match! ' + cards[index].en + '.';
            if (matched.size === items.length) {
                status.textContent = 'You found all ' + items.length + ' pairs!';
                document.getElementById('win').hidden = false;
                document.getElementById('win-message').textContent = items.length + ' pairs in ' + attempts + ' attempts. Ready to play again?';
            }
        } else {
            status.textContent = cards[first].en + ' and ' + cards[second].en + '. Try to remember them!';
            hideTimer = setTimeout(() => {
                reveal(first, false);
                reveal(second, false);
                selected = [];
                hideTimer = null;
                status.textContent = 'Choose your next pair.';
            }, 1400);
        }
        updateScore();
    }

    function newGame() {
        clearTimeout(hideTimer);
        hideTimer = null;
        selected = [];
        matched = new Set();
        attempts = 0;
        if (themes) {
            items = themes[currentTheme].items;
            themePicker.value = currentTheme;
            document.getElementById('pair-total').textContent = items.length;
            document.getElementById('memory-intro').textContent = 'Turn over two cards. Find all ' + items.length + ' matching pairs!';
            board.style.setProperty('--board-rows', Math.ceil(items.length * 2 / 8));
        }
        cards = items.flatMap(item => [item, item]);
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }
        board.replaceChildren(...cards.map((item, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'memory-card';
            button.dataset.item = item.id;
            button.setAttribute('aria-label', 'Card ' + (index + 1) + ', face down');
            button.setAttribute('aria-pressed', 'false');
            const inner = document.createElement('span');
            inner.className = 'card-inner';
            inner.setAttribute('aria-hidden', 'true');
            const back = document.createElement('span');
            back.className = 'card-back';
            back.textContent = themes ? '?' : '✶';
            const front = document.createElement('span');
            front.className = 'card-front';
            if (item.emoji) {
                const icon = document.createElement('span');
                icon.className = 'card-emoji';
                icon.textContent = item.emoji;
                front.append(icon);
            } else if (item.drawing) {
                const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                icon.setAttribute('viewBox', '0 0 80 96');
                // Drawings are static, repo-owned school-object artwork.
                icon.innerHTML = item.drawing;
                front.append(icon);
            } else {
                const image = document.createElement('img');
                image.src = '../bingo/assets/' + item.id + '.png';
                image.alt = '';
                image.draggable = false;
                front.append(image);
            }
            inner.append(back, front);
            button.append(inner);
            button.addEventListener('click', () => choose(index));
            return button;
        }));
        document.getElementById('win').hidden = true;
        status.textContent = 'Choose your first card.';
        updateScore();
    }

    document.getElementById('new-game').addEventListener('click', () => {
        pendingTheme = currentTheme;
        dialog.querySelector('h2').textContent = 'Start a new game?';
        dialog.querySelector('p').textContent = 'The cards will be shuffled and your progress will be cleared.';
        dialog.returnValue = 'cancel';
        dialog.showModal();
    });
    if (themes) {
        themePicker.addEventListener('change', () => {
            pendingTheme = themePicker.value;
            if (attempts === 0 && selected.length === 0) {
                currentTheme = pendingTheme;
                newGame();
                return;
            }
            dialog.querySelector('h2').textContent = 'Change to ' + themes[pendingTheme].name + '?';
            dialog.querySelector('p').textContent = 'This starts a new game with the selected theme.';
            dialog.returnValue = 'cancel';
            dialog.showModal();
        });
    }
    dialog.addEventListener('close', () => {
        if (dialog.returnValue === 'restart') {
            currentTheme = pendingTheme;
            newGame();
        } else if (themes) {
            themePicker.value = currentTheme;
        }
    });
    newGame();
})();

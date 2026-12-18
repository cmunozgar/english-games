(() => {
    'use strict';
    const items = BingoData.items;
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
                status.textContent = 'You found all 30 pairs!';
                document.getElementById('win').hidden = false;
                document.getElementById('win-message').textContent = '30 pairs in ' + attempts + ' attempts. Ready to play again?';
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
        cards = items.flatMap(item => [item, item]);
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }
        board.replaceChildren(...cards.map((item, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'memory-card';
            button.setAttribute('aria-label', 'Card ' + (index + 1) + ', face down');
            button.setAttribute('aria-pressed', 'false');
            const inner = document.createElement('span');
            inner.className = 'card-inner';
            inner.setAttribute('aria-hidden', 'true');
            const back = document.createElement('span');
            back.className = 'card-back';
            back.textContent = '✶';
            const front = document.createElement('span');
            front.className = 'card-front';
            const image = document.createElement('img');
            image.src = '../bingo/assets/' + item.id + '.png';
            image.alt = '';
            image.draggable = false;
            front.append(image);
            inner.append(back, front);
            button.append(inner);
            button.addEventListener('click', () => choose(index));
            return button;
        }));
        document.getElementById('win').hidden = true;
        status.textContent = 'Choose your first card.';
        updateScore();
    }

    document.getElementById('new-game').addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('close', () => {
        if (dialog.returnValue === 'restart') newGame();
    });
    newGame();
})();

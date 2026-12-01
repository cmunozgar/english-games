(() => {
    const modePicker = document.getElementById('practice-mode');
    const question = document.getElementById('question');
    const scene = document.getElementById('festive-scene');
    const options = document.getElementById('answer-options');
    const feedback = document.getElementById('feedback');
    const nextButton = document.getElementById('next-button');
    const listenButton = document.getElementById('listen-button');
    const roundContent = document.getElementById('round-content');
    const result = document.getElementById('quiz-result');
    const trail = document.getElementById('star-trail');
    const bestDisplay = document.getElementById('best-score');
    const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    let rounds = [];
    let results = [];
    let roundIndex = 0;
    let stars = 0;
    let answered = false;
    let best = null;

    function storageKey() {
        return `english-christmas-best-${modePicker.value}`;
    }

    function stopSpeech() {
        if (canSpeak) window.speechSynthesis.cancel();
    }

    function updateTrail() {
        trail.replaceChildren();
        rounds.forEach((_, index) => {
            const marker = document.createElement('li');
            const outcome = results[index];
            marker.className = `trail-step${outcome === true ? ' earned' : outcome === false ? ' practised' : ''}`;
            marker.textContent = outcome === true ? '★' : outcome === false ? '✓' : '·';
            marker.setAttribute('aria-label', `Question ${index + 1}: ${outcome === true ? 'star earned' : outcome === false ? 'practised' : 'not answered'}`);
            if (index === roundIndex && roundIndex < rounds.length) marker.setAttribute('aria-current', 'step');
            trail.appendChild(marker);
        });
        document.getElementById('stars').textContent = stars;
    }

    function displayRound(focusQuestion = false) {
        stopSpeech();
        answered = false;
        const round = rounds[roundIndex];
        question.textContent = round.prompt;
        document.getElementById('round-label').textContent = `Question ${roundIndex + 1} of ${rounds.length}`;
        scene.classList.toggle('single-object', round.count === 1);
        scene.setAttribute('aria-label', round.kind === 'vocabulary'
            ? round.item.description
            : `${round.count} ${round.count === 1 ? round.item.singular : round.item.plural}`);
        scene.innerHTML = Array.from({ length: round.count }, () =>
            `<svg class="christmas-object" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${round.item.drawing}</svg>`
        ).join('');
        options.replaceChildren();
        round.choices.forEach(choice => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'christmas-answer';
            button.textContent = choice;
            button.addEventListener('click', () => answerQuestion(choice));
            options.appendChild(button);
        });
        feedback.replaceChildren();
        feedback.className = 'answer-feedback';
        nextButton.disabled = true;
        nextButton.textContent = roundIndex === rounds.length - 1 ? 'See my stars' : 'Next question';
        listenButton.hidden = true;
        updateTrail();
        if (focusQuestion) question.focus({ preventScroll: true });
    }

    function answerQuestion(choice) {
        if (answered) return;
        answered = true;
        const round = rounds[roundIndex];
        const correct = choice === round.answer;
        results[roundIndex] = correct;
        if (correct) stars++;
        options.querySelectorAll('button').forEach(button => {
            button.disabled = true;
            if (button.textContent === round.answer) {
                button.classList.add('correct');
                button.textContent = `✓ ${button.textContent}`;
            } else if (button.textContent === choice) {
                button.classList.add('incorrect');
                button.textContent = `✗ ${button.textContent}`;
            }
        });
        feedback.textContent = `${correct ? '★ Well done!' : 'Let’s learn together.'} ${round.correction}`;
        const explanation = document.createElement('small');
        explanation.textContent = round.explanation;
        feedback.appendChild(explanation);
        feedback.classList.add(correct ? 'correct' : 'incorrect');
        nextButton.disabled = false;
        listenButton.hidden = !canSpeak;
        updateTrail();
    }

    function finishSession() {
        stopSpeech();
        answered = false;
        const previousBest = best;
        if (best === null || stars > best) {
            best = stars;
            try { localStorage.setItem(storageKey(), String(best)); } catch (_) { /* Optional persistence. */ }
        }
        bestDisplay.textContent = `${best} / 10`;
        roundContent.hidden = true;
        result.hidden = false;
        document.getElementById('round-label').textContent = 'All 10 questions practised!';
        document.getElementById('result-title').textContent = stars === 10 ? 'A Christmas full of stars!' : 'Wonderful practice!';
        document.getElementById('result-message').textContent = `You earned ${stars} ${stars === 1 ? 'star' : 'stars'} out of 10.`;
        document.getElementById('result-note').textContent = stars === 10
            ? 'You got every answer right. The elves are cheering!'
            : previousBest !== null && stars > previousBest
                ? 'A new personal best! The elves are cheering!'
                : 'Every question helps your English grow. Ready for another go?';
        updateTrail();
        document.getElementById('result-title').focus({ preventScroll: true });
    }

    function startSession(focusQuestion = false) {
        rounds = ChristmasRounds.createSession(modePicker.value);
        results = [];
        roundIndex = 0;
        stars = 0;
        best = null;
        try {
            const saved = localStorage.getItem(storageKey());
            const value = Number(saved);
            if (saved !== null && Number.isInteger(value) && value >= 0 && value <= 10) best = value;
        } catch (_) { /* The game also works without browser storage. */ }
        bestDisplay.textContent = best === null ? '—' : `${best} / 10`;
        roundContent.hidden = false;
        result.hidden = true;
        displayRound(focusQuestion);
    }

    nextButton.addEventListener('click', () => {
        if (!answered) return;
        roundIndex++;
        if (roundIndex === rounds.length) finishSession();
        else displayRound(true);
    });
    listenButton.addEventListener('click', () => {
        if (!canSpeak || !answered) return;
        stopSpeech();
        const speech = new window.SpeechSynthesisUtterance(rounds[roundIndex].correction);
        speech.lang = 'en-GB';
        speech.rate = 0.8;
        const englishVoice = window.speechSynthesis.getVoices().find(voice => voice.lang === 'en-GB')
            || window.speechSynthesis.getVoices().find(voice => voice.lang.startsWith('en'));
        if (englishVoice) speech.voice = englishVoice;
        window.speechSynthesis.speak(speech);
    });
    modePicker.addEventListener('change', () => startSession());
    document.getElementById('play-again').addEventListener('click', () => startSession(true));
    window.addEventListener('pagehide', stopSpeech);
    startSession();
})();

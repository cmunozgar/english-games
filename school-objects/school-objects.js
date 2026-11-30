(() => {
    // Original, self-contained drawings keep the counting exercises usable offline.
    const objects = [
        {
            singular: 'crayon', plural: 'crayons', article: 'a',
            drawing: '<path fill="#d97564" d="M29 26 40 7l11 19v55H29Z"/><path fill="#f4dbb8" d="m29 26 11-19 11 19Z"/><path fill="#a7433b" d="m36 14 4-7 4 7Z"/><path fill="#f7c7b5" d="M29 35h22v32H29Z"/><path d="M29 40h22M29 62h22" stroke="#a7433b" stroke-width="3"/>'
        },
        {
            singular: 'pencil', plural: 'pencils', article: 'a',
            drawing: '<path fill="#f7c95c" d="M30 22h20v48H30Z"/><path fill="#e6a739" d="M43 22h7v48h-7Z"/><path fill="#f3d9b2" d="m30 70 10 18 10-18Z"/><path fill="#33483e" d="m36 81 4 7 4-7Z"/><path fill="#df8f95" d="M30 10q0-5 5-5h10q5 0 5 5v10H30Z"/><path fill="#b7c9c4" d="M30 18h20v9H30Z"/>'
        },
        {
            singular: 'book', plural: 'books', article: 'a',
            drawing: '<rect x="13" y="12" width="55" height="70" rx="6" fill="#5e9fbd"/><path fill="#397d9b" d="M13 18q0-6 7-6h5v70h-5q-7 0-7-6Z"/><path fill="#fff9e8" d="M25 67h43v11H25q-8-5 0-11Z"/><rect x="33" y="27" width="25" height="20" rx="2" fill="#d9edf1"/><path d="M38 33h15M38 40h10" stroke="#397d9b" stroke-width="3"/>'
        },
        {
            singular: 'ruler', plural: 'rulers', article: 'a',
            drawing: '<rect x="24" y="7" width="32" height="78" rx="4" fill="#f3cb73" stroke="#b48535" stroke-width="2"/><path d="M25 17h15M25 27h9M25 37h15M25 47h9M25 57h15M25 67h9M25 77h15" stroke="#805e2b" stroke-width="2"/><circle cx="47" cy="16" r="3" fill="#fffdf5"/>'
        },
        {
            singular: 'eraser', plural: 'erasers', article: 'an',
            drawing: '<path fill="#cf727c" d="m11 55 18-31h39L50 55Z"/><path fill="#edacb4" d="M11 55h39v17H11Z"/><path fill="#b85b6b" d="m50 55 18-31v17L50 72Z"/><path fill="#dce6ea" d="m31 55 18-31h19L50 55Z"/><path fill="#b4c8d2" d="M31 55h19v17H31Z"/>'
        },
        {
            singular: 'pen', plural: 'pens', article: 'a',
            drawing: '<path fill="#4775ae" d="M32 29h16v42H32Z"/><path fill="#b6cbd6" d="m32 71 8 15 8-15Z"/><path d="M40 82v6" stroke="#263b53" stroke-width="3"/><rect x="30" y="6" width="20" height="30" rx="5" fill="#294f81"/><path d="M47 13h7v27" fill="none" stroke="#b6cbd6" stroke-width="4" stroke-linecap="round"/>'
        },
        {
            singular: 'notebook', plural: 'notebooks', article: 'a',
            drawing: '<rect x="16" y="10" width="51" height="73" rx="4" fill="#8eb88a"/><rect x="28" y="22" width="29" height="20" rx="2" fill="#fffdf5"/><path d="M33 29h19M33 35h14" stroke="#6b9268" stroke-width="2"/><path d="M12 20h10M12 32h10M12 44h10M12 56h10M12 68h10M12 78h10" stroke="#405c44" stroke-width="4" stroke-linecap="round"/>'
        },
        {
            singular: 'schoolbag', plural: 'schoolbags', article: 'a',
            drawing: '<path d="M30 19V9h20v10" fill="none" stroke="#98632f" stroke-width="6" stroke-linejoin="round"/><rect x="13" y="18" width="54" height="65" rx="17" fill="#d8a367"/><path fill="#b97e42" d="M13 42h54v10H13Z"/><rect x="23" y="52" width="34" height="24" rx="6" fill="#f2cb8c"/><path d="M28 58h24" stroke="#98632f" stroke-width="3"/><rect x="34" y="29" width="12" height="10" rx="2" fill="#fff5db"/>'
        }
    ];
    const numberWords = ['zero', 'one', 'two', 'three', 'four', 'five'];
    const modes = ['sentence', 'grammar', 'count', 'vocabulary'];
    const storageKey = 'english-school-objects-max-streak';
    const modePicker = document.getElementById('practice-mode');
    const question = document.getElementById('question');
    const scene = document.getElementById('object-scene');
    const options = document.getElementById('answer-options');
    const feedback = document.getElementById('feedback');
    const nextButton = document.getElementById('next-button');
    let deck = [];
    let currentRound;
    let answered = false;
    let streak = 0;
    let maxStreak = 0;

    // Storage can be unavailable in private or restricted browser contexts.
    try {
        const saved = Number(localStorage.getItem(storageKey));
        if (Number.isSafeInteger(saved) && saved > 0) maxStreak = saved;
    } catch (_) { /* The game still works without a saved record. */ }

    function shuffle(items) {
        const result = [...items];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    function noun(object, count) {
        return count === 1 ? object.singular : object.plural;
    }

    function sentence(object, count) {
        return `There ${count === 1 ? 'is' : 'are'} ${numberWords[count]} ${noun(object, count)}.`;
    }

    function refillDeck() {
        const selectedModes = modePicker.value === 'mixed' ? modes : [modePicker.value];
        const rounds = [];
        selectedModes.forEach(mode => {
            objects.forEach(object => {
                for (let count = 1; count <= 5; count++) {
                    rounds.push({ mode, object, count });
                }
            });
        });
        deck = shuffle(rounds);
    }

    function startPractice() {
        streak = 0;
        refillDeck();
        // Introduce the two example sentences before the random practice rounds.
        if (modePicker.value === 'mixed' || modePicker.value === 'sentence') {
            const openingRounds = [
                { mode: 'sentence', object: objects[0], count: 3 },
                { mode: 'sentence', object: objects[1], count: 1 }
            ];
            deck = deck.filter(round => !openingRounds.some(opening =>
                opening.mode === round.mode && opening.object === round.object && opening.count === round.count));
            deck.unshift(...openingRounds);
        }
        displayRound();
    }

    function buildExercise({ mode, object, count }) {
        const otherObject = shuffle(objects.filter(item => item !== object))[0];
        const otherCount = count === 5 ? 4 : count + 1;
        const fullSentence = sentence(object, count);

        if (mode === 'grammar') {
            return {
                prompt: `There ___ ${numberWords[count]} ${noun(object, count)}.`,
                answer: count === 1 ? 'is' : 'are',
                choices: ['is', 'are'],
                explanation: count === 1 ? 'Use “is” for one object.' : 'Use “are” for two or more objects.'
            };
        }
        if (mode === 'count') {
            const countAnswer = value => `${numberWords[value][0].toUpperCase()}${numberWords[value].slice(1)} ${noun(object, value)}.`;
            return {
                prompt: `How many ${object.plural} are there?`,
                answer: countAnswer(count),
                choices: [countAnswer(count), ...shuffle([1, 2, 3, 4, 5].filter(value => value !== count)).slice(0, 2).map(countAnswer)],
                explanation: fullSentence
            };
        }
        if (mode === 'vocabulary') {
            const describe = item => count === 1 ? `It is ${item.article} ${item.singular}.` : `They are ${item.plural}.`;
            const alternatives = shuffle(objects.filter(item => item !== object)).slice(0, 2);
            return {
                prompt: count === 1 ? 'What is it?' : 'What are they?',
                answer: describe(object),
                choices: [describe(object), ...alternatives.map(describe)],
                explanation: fullSentence
            };
        }
        return {
            prompt: 'Which sentence matches the picture?',
            answer: fullSentence,
            choices: [fullSentence, sentence(object, otherCount), sentence(otherObject, count)],
            explanation: count === 1 ? 'Use “There is” for one object.' : 'Use “There are” for two or more objects.'
        };
    }

    function updateScore() {
        document.getElementById('streak').textContent = streak;
        document.getElementById('max-streak').textContent = maxStreak;
    }

    function displayRound() {
        if (!deck.length) refillDeck();
        const round = deck.shift();
        currentRound = { ...round, ...buildExercise(round) };
        answered = false;
        question.textContent = currentRound.prompt;
        scene.setAttribute('aria-label', `${round.count} ${noun(round.object, round.count)}`);
        scene.innerHTML = Array.from({ length: round.count }, () =>
            `<svg class="school-object" viewBox="0 0 80 96" aria-hidden="true" focusable="false">${round.object.drawing}</svg>`
        ).join('');
        options.replaceChildren();
        shuffle(currentRound.choices).forEach(choice => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'answer-option';
            button.textContent = choice;
            button.addEventListener('click', () => makeGuess(choice));
            options.appendChild(button);
        });
        feedback.replaceChildren();
        feedback.className = 'feedback-message';
        nextButton.disabled = true;
        nextButton.classList.remove('show');
        updateScore();
    }

    function makeGuess(choice) {
        if (answered) return;
        answered = true;
        const correct = choice === currentRound.answer;
        streak = correct ? streak + 1 : 0;
        if (streak > maxStreak) {
            maxStreak = streak;
            try { localStorage.setItem(storageKey, String(maxStreak)); } catch (_) { /* Optional persistence. */ }
        }
        options.querySelectorAll('button').forEach(button => {
            button.disabled = true;
            if (button.textContent === currentRound.answer) {
                button.classList.add('correct');
                button.textContent = `✓ ${button.textContent}`;
            } else if (button.textContent === choice) {
                button.classList.add('incorrect');
                button.textContent = `✗ ${button.textContent}`;
            }
        });
        const revealedAnswer = currentRound.mode === 'grammar'
            ? sentence(currentRound.object, currentRound.count)
            : currentRound.answer;
        feedback.textContent = correct ? `✓ Well done! ${revealedAnswer}` : `✗ The answer is: ${revealedAnswer}`;
        const explanation = document.createElement('small');
        explanation.textContent = currentRound.explanation;
        feedback.appendChild(explanation);
        feedback.className = `feedback-message show ${correct ? 'correct' : 'incorrect'}`;
        nextButton.disabled = false;
        nextButton.classList.add('show');
        updateScore();
    }

    // Advance on demand so learners have time to read the correction.
    nextButton.addEventListener('click', () => {
        if (!answered) return;
        displayRound();
        question.focus();
    });
    modePicker.addEventListener('change', startPractice);
    startPractice();
})();

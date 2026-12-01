// Original SVG illustrations and question generation, shared by the game and its tests.
((root, factory) => {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.ChristmasRounds = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
    const items = [
        {
            id: 'present', singular: 'present', plural: 'presents', countable: true,
            description: 'A wrapped box with a ribbon and a bow',
            drawing: '<rect x="16" y="42" width="68" height="46" rx="4" fill="#bd4651"/><rect x="12" y="34" width="76" height="15" rx="3" fill="#d85e69"/><path fill="#f1cd77" d="M44 34h12v54H44Z"/><path d="M49 34C25 36 23 14 35 17c10 2 14 17 14 17Zm2 0c24 2 26-20 14-17-10 2-14 17-14 17Z" fill="none" stroke="#e9b957" stroke-width="6"/>'
        },
        {
            id: 'tree', singular: 'Christmas tree', plural: 'Christmas trees', countable: true,
            description: 'An evergreen decorated with round ornaments and a yellow star',
            drawing: '<path fill="#a66d44" d="M44 75h12v19H44Z"/><path fill="#2a7051" d="m50 14 25 32H65l19 28H16l19-28H25Z"/><path fill="#3a8b61" d="m50 14 25 32H25Z"/><path fill="#f2cb68" d="m50 3 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z"/><circle cx="39" cy="42" r="4" fill="#ee9c91"/><circle cx="62" cy="57" r="4" fill="#f2cb68"/><circle cx="35" cy="65" r="4" fill="#ee9c91"/>'
        },
        {
            id: 'star', singular: 'star', plural: 'stars', countable: true,
            description: 'A yellow shape with five points',
            drawing: '<path fill="#efc559" stroke="#b98625" stroke-width="2" stroke-linejoin="round" d="m50 9 12 26 29 4-21 20 5 29-25-14-25 14 5-29L9 39l29-4Z"/><path fill="#ffe6a1" d="m50 18 2 24-29 1 19-4Z"/>'
        },
        {
            id: 'snowman', singular: 'snowman', plural: 'snowmen', countable: true,
            description: 'A figure made of two white snowballs with a hat and a carrot nose',
            drawing: '<path d="m26 57-15-9m63 9 15-9" stroke="#866342" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="68" r="25" fill="#f9fcff" stroke="#b1cdd4" stroke-width="2"/><circle cx="50" cy="34" r="18" fill="#f9fcff" stroke="#b1cdd4" stroke-width="2"/><path fill="#294d4c" d="M36 8h28v18H36Z"/><path d="M29 26h42" stroke="#294d4c" stroke-width="6" stroke-linecap="round"/><path fill="#be4350" d="M33 47h34v9H33Zm22 9h9v17h-9Z"/><circle cx="44" cy="34" r="2" fill="#294d4c"/><circle cx="56" cy="34" r="2" fill="#294d4c"/><path fill="#e28c48" d="m49 39 15 3-15 3Z"/><circle cx="48" cy="66" r="2" fill="#294d4c"/><circle cx="48" cy="77" r="2" fill="#294d4c"/>'
        },
        {
            id: 'stocking', singular: 'stocking', plural: 'stockings', countable: true,
            description: 'A red sock hanging up, with a white cuff and a green heel',
            drawing: '<path fill="#bf4853" d="M35 21h35v38c27-3 29 28 3 29H37c-16 0-22-17-12-28l10-11Z"/><path fill="#367653" d="M35 52v13H22q1-5 5-9Zm38 12c12-1 16 15 5 20l-9-17Z"/><rect x="29" y="13" width="47" height="17" rx="5" fill="#fffaf0" stroke="#d8d9cf" stroke-width="2"/><path d="M38 12V6h9v6" stroke="#367653" stroke-width="3" fill="none"/>'
        },
        {
            id: 'bell', singular: 'bell', plural: 'bells', countable: true,
            description: 'A golden hanging dome with a clapper inside',
            drawing: '<circle cx="50" cy="18" r="8" fill="none" stroke="#b8892e" stroke-width="5"/><path fill="#edc35f" stroke="#b8892e" stroke-width="2" d="M25 51c0-38 50-38 50 0v15l10 13H15l10-13Z"/><path d="M25 69h50" stroke="#ffe2a1" stroke-width="5"/><path fill="#b8892e" d="M40 80h20a10 10 0 0 1-20 0Z"/><path d="M50 23c-12 0-17 13-17 24" fill="none" stroke="#ffe2a1" stroke-width="5" stroke-linecap="round"/>'
        },
        {
            id: 'reindeer', singular: 'reindeer', plural: 'reindeer', countable: false,
            description: 'A brown animal with antlers and a round red nose',
            drawing: '<path d="M32 36 24 11m2 11L13 17m14 11 11-11m30 19 8-25m-2 11 13-5M73 28 62 17" fill="none" stroke="#855d3c" stroke-width="5" stroke-linecap="round"/><path d="M32 40 14 32q-6 20 17 19m37-11 18-8q6 20-17 19" fill="#c49360"/><path d="M29 39q21-13 42 0l-4 36q-17 23-34 0Z" fill="#b07a4d"/><ellipse cx="50" cy="73" rx="19" ry="14" fill="#e1bd8b"/><circle cx="39" cy="55" r="3" fill="#343f37"/><circle cx="61" cy="55" r="3" fill="#343f37"/><ellipse cx="50" cy="68" rx="8" ry="6" fill="#b73745"/>'
        },
        {
            id: 'sleigh', singular: 'sleigh', plural: 'sleighs', countable: false,
            description: 'A red vehicle for sliding over snow, with curved golden runners',
            drawing: '<path d="M12 80h62q16 0 16-14M23 70v10m41-10v10" fill="none" stroke="#b8892e" stroke-width="5" stroke-linecap="round"/><path fill="#bc4651" d="M13 44h40q12 0 18-15h14v21q0 20-20 20H28q-15 0-15-15Z"/><path d="M11 43h42q13 0 18-14h14" fill="none" stroke="#efc76e" stroke-width="5" stroke-linecap="round"/><rect x="25" y="27" width="22" height="17" rx="2" fill="#3d7855"/><path d="M36 27v16" stroke="#e8cb85" stroke-width="4"/>'
        },
        {
            id: 'candy-cane', singular: 'candy cane', plural: 'candy canes', countable: false,
            description: 'A curved red and white striped sweet shaped like a hook',
            drawing: '<path d="M35 79V31c0-26 35-26 35 0v8" fill="none" stroke="#cf5460" stroke-width="17" stroke-linecap="round"/><path d="m28 66 14 7m-14-26 14 7m-14-26 14 7m-4-28 9 14m13-10-4 15m15 6-10 7" fill="none" stroke="#fff6e8" stroke-width="8"/>'
        },
        {
            id: 'gingerbread', singular: 'gingerbread man', plural: 'gingerbread men', countable: false,
            description: 'A person-shaped brown biscuit with white icing and buttons',
            drawing: '<path d="M36 34a17 17 0 1 1 28 0l19 10q11 7 3 15-5 5-12 0l-9-5v13l9 15q6 11-5 14-6 2-11-6l-8-12-8 12q-5 8-11 6-11-3-5-14l9-15V54l-9 5q-7 5-12 0-8-8 3-15Z" fill="#bd8551" stroke="#925f35" stroke-width="2"/><circle cx="44" cy="23" r="2" fill="#fff5de"/><circle cx="56" cy="23" r="2" fill="#fff5de"/><path d="M43 31q7 6 14 0m-34 17 5 6m44 0 5-6M32 82l8 3m20 0 8-3" fill="none" stroke="#fff5de" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="48" r="3" fill="#b83947"/><circle cx="50" cy="59" r="3" fill="#367653"/>'
        }
    ];
    const numbers = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
    const modes = ['vocabulary', 'count', 'grammar'];

    function shuffle(values) {
        const result = [...values];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    function sentence(item, count) {
        return `There ${count === 1 ? 'is' : 'are'} ${numbers[count]} ${count === 1 ? item.singular : item.plural}.`;
    }

    function makeRound(kind, item, count = 1) {
        const fullSentence = sentence(item, count);
        const base = { id: `${kind}-${item.id}-${count}`, kind, item, count, sentence: fullSentence };
        if (kind === 'vocabulary') {
            const answer = `a ${item.singular}`;
            const distractors = shuffle(items.filter(other => other.id !== item.id)).slice(0, 2);
            return { ...base, prompt: 'What is it?', answer,
                choices: shuffle([answer, ...distractors.map(other => `a ${other.singular}`)]),
                correction: `It’s ${answer}.`, explanation: 'Match the picture to its English word.' };
        }
        if (kind === 'count') {
            const answer = numbers[count];
            const distractors = shuffle(numbers.slice(1).filter(word => word !== answer)).slice(0, 2);
            return { ...base, prompt: `How many ${item.plural} can you see?`, answer,
                choices: shuffle([answer, ...distractors]), correction: fullSentence,
                explanation: 'Count each object once, then choose the number word.' };
        }
        const answer = count === 1 ? 'is' : 'are';
        return { ...base, prompt: `There ___ ${numbers[count]} ${count === 1 ? item.singular : item.plural}.`, answer,
            choices: shuffle(['is', 'are']), correction: fullSentence,
            explanation: count === 1 ? 'Use “There is” for one object.' : 'Use “There are” for two or more objects.' };
    }

    function createSession(mode = 'mixed') {
        const vocabulary = shuffle(items).map(item => makeRound('vocabulary', item));
        const countingItems = items.filter(item => item.countable);
        const countPool = shuffle(countingItems.flatMap(item =>
            numbers.slice(1).map((_, index) => ({ item, count: index + 1 }))));
        const counting = countPool.map(({ item, count }) => makeRound('count', item, count));
        // Balance singular and plural so both grammar rules appear in every session.
        const singular = shuffle(countingItems).slice(0, 5).map(item => makeRound('grammar', item, 1));
        const plural = shuffle(countPool.filter(round => round.count > 1)).slice(0, 5)
            .map(({ item, count }) => makeRound('grammar', item, count));
        const grammar = shuffle([...singular, ...plural]);
        if (mode === 'vocabulary') return vocabulary;
        if (mode === 'count') return counting.slice(0, 10);
        if (mode === 'grammar') return grammar;
        return shuffle([...vocabulary.slice(0, 4), ...counting.slice(0, 3), singular[0], ...plural.slice(0, 2)]);
    }

    return { items, numbers, modes, sentence, makeRound, createSession };
});

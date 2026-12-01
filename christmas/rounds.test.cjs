const { test } = require('node:test');
const assert = require('node:assert/strict');
const { items, numbers, modes, makeRound, createSession } = require('./christmas-rounds');

test('every word and quantity has one correct, distinct answer', () => {
    for (const kind of modes) {
        for (const item of items) {
            for (let count = 1; count <= 6; count++) {
                const round = makeRound(kind, item, kind === 'vocabulary' ? 1 : count);
                assert.equal(round.choices.filter(choice => choice === round.answer).length, 1);
                assert.equal(new Set(round.choices).size, round.choices.length);
                assert.equal(round.choices.length, kind === 'grammar' ? 2 : 3);
                if (kind === 'count') assert.equal(round.answer, numbers[count]);
                if (kind === 'grammar') assert.equal(round.answer, count === 1 ? 'is' : 'are');
            }
        }
    }
});

test('sessions contain ten distinct questions and the selected activity', () => {
    for (let run = 0; run < 100; run++) {
        for (const mode of [...modes, 'mixed']) {
            const rounds = createSession(mode);
            assert.equal(rounds.length, 10);
            assert.equal(new Set(rounds.map(round => round.id)).size, 10);
            if (mode !== 'mixed') assert.ok(rounds.every(round => round.kind === mode));
            else {
                for (const kind of modes) assert.ok(rounds.some(round => round.kind === kind));
                assert.ok(rounds.some(round => round.kind === 'grammar' && round.count === 1));
                assert.ok(rounds.some(round => round.kind === 'grammar' && round.count > 1));
            }
        }
    }
});

test('grammar practice balances singular and plural and teaches snowmen', () => {
    const grammar = createSession('grammar');
    assert.equal(grammar.filter(round => round.count === 1).length, 5);
    assert.equal(grammar.filter(round => round.count > 1).length, 5);
    const snowman = items.find(item => item.id === 'snowman');
    assert.equal(makeRound('grammar', snowman, 1).correction, 'There is one snowman.');
    assert.equal(makeRound('grammar', snowman, 3).correction, 'There are three snowmen.');
});

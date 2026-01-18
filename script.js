// Custom Modal Logic
let modalCallback = null;

function showModal(title, message, emoji = '🏆', callback = null) {
    const modal = document.getElementById('custom-modal');
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-message').innerText = message;
    document.querySelector('.modal-emoji').innerText = emoji;

    modal.classList.remove('hidden');
    modalCallback = callback;
}

function closeModal() {
    const modal = document.getElementById('custom-modal');
    modal.classList.add('hidden');
    if (modalCallback) {
        modalCallback();
        modalCallback = null;
    }
}

// Music Logic
// Browsers block auto-play until the user interacts with the page.
// We wait for the first click anywhere to start the music.
document.addEventListener('click', function () {
    const bgm = document.getElementById('bgm');
    if (bgm.paused) {
        bgm.play().catch(e => console.log("Audio play failed (user interaction needed)"));
    }
}, { once: true });

// Navigation Logic
function showScreen(screenId) {
    // Hide all screens
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => {
        s.classList.add('hidden');
        s.classList.remove('active');
    });

    // Show target screen
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.remove('hidden');
        // Small timeout to allow transition to trigger
        setTimeout(() => {
            target.classList.add('active');
        }, 10);
    }

    // Initialize specific modes if needed
    if (screenId === 'grammar-menu') {
        currentGrammarIndex = 0;
        grammarScore = 0;
        updateGrammarScore();
        loadGrammarLevel();
    }
}

// -- Placeholder Functions for Game Modes --

// Story Generators
const storyElements = {
    characters: ["a brave knight", "a fluffy bunny", "a fast robot", "a wise owl", "a silly monkey", "a magical wizard", "a tiny mouse"],
    names: ["Sparky", "Luna", "Ziggy", "Coco", "Thor", "Mimi", "Rex"],
    places: ["in a dark cave", "on the moon", "at the candy shop", "in a flying castle", "under the sea", "in a secret garden"],
    objects: ["a golden key", "a magic wand", "a flying pizza", "a shiny diamond", "an ancient map", "a glowing sword"],
    adjectives: ["sparkly", "mysterious", "gigantic", "tiny", "colorful", "noisy"],
    events: ["a dragon appeared", "it started raining tacos", "they found a hidden door", "a friendly alien waved hello", "the ground started shaking"]
};

function generateStory() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    const char = pick(storyElements.characters);
    const name = pick(storyElements.names);
    const place = pick(storyElements.places);
    const obj = pick(storyElements.objects);
    const adj = pick(storyElements.adjectives);
    const event = pick(storyElements.events);

    const templates = [
        `One day, ${char} named ${name} was ${place}. Suddenly, they found ${obj}! It was very ${adj}. Then, to their surprise, ${event}. What a crazy adventure!`,
        `Have you ever heard of ${name}? ${name} is ${char} who lives ${place}. Yesterday, ${name} discovered ${obj} hidden in a box. It looked ${adj}. Just then, ${event}! It was truly a day to remember.`,
        `Deep ${place}, there lived ${char} called ${name}. ${name} loved searching for treasures. One sunny morning, ${name} stumbled upon ${obj}. "Wow, it is so ${adj}!" said ${name}. Suddenly, ${event}. ${name} ran home to tell everyone.`
    ];

    return pick(templates);
}

let readingTimerInterval;
let timeLeft;

function startReading(difficulty) {
    const difficulties = {
        'easy': 120,
        'mid': 60,
        'hard': 30,
        'extreme': 15,
        'godly': 10
    };

    timeLeft = difficulties[difficulty];
    if (!timeLeft) timeLeft = 60; // Default fallback

    // Generate a random story
    const passage = generateStory();
    document.getElementById('reading-text').innerText = passage;

    showScreen('reading-game');
    updateTimerDisplay();

    // Clear any existing timer
    if (readingTimerInterval) clearInterval(readingTimerInterval);

    readingTimerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(readingTimerInterval);
            showModal("Grammar Master!", `Final Score: ${grammarScore}`, "🎓", () => showScreen('grammar-menu'));
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.getElementById('reading-timer').textContent =
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function finishReading() {
    clearInterval(readingTimerInterval);
    const reactionTime = document.getElementById('reading-timer').textContent;
    showModal("Amazing Reading!", `You finished with ${reactionTime} left!`, "🏆", () => showScreen('reading-menu'));
}

const grammarQuestions = {
    'agreements': [
        { text: "She don't like apples.", errorIndex: 1, correct: "doesn't" },
        { text: "They is playing soccer.", errorIndex: 1, correct: "are" },
        { text: "I has a big dog.", errorIndex: 1, correct: "have" },
        { text: "The cat sleep on the rug.", errorIndex: 2, correct: "sleeps" },
        { text: "We was happy to see him.", errorIndex: 1, correct: "were" },
        { text: "My brother are taller than me.", errorIndex: 2, correct: "is" }
    ],
    'verbs': [
        { text: "He runned very fast yesterday.", errorIndex: 1, correct: "ran" },
        { text: "She can sings very well.", errorIndex: 2, correct: "sing" },
        { text: "I goed to the park.", errorIndex: 1, correct: "went" },
        { text: "We eated all the cake.", errorIndex: 1, correct: "ate" },
        { text: "He catch the ball.", errorIndex: 1, correct: "caught" }
    ]
};

let currentGrammarCategory = '';
let lastGrammarQuestion = null;
let grammarScore = 0;

function updateGrammarScore() {
    document.getElementById('grammar-score').innerText = grammarScore;
}

function startGrammar(category) {
    currentGrammarCategory = category;
    grammarScore = 0;
    updateGrammarScore();
    showScreen('grammar-game');
    loadGrammarLevel();
}

function loadGrammarLevel() {
    let list = [];
    if (currentGrammarCategory === 'random') {
        Object.values(grammarQuestions).forEach(arr => list.push(...arr));
    } else {
        list = grammarQuestions[currentGrammarCategory];
    }

    // Randomize level with No Repeat
    let q;
    do {
        q = list[Math.floor(Math.random() * list.length)];
    } while (q === lastGrammarQuestion && list.length > 1);

    lastGrammarQuestion = q;

    const sentenceBox = document.getElementById('grammar-sentence');
    const optionsBox = document.getElementById('grammar-options');
    const feedback = document.getElementById('grammar-feedback');

    sentenceBox.innerHTML = '';
    optionsBox.innerHTML = ''; // Not used in this mode, but clearing valid
    feedback.innerText = '';
    feedback.className = 'feedback-msg';

    // Create clickable words
    const words = q.text.split(' ');
    words.forEach((word, index) => {
        const span = document.createElement('span');
        span.innerText = word + ' ';
        span.className = 'grammar-word';
        span.onclick = () => checkGrammar(index, span, q);
        sentenceBox.appendChild(span);
    });
}

function checkGrammar(index, element, level) {
    const feedback = document.getElementById('grammar-feedback');

    // Disable all clicks
    const allWords = document.querySelectorAll('.grammar-word');
    allWords.forEach(w => w.style.pointerEvents = 'none');

    if (index === level.errorIndex) {
        element.style.backgroundColor = '#81C784'; // Green
        element.style.borderRadius = '5px';
        element.style.color = 'white';
        feedback.innerText = `Correct! It should be "${level.correct}".`;
        feedback.style.color = '#2E7D32';
        grammarScore += 10;
    } else {
        element.style.backgroundColor = '#EF5350'; // Red
        element.style.borderRadius = '5px';
        element.style.color = 'white';
        feedback.innerText = `Oops! The mistake was elsewhere.`;
        feedback.style.color = '#C62828';

        // Highlight the actual error
        allWords[level.errorIndex].style.border = "2px solid #81C784";
        allWords[level.errorIndex].style.borderRadius = "5px";
    }
    updateGrammarScore();
}

function nextGrammarLevel() {
    loadGrammarLevel();
}

const blankQuestions = {
    'nouns': [
        { sent: " The _____ slept on the mat.", missing: "cat", options: ["cat", "run", "quickly"] },
        { sent: "I play with my _____.", missing: "ball", options: ["ball", "jump", "blue"] },
        { sent: "We study at _____.", missing: "school", options: ["school", "swim", "happy"] }
    ],
    'pronouns': [
        { sent: "_____ went to the store.", missing: "She", options: ["She", "Apple", "Big"] },
        { sent: "Pass the book to _____.", missing: "me", options: ["me", "run", "blue"] },
        { sent: "_____ are best friends.", missing: "They", options: ["They", "Table", "Sing"] }
    ],
    'verbs': [
        { sent: "Birds _____ in the sky.", missing: "fly", options: ["fly", "blue", "apple"] },
        { sent: "I _____ my dinner.", missing: "at", options: ["ate", "table", "happy"] },
        { sent: "She _____ a song.", missing: "sang", options: ["sang", "girl", "long"] }
    ],
    'adjectives': [
        { sent: "The sun is _____.", missing: "hot", options: ["hot", "jump", "boy"] },
        { sent: "He has a _____ car.", missing: "red", options: ["red", "run", "sky"] },
        { sent: "The cake was _____.", missing: "yummy", options: ["yummy", "sing", "chair"] }
    ],
    'adverbs': [
        { sent: "The turtle walks _____.", missing: "slowly", options: ["slowly", "green", "jump"] },
        { sent: "She sings _____.", missing: "loudly", options: ["loudly", "girl", "apple"] },
        { sent: "He ran _____.", missing: "quickly", options: ["quickly", "blue", "table"] }
    ],
    'prepositions': [
        { sent: "The apple is _____ the table.", missing: "on", options: ["on", "jump", "red"] },
        { sent: "The cat hid _____ the bed.", missing: "under", options: ["under", "run", "happy"] },
        { sent: "We walked _____ the park.", missing: "to", options: ["to", "sing", "big"] }
    ],
    'conjunctions': [
        { sent: "I like milk _____ cookies.", missing: "and", options: ["and", "run", "blue"] },
        { sent: "It was raining, _____ we stayed inside.", missing: "so", options: ["so", "jump", "girl"] },
        { sent: "Do you want tea _____ coffee?", missing: "or", options: ["or", "table", "happy"] }
    ],
    'interjections': [
        { sent: "_____! That hurt.", missing: "Ouch", options: ["Ouch", "Run", "Blue"] },
        { sent: "_____! Look at that.", missing: "Wow", options: ["Wow", "Jump", "Table"] },
        { sent: "_____! Best day ever.", missing: "Yay", options: ["Yay", "Sing", "Green"] }
    ]
};

let currentBlanksCategory = '';
let currentBlanksIndex = 0;
let lastBlanksQuestion = null;
let blanksScore = 0;

function startBlanks(category) {
    currentBlanksCategory = category;
    currentBlanksIndex = 0;
    blanksScore = 0;
    updateBlanksScore();
    showScreen('blanks-game');
    loadBlanksLevel();
}

function updateBlanksScore() {
    document.getElementById('blanks-score').innerText = blanksScore;
}

function loadBlanksLevel() {
    let list = [];
    if (currentBlanksCategory === 'random') {
        // combine all arrays
        Object.values(blankQuestions).forEach(arr => list.push(...arr));
    } else {
        list = blankQuestions[currentBlanksCategory];
    }

    // Endless mode: Random question with No Repeat
    let q;
    do {
        q = list[Math.floor(Math.random() * list.length)];
    } while (q === lastBlanksQuestion && list.length > 1);

    lastBlanksQuestion = q;

    document.getElementById('blanks-sentence').innerText = q.sent.replace('_____', '_______');

    const optionsBox = document.getElementById('blanks-options');
    optionsBox.innerHTML = '';

    document.getElementById('blanks-feedback').innerText = '';

    // Shuffle options (simple shuffle)
    const shuffled = [...q.options].sort(() => Math.random() - 0.5);

    shuffled.forEach(opt => {
        const btn = document.createElement('div');
        btn.className = 'option-card';
        btn.innerText = opt;
        btn.onclick = () => checkBlank(opt, q, btn);
        optionsBox.appendChild(btn);
    });
}

function checkBlank(selected, question, btn) {
    const feedback = document.getElementById('blanks-feedback');
    const options = document.querySelectorAll('#blanks-options .option-card');

    // Only lock if correct to allow retrying? Or lock all?
    // User wants standard flow. Let's lock all to force "Next" button usage.
    options.forEach(o => o.style.pointerEvents = 'none');

    if (selected === question.missing) {
        btn.classList.add('correct');
        feedback.innerText = "Correct!";
        feedback.style.color = "green";
        document.getElementById('blanks-sentence').innerText = question.sent.replace('_____', question.missing);
        blanksScore += 10;
        playSound('correct');
    } else {
        btn.classList.add('wrong');
        feedback.innerText = `Try again! answer: ${question.missing}`;
        feedback.style.color = "red";
        playSound('wrong');
    }
    updateBlanksScore();
}

function nextBlanksLevel() {
    // Endless mode: Just reload a new random level
    loadBlanksLevel();
}

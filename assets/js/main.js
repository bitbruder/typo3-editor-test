let allQuizData = [];
let quizData = [];

// Fisher-Yates (aka Knuth) Shuffle
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

async function fetchQuizData() {
    try {
        const response = await fetch('quizdata.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        allQuizData = await response.json();
        console.log('Quiz data loaded successfully!');
    } catch (error) {
        console.error('Error fetching quiz data:', error);
        // Handle the error appropriately in the UI
    }
}

// Quiz State
let currentQuestion = 0;
let score = 0;
let userAnswers = [];
let quizStarted = false;
let quizFinished = false;
let questionSubmitted = false;

// DOM Elements
const startScreen = document.getElementById('startScreen');
const quizContainer = document.getElementById('quizContainer');
const resultsScreen = document.getElementById('resultsScreen');
const questionContainer = document.getElementById('questionContainer');
const questionCounter = document.getElementById('questionCounter');
const progressFill = document.getElementById('progressFill');
const prevBtn = document.getElementById('prevBtn');
const skipBtn = document.getElementById('skipBtn');
const submitBtn = document.getElementById('submitBtn');
const nextBtn = document.getElementById('nextBtn');
const finishBtn = document.getElementById('finishBtn');

// Start Quiz
function startQuiz() {
    shuffleArray(allQuizData);
    quizData = allQuizData.slice(0, 50);

    quizData.forEach(question => {
        const correctAnswers = question.correct.map(c => question.options[c]);
        shuffleArray(question.options);
        question.correct = correctAnswers.map(c => question.options.indexOf(c));
    });

    currentQuestion = 0;
    score = 0;
    userAnswers = new Array(quizData.length).fill(undefined);
    quizStarted = true;
    quizFinished = false;
    questionSubmitted = false;

    startScreen.classList.add('hidden');
    resultsScreen.classList.add('hidden');
    quizContainer.classList.remove('hidden');
    loadQuestion();
}

// Load Question
function loadQuestion() {
    questionSubmitted = false;
    const question = quizData[currentQuestion];

    questionContainer.innerHTML = `
        <div class="question-card active">
            <div class="question-header">
                <span class="question-category">${question.category}</span>
                <h3 class="question-text">${question.question}</h3>
                <p class="answer-info">(${question.correct.length} correct answer(s))</p>
            </div>
            <ul class="options">
                ${question.options.map((option, index) => `
                    <li class="option" data-index="${index}">
                        <label for="answer-${currentQuestion}-${index}">
                            <input id="answer-${currentQuestion}-${index}" type="checkbox" name="answer${currentQuestion}" value="${index}" ${isAnswerChecked(index)}>
                            ${option}
                        </label>
                    </li>
                `).join('')}
            </ul>
            <div class="explanation" id="explanation">
                <h4>Explanation:</h4>
                <p>${question.explanation}</p>
            </div>
        </div>
    `;

    // Add event listeners to options
    const options = document.querySelectorAll('.option');
    options.forEach(option => {
        option.addEventListener('click', selectAnswer);
    });

    updateProgress();
    updateControls();
}

function isAnswerChecked(index) {
    const currentAnswer = userAnswers[currentQuestion];
    if (Array.isArray(currentAnswer)) {
        return currentAnswer.includes(index) ? 'checked' : '';
    }
    return '';
}

// Select Answer
function selectAnswer(e) {
    e.preventDefault();
    if (questionSubmitted) return;

    const selectedIndex = parseInt(e.currentTarget.dataset.index);

    if (userAnswers[currentQuestion] === undefined) {
        userAnswers[currentQuestion] = [];
    }
    const answerIndex = userAnswers[currentQuestion].indexOf(selectedIndex);
    if (answerIndex > -1) {
        userAnswers[currentQuestion].splice(answerIndex, 1);
    } else {
        userAnswers[currentQuestion].push(selectedIndex);
    }

    const checkbox = e.currentTarget.querySelector('input[type="checkbox"]');
    checkbox.checked = !checkbox.checked;

    e.currentTarget.classList.toggle('selected');

    updateControls();
}

function submitAnswer() {
    questionSubmitted = true;
    showExplanation();
    updateScore();
    updateControls();
}

// Show Explanation
function showExplanation() {
    const question = quizData[currentQuestion];
    const options = document.querySelectorAll('.option');
    const explanation = document.getElementById('explanation');

    options.forEach((option, index) => {
        option.classList.remove('selected');
        if (question.correct.includes(index)) {
            option.classList.add('correct');
        } else if (userAnswers[currentQuestion] && userAnswers[currentQuestion].includes(index)) {
            option.classList.add('incorrect');
        }
    });

    explanation.classList.add('show');
}

// Update Progress
function updateProgress() {
    const progress = ((currentQuestion + 1) / quizData.length) * 100;
    progressFill.style.width = progress + '%';
    questionCounter.textContent = `Question ${currentQuestion + 1} of ${quizData.length}`;
}

// Update Score
function updateScore() {
    score = calculateScore(userAnswers, quizData);
}

function calculateScore(userAnswers, quizData) {
    return userAnswers.reduce((total, answer, index) => {
        const question = quizData[index];
        if (answer === undefined) return total;

        const sortedAnswer = [...answer].sort();
        const sortedCorrect = [...question.correct].sort();
        if (JSON.stringify(sortedAnswer) === JSON.stringify(sortedCorrect)) {
            return total + 1;
        }
        return total;
    }, 0);
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { calculateScore };
}

// Update Controls
function updateControls() {
    prevBtn.disabled = currentQuestion === 0;

    const hasAnswer = userAnswers[currentQuestion] !== undefined && userAnswers[currentQuestion].length > 0;

    // Show skip button when question is not submitted
    skipBtn.classList.toggle('hidden', questionSubmitted);

    submitBtn.classList.toggle('hidden', !hasAnswer || questionSubmitted);

    const isLastQuestion = currentQuestion === quizData.length - 1;

    if (questionSubmitted) {
        if (isLastQuestion) {
            finishBtn.classList.remove('hidden');
            nextBtn.classList.add('hidden');
        } else {
            nextBtn.classList.remove('hidden');
            finishBtn.classList.add('hidden');
        }
    } else {
        nextBtn.classList.add('hidden');
        finishBtn.classList.add('hidden');
    }
}

// Previous Question
function previousQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        loadQuestion();
    }
}

// Skip Question
function skipQuestion() {
    if (currentQuestion < quizData.length - 1) {
        currentQuestion++;
        loadQuestion();
    } else {
        // If it's the last question, finish the quiz
        finishQuiz();
    }
}

// Next Question
function nextQuestion() {
    if (currentQuestion < quizData.length - 1) {
        currentQuestion++;
        loadQuestion();
    }
}

// Finish Quiz
function finishQuiz() {
    quizFinished = true;
    quizContainer.classList.add('hidden');
    resultsScreen.classList.remove('hidden');
    showResults();
}

// Show Results
function showResults() {
    const correctAnswers = score;
    const incorrectAnswers = quizData.length - score;
    const percentage = Math.round((score / quizData.length) * 100);

    document.getElementById('finalScore').textContent = `${score}/${quizData.length}`;
    document.getElementById('correctAnswers').textContent = correctAnswers;
    document.getElementById('incorrectAnswers').textContent = incorrectAnswers;
    document.getElementById('percentage').textContent = `${percentage}%`;

    const scoreMessage = document.getElementById('scoreMessage');
    let message = '';
    let messageClass = '';

    if (percentage >= 90) {
        message = '🏆 Excellent! You\'re well-prepared for the TCCE exam!';
        messageClass = 'score-excellent';
    } else if (percentage >= 75) {
        message = '👍 Good job! You have a solid understanding of TYPO3 backend features.';
        messageClass = 'score-good';
    } else if (percentage >= 60) {
        message = '📚 Not bad, but you should review some topics before taking the exam.';
        messageClass = 'score-needs-improvement';
    } else {
        message = '📖 You need more practice. Review the TYPO3 documentation and try again.';
        messageClass = 'score-needs-improvement';
    }

    scoreMessage.innerHTML = `<p class="${messageClass}">${message}</p>`;
}

// Restart Quiz
function restartQuiz() {
    startQuiz();
}

// New Quiz - restarts quiz and resets current one
function newQuiz() {
    startQuiz();
}

// Review Answers
function reviewAnswers() {
    resultsScreen.classList.add('hidden');
    quizContainer.classList.remove('hidden');
    currentQuestion = 0;
    loadQuestion();

    // Disable answer selection in review mode
    setTimeout(() => {
        const options = document.querySelectorAll('.option');
        options.forEach(option => {
            option.style.pointerEvents = 'none';
        });
    }, 100);
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    fetchQuizData();
    // Add keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!quizStarted || quizFinished) return;

        if (e.key === 'ArrowLeft' && !prevBtn.disabled) {
            previousQuestion();
        } else if (e.key === 'ArrowRight' && !nextBtn.disabled) {
            nextQuestion();
        } else if (e.key >= '1' && e.key <= '4') {
            const optionIndex = parseInt(e.key) - 1;
            const options = document.querySelectorAll('.option');
            if (options[optionIndex]) {
                options[optionIndex].click();
            }
        }
    });
});

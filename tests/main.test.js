const { calculateScore } = require('../assets/js/main');

describe('calculateScore', () => {
    it('should return 0 if no answers are correct', () => {
        const userAnswers = [[0], [0], [0]];
        const quizData = [
            { correct: [1] },
            { correct: [1] },
            { correct: [1] },
        ];
        expect(calculateScore(userAnswers, quizData)).toBe(0);
    });

    it('should return the correct score for a mix of correct and incorrect answers', () => {
        const userAnswers = [[1], [0], [2]];
        const quizData = [
            { correct: [1] },
            { correct: [1] },
            { correct: [2] },
        ];
        expect(calculateScore(userAnswers, quizData)).toBe(2);
    });

    it('should return the correct score for questions with multiple correct answers', () => {
        const userAnswers = [[0, 2], [1], [0, 1]];
        const quizData = [
            { correct: [0, 2] },
            { correct: [1] },
            { correct: [0, 1] },
        ];
        expect(calculateScore(userAnswers, quizData)).toBe(3);
    });

    it('should return 0 if the user has not answered any questions', () => {
        const userAnswers = [undefined, undefined, undefined];
        const quizData = [
            { correct: [1] },
            { correct: [1] },
            { correct: [2] },
        ];
        expect(calculateScore(userAnswers, quizData)).toBe(0);
    });
});

// ======================================
// DEFAULT QUESTION BANK
// ======================================

let questions = [

    {
        question: "Who painted Guernica?",
        options: [
            "Salvador Dalí",
            "Pablo Picasso",
            "Henri Matisse",
            "Georges Braque"
        ],
        answer: 1
    },

    {
        question: "Who painted The Starry Night?",
        options: [
            "Claude Monet",
            "Paul Cézanne",
            "Vincent van Gogh",
            "Paul Gauguin"
        ],
        answer: 2
    }

];


// ======================================
// QUIZ VARIABLES
// ======================================

let currentQuestion = 0;

let userAnswers = new Array(questions.length).fill(null);


// ======================================
// AI QUESTION GENERATOR
// ======================================

document.getElementById("generate-button")
    .addEventListener("click", function() {

        const topic = document.getElementById("topic-input").value.trim();

        const difficulty = document.querySelector(
            'input[name="difficulty"]:checked'
        ).value;

        const status = document.getElementById("generation-status");

        if (topic === "") {

            status.textContent = "Please enter a topic first.";

            return;

        }

        status.textContent =
            "Topic: " + topic +
            " | Difficulty: " + difficulty +
            " | AI service is not connected yet.";

        // AI BACKEND CONNECTION WILL BE ADDED HERE.


    });


// ======================================
// QUESTION IMPORTER
// ======================================

function importQuestions() {

    const input = document.getElementById("question-input").value;

    const status = document.getElementById("import-status");

    if (input.trim() === "") {

        status.textContent = "Please paste your questions first.";

        return;

    }

    const blocks = input.trim().split(/\n\s*\n/);

    const importedQuestions = [];

    const errors = [];

    blocks.forEach(function(block, index) {

        const lines = block.split("\n")
            .map(line => line.trim())
            .filter(line => line !== "");

        let question = "";

        let options = [];

        let answer = null;

        lines.forEach(function(line) {

            const match = line.match(/^([QABCD]|ANSWER)\s*:\s*(.*)$/i);

            if (!match) {

                errors.push(
                    `Question ${index + 1}: Invalid line "${line}".`
                );

                return;

            }

            const label = match[1].toUpperCase();

            const value = match[2].trim();

            if (label === "Q") {

                if (question !== "") {

                    errors.push(
                        `Question ${index + 1}: Duplicate question.`
                    );

                }

                question = value;

            }

            else if (label === "A") options[0] = value;

            else if (label === "B") options[1] = value;

            else if (label === "C") options[2] = value;

            else if (label === "D") options[3] = value;

            else if (label === "ANSWER") {

                const letter = value.toUpperCase();

                if (["A", "B", "C", "D"].includes(letter)) {

                    answer = letter.charCodeAt(0) - 65;

                } else {

                    errors.push(
                        `Question ${index + 1}: Answer must be A, B, C or D.`
                    );

                }

            }

        });


        if (question === "") {

            errors.push(
                `Question ${index + 1}: Missing question.`
            );

        }

        if (options.length !== 4 || options.some(option => !option)) {

            errors.push(
                `Question ${index + 1}: Four options are required.`
            );

        }

        if (answer === null) {

            errors.push(
                `Question ${index + 1}: Correct answer is missing.`
            );

        }


        if (
            question !== "" &&
            options.length === 4 &&
            options.every(option => option) &&
            answer !== null
        ) {

            importedQuestions.push({

                question: question,

                options: options,

                answer: answer

            });

        }

    });


    if (errors.length > 0) {

        status.textContent =
            "Import failed:\n" + errors.join("\n");

        return;

    }


    questions = importedQuestions;

    currentQuestion = 0;

    userAnswers = new Array(questions.length).fill(null);

    document.getElementById("result-container")
        .classList.add("hidden");

    document.getElementById("quiz-container")
        .classList.remove("hidden");

    showQuestion();

    status.textContent =
        `Successfully imported ${questions.length} questions!`;

}


// ======================================
// IMPORT BUTTON
// ======================================

document.getElementById("import-button")
    .addEventListener("click", importQuestions);


// ======================================
// DISPLAY QUESTION
// ======================================

function showQuestion() {

    const questionData = questions[currentQuestion];

    document.getElementById("question-number").textContent =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    document.getElementById("question").textContent =
        questionData.question;

    const optionsContainer = document.getElementById("options");

    optionsContainer.innerHTML = "";

    questionData.options.forEach(function(option, index) {

        const button = document.createElement("button");

        button.className = "option";

        button.textContent =
            String.fromCharCode(65 + index) + ". " + option;

        if (userAnswers[currentQuestion] === index) {

            button.classList.add("selected");

        }

        button.addEventListener("click", function() {

            userAnswers[currentQuestion] = index;

            showQuestion();

        });

        optionsContainer.appendChild(button);

    });


    document.getElementById("previous").disabled =
        currentQuestion === 0;

    document.getElementById("next").disabled =
        currentQuestion === questions.length - 1;

}


// ======================================
// NEXT BUTTON
// ======================================

document.getElementById("next").addEventListener("click", function() {

    if (currentQuestion < questions.length - 1) {

        currentQuestion++;

        showQuestion();

    }

});


// ======================================
// PREVIOUS BUTTON
// ======================================

document.getElementById("previous").addEventListener("click", function() {

    if (currentQuestion > 0) {

        currentQuestion--;

        showQuestion();

    }

});


// ======================================
// SKIP BUTTON
// ======================================

document.getElementById("skip").addEventListener("click", function() {

    if (currentQuestion < questions.length - 1) {

        currentQuestion++;

        showQuestion();

    }

});


// ======================================
// SUBMIT TEST AND SHOW RESULTS
// ======================================

document.getElementById("submit").addEventListener("click", function() {

    const confirmSubmit = confirm(
        "Are you sure you want to submit the test?"
    );

    if (!confirmSubmit) return;

    let correct = 0;

    let incorrect = 0;

    let unanswered = 0;

    const reviewContainer = document.getElementById("answer-review");

    reviewContainer.innerHTML = "";


    questions.forEach(function(question, index) {

        const selected = userAnswers[index];

        if (selected === null) {

            unanswered++;

        }

        else if (selected === question.answer) {

            correct++;

        }

        else {

            incorrect++;

            const reviewItem = document.createElement("div");

            reviewItem.className = "review-item";

            const questionTitle = document.createElement("h3");

            questionTitle.textContent =
                `Question ${index + 1}: ${question.question}`;

            const yourAnswer = document.createElement("p");

            yourAnswer.className = "wrong-answer";

            yourAnswer.textContent =
                `Your answer: ${String.fromCharCode(65 + selected)}. ${question.options[selected]}`;

            const correctAnswer = document.createElement("p");

            correctAnswer.className = "right-answer";

            correctAnswer.textContent =
                `Correct answer: ${String.fromCharCode(65 + question.answer)}. ${question.options[question.answer]}`;

            reviewItem.appendChild(questionTitle);

            reviewItem.appendChild(yourAnswer);

            reviewItem.appendChild(correctAnswer);

            reviewContainer.appendChild(reviewItem);

        }

    });


    document.getElementById("quiz-container")
        .classList.add("hidden");

    document.getElementById("result-container")
        .classList.remove("hidden");

    document.getElementById("final-score").textContent =
        `${correct} / ${questions.length}`;

    document.getElementById("correct-count").textContent =
        `Correct answers: ${correct}`;

    document.getElementById("incorrect-count").textContent =
        `Incorrect answers: ${incorrect}`;

    document.getElementById("unanswered-count").textContent =
        `Unanswered questions: ${unanswered}`;

    document.getElementById("review-heading").textContent =
        incorrect > 0
            ? "Review Incorrect Answers"
            : "No Incorrect Answers!";

    if (incorrect === 0) {

        reviewContainer.textContent =
            "Excellent! You answered every attempted question correctly.";

    }

});


// ======================================
// RESTART TEST
// ======================================

document.getElementById("restart").addEventListener("click", function() {

    currentQuestion = 0;

    userAnswers = new Array(questions.length).fill(null);

    document.getElementById("result-container")
        .classList.add("hidden");

    document.getElementById("quiz-container")
        .classList.remove("hidden");

    showQuestion();

});


// ======================================
// START APPLICATION
// ======================================

showQuestion();

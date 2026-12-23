
// ======================================
// QUESTION BANK
// ======================================

let questions = [];


// ======================================
// QUIZ VARIABLES
// ======================================

let currentQuestion = 0;

let userAnswers = [];


// ======================================
// RANDOMIZE QUESTIONS AND OPTIONS
// ======================================

function shuffleArray(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];

    }

    return shuffled;

}


function randomizeQuestions(questionBank) {

    const randomized = questionBank.map(function(question) {

        const correctOption = question.options[question.answer];

        const shuffledOptions = shuffleArray(question.options);

        const newAnswer = shuffledOptions.indexOf(correctOption);

        return {

            question: question.question,

            options: shuffledOptions,

            answer: newAnswer

        };

    });

    return shuffleArray(randomized);

}


// ======================================
// AI QUESTION GENERATOR
// ======================================

document.getElementById("generate-button")
    .addEventListener("click", async function() {

        const button = this;

        const topic = document.getElementById("topic-input").value.trim();

        const difficultyInput = document.querySelector(
            'input[name="difficulty"]:checked'
        );

        const status = document.getElementById("generation-status");

        if (topic === "") {

            status.textContent = "Please enter a topic first.";

            return;

        }

        if (!difficultyInput) {

            status.textContent = "Please select a difficulty.";

            return;

        }

        const difficulty = difficultyInput.value;

        if (button.disabled) return;

        button.disabled = true;

        status.textContent =
            "Generating and verifying 50 questions. Please wait...";


        try {

            // CONNECT TO CLOUDFLARE WORKER

            const response = await fetch(
                "https://mcq-generator-api.alwaysakash-art.workers.dev",
                {

                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        topic: topic,

                        difficulty: difficulty

                    })

                }
            );


            // READ RESPONSE

            const data = await response.json();


            // CHECK FOR ERRORS

            if (!response.ok || !data.success) {

                throw new Error(
                    data.error || "AI question generation failed."
                );

            }


            // VALIDATE QUESTION COUNT

            if (
                !Array.isArray(data.questions) ||
                data.questions.length !== 20
            ) {

                throw new Error(
                    "The backend did not return exactly 20 questions."
                );

            }


            // VALIDATE QUESTION FORMAT

            const validQuestions = data.questions.every(function(q) {

                return (
                    typeof q.question === "string" &&
                    q.question.trim() !== "" &&
                    Array.isArray(q.options) &&
                    q.options.length === 4 &&
                    q.options.every(option =>
                        typeof option === "string" &&
                        option.trim() !== ""
                    ) &&
                    Number.isInteger(q.answer) &&
                    q.answer >= 0 &&
                    q.answer <= 3
                );

            });


            if (!validQuestions) {

                throw new Error(
                    "The backend returned incorrectly formatted questions."
                );

            }


            // RANDOMIZE QUESTIONS AND OPTIONS

            questions = randomizeQuestions(data.questions);

            currentQuestion = 0;

            userAnswers = new Array(questions.length).fill(null);


            // UPDATE TEST TITLE

            document.getElementById("test-title").textContent =
                `AI Generated Test - ${topic}`;


            // SHOW NEW QUIZ

            document.getElementById("result-container")
                .classList.add("hidden");

            document.getElementById("quiz-container")
                .classList.remove("hidden");

            showQuestion();


            status.textContent =
                `Successfully generated ${questions.length} questions on "${topic}"!`;


        }

        catch (error) {

            console.error("AI Generation Error:", error);

            status.textContent =
                "Generation failed: " + error.message;

        }

        finally {

            button.disabled = false;

        }

    });


// ======================================
// RENAISSANCE QUESTION BANK
// ======================================

document.getElementById("start-bank-test")
    .addEventListener("click", async function() {

        const button = this;

        const status = document.getElementById("bank-status");

        const topic = document.getElementById("bank-select").value;

        const difficultyInput = document.querySelector(
            'input[name="bank-difficulty"]:checked'
        );

        if (!difficultyInput) {

            status.textContent = "Please select a difficulty.";

            return;

        }

        if (button.disabled) return;

        button.disabled = true;

        status.textContent = "Loading question bank...";

        try {

            // LOAD SELECTED TOPIC

            const response = await fetch(`./${topic}.json`);

            if (!response.ok) {

                throw new Error("Could not load question bank.");

            }

            const data = await response.json();


            // SELECT DIFFICULTY

            const difficulty = difficultyInput.value;

            const selectedQuestions = data[difficulty];


            // VALIDATE QUESTION BANK

            if (
                !Array.isArray(selectedQuestions) ||
                selectedQuestions.length === 0
            ) {

                throw new Error(
                    "No questions found for this difficulty."
                );

            }


            // VALIDATE QUESTION FORMAT

            const validQuestions = selectedQuestions.every(function(q) {

                return (
                    typeof q.question === "string" &&
                    q.question.trim() !== "" &&
                    Array.isArray(q.options) &&
                    q.options.length === 4 &&
                    q.options.every(option =>
                        typeof option === "string" &&
                        option.trim() !== ""
                    ) &&
                    Number.isInteger(q.answer) &&
                    q.answer >= 0 &&
                    q.answer <= 3
                );

            });


            if (!validQuestions) {

                throw new Error("Invalid question format.");

            }


            // RANDOMIZE QUESTIONS AND OPTIONS

            questions = randomizeQuestions(selectedQuestions);

            currentQuestion = 0;

            userAnswers = new Array(questions.length).fill(null);


            // UPDATE TEST TITLE

            document.getElementById("test-title").textContent =
                `${data.topic} - ${difficulty.toUpperCase()}`;


            // SHOW QUIZ

            document.getElementById("result-container")
                .classList.add("hidden");

            document.getElementById("quiz-container")
                .classList.remove("hidden");

            showQuestion();


            status.textContent =
                `Successfully loaded ${questions.length} ${difficulty} questions!`;

        }

        catch (error) {

            console.error("Question Bank Error:", error);

            status.textContent =
                "Unable to load questions: " + error.message;

        }

        finally {

            button.disabled = false;

        }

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


    questions = randomizeQuestions(importedQuestions);

    currentQuestion = 0;

    userAnswers = new Array(questions.length).fill(null);

    document.getElementById("result-container")
        .classList.add("hidden");

    document.getElementById("quiz-container")
        .classList.remove("hidden");

    document.getElementById("test-title").textContent =
        "Manually Imported Test";

    showQuestion();

    status.textContent =
        `Successfully imported and randomized ${questions.length} questions!`;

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

    questions = shuffleArray(questions);

    showQuestion();

});


// ======================================
// LOAD QUESTIONS FROM JSON
// ======================================

async function loadQuestionBank() {

    const status = document.getElementById("generation-status");

    try {

        status.textContent = "Loading questions...";

        const response = await fetch("./questions.json");

        if (!response.ok) {

            throw new Error("Could not load questions.json");

        }

        const data = await response.json();

        if (
            !Array.isArray(data) ||
            data.length === 0 ||
            !data.every(q =>
                typeof q.question === "string" &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                Number.isInteger(q.answer) &&
                q.answer >= 0 &&
                q.answer <= 3
            )
        ) {

            throw new Error("Invalid question bank format");

        }

        questions = randomizeQuestions(data);

        currentQuestion = 0;

        userAnswers = new Array(questions.length).fill(null);

        document.getElementById("test-title").textContent =
            "MCQ Test";

        showQuestion();

        status.textContent =
            `Successfully loaded ${questions.length} randomized questions!`;

    }

    catch (error) {

        console.error(error);

        status.textContent =
            "Unable to load questions. Please refresh the page.";

    }

}


// ======================================
// START APPLICATION
// ======================================

loadQuestionBank();

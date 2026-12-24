// ======================================
// GLOBAL QUESTION BANK
// ======================================

let questions = [];

let basicQuestions = [];

let renaissanceQuestions = {
    easy: [],
    hard: []
};

let questionBanksLoaded = false;


// ======================================
// QUIZ VARIABLES
// ======================================

let currentQuestion = 0;

let userAnswers = [];


// ======================================
// RANDOMIZE ARRAY
// Fisher-Yates Shuffle
// ======================================

function shuffleArray(array) {

    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];

    }

    return shuffled;

}


// ======================================
// RANDOMIZE QUESTIONS AND OPTIONS
// ======================================

function randomizeQuestions(questionBank) {

    const randomized = questionBank.map(function(q) {

        const correctOption = q.options[q.answer];

        const shuffledOptions = shuffleArray(q.options);

        const newAnswer =
            shuffledOptions.indexOf(correctOption);

        return {

            question: q.question,

            options: shuffledOptions,

            answer: newAnswer

        };

    });

    return shuffleArray(randomized);

}


// ======================================
// VALIDATE QUESTION FORMAT
// ======================================

function validateQuestions(questionBank) {

    return (
        Array.isArray(questionBank) &&
        questionBank.length > 0 &&
        questionBank.every(function(q) {

            return (
                typeof q.question === "string" &&
                q.question.trim() !== "" &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                q.options.every(function(option) {

                    return (
                        typeof option === "string" &&
                        option.trim() !== ""
                    );

                }) &&
                Number.isInteger(q.answer) &&
                q.answer >= 0 &&
                q.answer <= 3
            );

        })
    );

}


// ======================================
// LOAD BOTH JSON QUESTION BANKS
// ======================================

async function loadQuestionBanks() {

    const status =
        document.getElementById("bank-status");

    try {

        status.textContent =
            "Loading question banks...";


        // LOAD BOTH FILES SIMULTANEOUSLY

        const responses = await Promise.all([

            fetch("./questions.json"),

            fetch("./renaissance.json")

        ]);


        // CHECK BASIC QUESTION FILE

        if (!responses[0].ok) {

            throw new Error(
                "Could not load questions.json"
            );

        }


        // CHECK RENAISSANCE FILE

        if (!responses[1].ok) {

            throw new Error(
                "Could not load renaissance.json"
            );

        }


        // READ BOTH JSON FILES

        const basicData =
            await responses[0].json();

        const renaissanceData =
            await responses[1].json();


        // VALIDATE BASIC QUESTIONS

        if (!validateQuestions(basicData)) {

            throw new Error(
                "Invalid basic question bank."
            );

        }


        // VALIDATE RENAISSANCE QUESTIONS

        if (
            !validateQuestions(
                renaissanceData.easy
            ) ||
            !validateQuestions(
                renaissanceData.hard
            )
        ) {

            throw new Error(
                "Invalid Renaissance question bank."
            );

        }


        // STORE BASIC QUESTIONS

        basicQuestions = basicData;


        // STORE RENAISSANCE QUESTIONS

        renaissanceQuestions = {

            easy: renaissanceData.easy,

            hard: renaissanceData.hard

        };


        questionBanksLoaded = true;


        // MERGE ALL QUESTION BANKS

        const combinedQuestions = [

            ...basicQuestions,

            ...renaissanceQuestions.easy,

            ...renaissanceQuestions.hard

        ];


        // AUTOMATICALLY START RANDOMIZED TEST

        startQuiz(

            combinedQuestions,

            "All Question Banks"

        );


        status.textContent =

            `Successfully loaded ${combinedQuestions.length} questions!`;

    }

    catch (error) {

        console.error(
            "Question Bank Error:",
            error
        );

        status.textContent =

            "Unable to load questions: " +
            error.message;

    }

}


// ======================================
// START QUIZ
// ======================================

function startQuiz(questionBank, title) {

    if (!validateQuestions(questionBank)) {

        alert("No valid questions available.");

        return;

    }


    // RANDOMIZE QUESTIONS AND OPTIONS

    questions = randomizeQuestions(questionBank);


    // RESET QUIZ VARIABLES

    currentQuestion = 0;

    userAnswers =
        new Array(questions.length).fill(null);


    // UPDATE TEST TITLE

    document.getElementById("test-title")
        .textContent = title;


    // HIDE RESULTS

    document.getElementById("result-container")
        .hidden = true;


    // SHOW QUIZ

    document.getElementById("quiz-container")
        .hidden = false;


    // DISPLAY FIRST QUESTION

    showQuestion();

}


// ======================================
// TOPIC SELECTION INTERFACE
// ======================================

document.getElementById("bank-select")

    .addEventListener("change", function() {

        const topic = this.value;

        const difficultyHeading =
            document.getElementById(
                "bank-difficulty-heading"
            );

        const difficultyOptions =
            document.getElementById(
                "bank-difficulty-options"
            );


        // SHOW DIFFICULTY ONLY FOR RENAISSANCE

        if (topic === "renaissance") {

            difficultyHeading.hidden = false;

            difficultyOptions.hidden = false;

        }

        else {

            difficultyHeading.hidden = true;

            difficultyOptions.hidden = true;

        }

    });


// ======================================
// START SELECTED QUESTION BANK
// ======================================

document.getElementById("start-bank-test")

    .addEventListener("click", function() {

        const status =
            document.getElementById("bank-status");

        const topic =
            document.getElementById("bank-select")
                .value;


        if (!questionBanksLoaded) {

            status.textContent =
                "Question banks are still loading.";

            return;

        }


        // ==================================
        // ALL TOPICS
        // ==================================

        if (topic === "all") {

            const combinedQuestions = [

                ...basicQuestions,

                ...renaissanceQuestions.easy,

                ...renaissanceQuestions.hard

            ];

            startQuiz(

                combinedQuestions,

                "All Question Banks"

            );

            status.textContent =

                `Loaded ${combinedQuestions.length} randomized questions.`;

            return;

        }


        // ==================================
        // BASIC QUESTIONS
        // ==================================

        if (topic === "questions") {

            startQuiz(

                basicQuestions,

                "Basic Questions"

            );

            status.textContent =

                `Loaded ${basicQuestions.length} randomized basic questions.`;

            return;

        }


        // ==================================
        // RENAISSANCE QUESTIONS
        // ==================================

        if (topic === "renaissance") {

            const difficultyInput =

                document.querySelector(

                    'input[name="bank-difficulty"]:checked'

                );


            if (!difficultyInput) {

                status.textContent =
                    "Please select a difficulty.";

                return;

            }


            const difficulty =
                difficultyInput.value;


            // SELECT EASY OR HARD ARRAY

            const selectedQuestions =

                renaissanceQuestions[difficulty];


            if (!validateQuestions(selectedQuestions)) {

                status.textContent =
                    "No questions found.";

                return;

            }


            startQuiz(

                selectedQuestions,

                `Renaissance - ${difficulty.toUpperCase()}`

            );


            status.textContent =

                `Loaded ${selectedQuestions.length} ${difficulty} questions in randomized order.`;

        }

    });


// ======================================
// AI QUESTION GENERATOR
// ======================================

document.getElementById("generate-button")

    .addEventListener("click", async function() {

        const button = this;

        const topic =
            document.getElementById("topic-input")
                .value.trim();

        const difficultyInput =

            document.querySelector(

                'input[name="difficulty"]:checked'

            );

        const status =
            document.getElementById("generation-status");


        if (topic === "") {

            status.textContent =
                "Please enter a topic first.";

            return;

        }


        if (!difficultyInput) {

            status.textContent =
                "Please select a difficulty.";

            return;

        }


        const difficulty =
            difficultyInput.value;


        button.disabled = true;

        status.textContent =
            "Generating and verifying 20 questions. Please wait...";


        try {


            // CONNECT TO CLOUDFLARE WORKER

            const response = await fetch(

                "https://mcq-generator-api.alwaysakash-art.workers.dev",

                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body: JSON.stringify({

                        topic: topic,

                        difficulty: difficulty

                    })

                }

            );


            // READ RESPONSE

            const data = await response.json();


            // CHECK FOR BACKEND ERRORS

            if (!response.ok || !data.success) {

                throw new Error(

                    data.error ||
                    "AI question generation failed."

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

            if (!validateQuestions(data.questions)) {

                throw new Error(

                    "The backend returned incorrectly formatted questions."

                );

            }


            // START GENERATED QUIZ

            startQuiz(

                data.questions,

                `AI Generated Test - ${topic}`

            );


            status.textContent =

                `Successfully generated ${data.questions.length} questions on "${topic}"!`;


        }

        catch (error) {

            console.error(
                "AI Generation Error:",
                error
            );

            status.textContent =

                "Generation failed: " +
                error.message;

        }

        finally {

            button.disabled = false;

        }

    });


// ======================================
// MANUAL QUESTION IMPORTER
// ======================================

function importQuestions() {

    const input =
        document.getElementById("question-input")
            .value;

    const status =
        document.getElementById("import-status");


    if (input.trim() === "") {

        status.textContent =
            "Please paste your questions first.";

        return;

    }


    const blocks =
        input.trim().split(/\n\s*\n/);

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

            const match = line.match(

                /^([QABCD]|ANSWER)\s*:\s*(.*)$/i

            );


            if (!match) {

                errors.push(

                    `Question ${index + 1}: Invalid line "${line}".`

                );

                return;

            }


            const label =
                match[1].toUpperCase();

            const value =
                match[2].trim();


            if (label === "Q") {

                if (question !== "") {

                    errors.push(

                        `Question ${index + 1}: Duplicate question.`

                    );

                }

                question = value;

            }


            else if (label === "A") {

                options[0] = value;

            }

            else if (label === "B") {

                options[1] = value;

            }

            else if (label === "C") {

                options[2] = value;

            }

            else if (label === "D") {

                options[3] = value;

            }


            else if (label === "ANSWER") {

                const letter =
                    value.toUpperCase();

                if (
                    ["A", "B", "C", "D"]
                    .includes(letter)
                ) {

                    answer =
                        letter.charCodeAt(0) - 65;

                }

                else {

                    errors.push(

                        `Question ${index + 1}: Answer must be A, B, C or D.`

                    );

                }

            }

        });


        // VALIDATE IMPORTED QUESTION

        if (question === "") {

            errors.push(

                `Question ${index + 1}: Missing question.`

            );

        }


        if (
            options.length !== 4 ||
            ![0, 1, 2, 3].every(
                i => typeof options[i] === "string" &&
                     options[i].trim() !== ""
            )
        ) {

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
            [0, 1, 2, 3].every(
                i => typeof options[i] === "string" &&
                     options[i].trim() !== ""
            ) &&
            answer !== null
        ) {

            importedQuestions.push({

                question: question,

                options: options,

                answer: answer

            });

        }

    });


    // DISPLAY IMPORT ERRORS

    if (errors.length > 0) {

        status.textContent =

            "Import failed:\n" +

            errors.join("\n");

        return;

    }


    // START IMPORTED QUIZ

    startQuiz(

        importedQuestions,

        "Manually Imported Test"

    );


    status.textContent =

        `Successfully imported and randomized ${importedQuestions.length} questions!`;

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

    if (
        questions.length === 0 ||
        !questions[currentQuestion]
    ) {

        return;

    }


    const questionData =
        questions[currentQuestion];


    // UPDATE QUESTION NUMBER

    document.getElementById("question-number")

        .textContent =

            `Question ${currentQuestion + 1} of ${questions.length}`;


    // UPDATE QUESTION TEXT

    document.getElementById("question")

        .textContent =

            questionData.question;


    const optionsContainer =

        document.getElementById("options");


    optionsContainer.innerHTML = "";


    // CREATE ANSWER OPTIONS

    questionData.options.forEach(function(option, index) {

        const button =
            document.createElement("button");

        button.className = "option";


        button.textContent =

            String.fromCharCode(65 + index) +

            ". " +

            option;


        // HIGHLIGHT SELECTED ANSWER

        if (userAnswers[currentQuestion] === index) {

            button.classList.add("selected");

        }


        // SAVE SELECTED ANSWER

        button.addEventListener("click", function() {

            userAnswers[currentQuestion] = index;

            showQuestion();

        });


        optionsContainer.appendChild(button);

    });


    // UPDATE NAVIGATION BUTTONS

    document.getElementById("previous").disabled =

        currentQuestion === 0;


    document.getElementById("next").disabled =

        currentQuestion === questions.length - 1;

}


// ======================================
// NEXT BUTTON
// ======================================

document.getElementById("next")

    .addEventListener("click", function() {

        if (
            currentQuestion <
            questions.length - 1
        ) {

            currentQuestion++;

            showQuestion();

        }

    });


// ======================================
// PREVIOUS BUTTON
// ======================================

document.getElementById("previous")

    .addEventListener("click", function() {

        if (currentQuestion > 0) {

            currentQuestion--;

            showQuestion();

        }

    });


// ======================================
// SKIP BUTTON
// ======================================

document.getElementById("skip")

    .addEventListener("click", function() {

        if (
            currentQuestion <
            questions.length - 1
        ) {

            currentQuestion++;

            showQuestion();

        }

    });


// ======================================
// SUBMIT TEST AND SHOW RESULTS
// ======================================

document.getElementById("submit")

    .addEventListener("click", function() {


        const confirmSubmit = confirm(

            "Are you sure you want to submit the test?"

        );


        if (!confirmSubmit) return;


        let correct = 0;

        let incorrect = 0;

        let unanswered = 0;


        const reviewContainer =

            document.getElementById("answer-review");


        reviewContainer.innerHTML = "";


        // CHECK ALL ANSWERS

        questions.forEach(function(question, index) {

            const selected =
                userAnswers[index];


            // UNANSWERED

            if (selected === null) {

                unanswered++;

            }


            // CORRECT

            else if (selected === question.answer) {

                correct++;

            }


            // INCORRECT

            else {

                incorrect++;


                const reviewItem =
                    document.createElement("div");

                reviewItem.className =
                    "review-item";


                const questionTitle =
                    document.createElement("h3");

                questionTitle.textContent =

                    `Question ${index + 1}: ${question.question}`;


                const yourAnswer =
                    document.createElement("p");

                yourAnswer.className =
                    "wrong-answer";

                yourAnswer.textContent =

                    `Your answer: ${String.fromCharCode(65 + selected)}. ${question.options[selected]}`;


                const correctAnswer =
                    document.createElement("p");

                correctAnswer.className =
                    "right-answer";

                correctAnswer.textContent =

                    `Correct answer: ${String.fromCharCode(65 + question.answer)}. ${question.options[question.answer]}`;


                reviewItem.appendChild(questionTitle);

                reviewItem.appendChild(yourAnswer);

                reviewItem.appendChild(correctAnswer);

                reviewContainer.appendChild(reviewItem);

            }

        });


        // HIDE QUIZ

        document.getElementById("quiz-container")

            .hidden = true;


        // SHOW RESULTS

        document.getElementById("result-container")

            .hidden = false;


        // DISPLAY FINAL SCORE

        document.getElementById("final-score")

            .textContent =

                `${correct} / ${questions.length}`;


        document.getElementById("correct-count")

            .textContent =

                `Correct answers: ${correct}`;


        document.getElementById("incorrect-count")

            .textContent =

                `Incorrect answers: ${incorrect}`;


        document.getElementById("unanswered-count")

            .textContent =

                `Unanswered questions: ${unanswered}`;


        // UPDATE REVIEW HEADING

        document.getElementById("review-heading")

            .textContent =

                incorrect > 0

                    ? "Review Incorrect Answers"

                    : "No Incorrect Answers!";


        if (incorrect === 0) {

            reviewContainer.textContent =

                "You have no incorrect answers.";

        }

    });


// ======================================
// RESTART TEST
// ======================================

document.getElementById("restart")

    .addEventListener("click", function() {


        // RANDOMIZE AGAIN

        questions = randomizeQuestions(questions);


        // RESET ANSWERS

        currentQuestion = 0;

        userAnswers =
            new Array(questions.length).fill(null);


        // HIDE RESULTS

        document.getElementById("result-container")

            .hidden = true;


        // SHOW QUIZ

        document.getElementById("quiz-container")

            .hidden = false;


        // DISPLAY FIRST QUESTION

        showQuestion();

    });


// ======================================
// START APPLICATION AUTOMATICALLY
// ======================================

loadQuestionBanks();

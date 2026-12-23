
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
// WEBLLM SETTINGS
// ======================================

const MODEL_ID = "Qwen2.5-1.5B-Instruct-q4f16_1-MLC";

let engine = null;
let webllmModule = null;


// ======================================
// ELEMENTS
// ======================================

const generateButton = document.getElementById("generate-button");
const generationStatus = document.getElementById("generation-status");


// ======================================
// AI QUESTION GENERATOR
// ======================================

generateButton.addEventListener("click", generateQuestions);


async function generateQuestions() {

    const topic = document.getElementById("topic-input").value.trim();

    const selectedDifficulty = document.querySelector(
        'input[name="difficulty"]:checked'
    );

    if (topic === "") {
        generationStatus.textContent = "Please enter a topic first.";
        return;
    }

    if (!selectedDifficulty) {
        generationStatus.textContent = "Please select a difficulty.";
        return;
    }

    const difficulty = selectedDifficulty.value;

    generateButton.disabled = true;

    try {

        // Check WebGPU support

        if (!navigator.gpu) {
            throw new Error(
                "Your browser or device does not support WebGPU. AI generation is unavailable on this device. You can still use the Manual Question Importer."
            );
        }


        // Load WebLLM

        if (!engine) {

            generationStatus.textContent =
                "Connecting to the AI model...";

            webllmModule = await import(
                "https://esm.run/@mlc-ai/web-llm"
            );

            generationStatus.textContent =
                "Downloading and preparing the AI model. This may take some time on the first visit...";

            engine = await webllmModule.CreateMLCEngine(
                MODEL_ID,
                {
                    initProgressCallback: function (report) {

                        if (report && report.text) {
                            generationStatus.textContent =
                                "Loading AI model: " + report.text;
                        }

                    }
                }
            );

        }


        // Generate questions in batches of 10

        const generatedQuestions = [];

        for (let batch = 0; batch < 5; batch++) {

            const batchNumber = batch + 1;

            generationStatus.textContent =
                `Generating batch ${batchNumber} of 5...`;


            const prompt = `
Create exactly 10 multiple-choice examination questions.

TOPIC:
${topic}

DIFFICULTY:
${difficulty}

REQUIREMENTS:

1. Every question must be relevant to the given topic.
2. Each question must have exactly four options.
3. Only one option must be correct.
4. The three incorrect options must be plausible.
5. Avoid duplicate questions.
6. Do not repeat the same question in different wording.
7. Make the questions appropriate for the selected difficulty.
8. Use accurate and factually reliable information.
9. Do not invent historical dates, artists, artworks, facts or events.
10. Distribute correct answers across A, B, C and D.
11. Do not include explanations.
12. Do not include introductory or concluding text.

Return ONLY valid JSON in this exact structure:

{
  "questions": [
    {
      "question": "Question text",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "answer": 0
    }
  ]
}

The answer must be a number:
0 = Option A
1 = Option B
2 = Option C
3 = Option D

Generate exactly 10 questions.
`;


            const response = await engine.chat.completions.create({

                messages: [
                    {
                        role: "system",
                        content:
                            "You are an accurate examination question generator. Follow the requested JSON structure exactly."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],

                temperature: 0.3,
                max_tokens: 2200,

                response_format: {
    type: "json_object",

    schema: JSON.stringify({
        type: "object",

        properties: {
            questions: {
                type: "array",
                minItems: 10,
                maxItems: 10,

                items: {
                    type: "object",

                    properties: {
                        question: {
                            type: "string"
                        },

                        options: {
                            type: "array",
                            minItems: 4,
                            maxItems: 4,

                            items: {
                                type: "string"
                            }
                        },

                        answer: {
                            type: "integer",
                            minimum: 0,
                            maximum: 3
                        }
                    },

                    required: [
                        "question",
                        "options",
                        "answer"
                    ]
                }
            }
        },

        required: ["questions"]
    })
}

            });


            // Read AI response

            const aiText =
                response.choices[0].message.content;

            if (!aiText) {
                throw new Error(
                    `The AI returned an empty response in batch ${batchNumber}.`
                );
            }


            // Convert response into JavaScript data

            let parsedData;

            try {

                parsedData = JSON.parse(aiText);

            } catch (error) {

                throw new Error(
                    `The AI returned invalid JSON in batch ${batchNumber}. Please try again.`
                );

            }


            if (
                !parsedData.questions ||
                !Array.isArray(parsedData.questions)
            ) {
                throw new Error(
                    `The AI response in batch ${batchNumber} has an incorrect structure.`
                );
            }


            // Validate every question

            const validBatch = parsedData.questions.filter(function(q) {

                return (
                    q &&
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

            });


            if (validBatch.length !== 10) {

                throw new Error(
                    `Batch ${batchNumber} did not contain 10 valid questions. Only ${validBatch.length} passed validation. Please try again.`
                );

            }


            generatedQuestions.push(...validBatch);

        }


        // Final validation

        if (generatedQuestions.length !== 50) {
            throw new Error(
                "The AI did not generate exactly 50 valid questions."
            );
        }


        // Replace the current question bank

        questions = generatedQuestions;

        currentQuestion = 0;

        userAnswers = new Array(questions.length).fill(null);


        // Update quiz title

        document.getElementById("test-title").textContent =
            `${topic} — ${difficulty} Test`;


        // Hide results if visible

        document.getElementById("result-container")
            .classList.add("hidden");


        // Show quiz

        document.getElementById("quiz-container")
            .classList.remove("hidden");


        // Display first question

        showQuestion();


        generationStatus.textContent =
            "Successfully generated 50 questions!";


        // Scroll to quiz

        document.getElementById("quiz-container")
            .scrollIntoView({
                behavior: "smooth"
            });

    }

    catch (error) {

        console.error("AI Generator Error:", error);

        generationStatus.textContent =
            "Generation failed: " + error.message;

    }

    finally {

        generateButton.disabled = false;

    }

}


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

    document.getElementById("test-title").textContent =
        "Imported MCQ Test";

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

// ======================================
// WELCOME POP-UP
// ======================================

const welcomeModal = document.getElementById("welcome-modal");

const welcomeCloseButton = document.getElementById("welcome-close");

// Check whether the visitor has already seen the welcome message
if (sessionStorage.getItem("welcomeShown") === "true") {

    welcomeModal.style.display = "none";

}

// Close the welcome pop-up
welcomeCloseButton.addEventListener("click", function() {

    welcomeModal.style.display = "none";

    sessionStorage.setItem("welcomeShown", "true");

});

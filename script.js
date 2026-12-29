
"use strict";

// NEP AI - Educational System + Browser AI

import { CreateMLCEngine } from
"https://esm.run/@mlc-ai/web-llm";

// ===================================
// EDUCATIONAL DATABASE
// ===================================

const lesson_database = {
    1: {
        Mathematics: [
            {
                lesson: "Introduction to Numbers",
                explanation: "Numbers are symbols used for counting and measuring.",
                examples: ["1, 2, 3, 4, 5", "There are 5 apples."]
            },
            {
                lesson: "Addition",
                explanation: "Addition means combining two or more numbers to find their total.",
                examples: ["2 + 3 = 5", "4 + 5 = 9"]
            },
            {
                lesson: "Subtraction",
                explanation: "Subtraction means taking one number away from another.",
                examples: ["5 - 2 = 3", "9 - 4 = 5"]
            }
        ]
    }
};

// ===================================
// DISPLAY MESSAGES
// ===================================

function addMessage(text, sender) {
    const messages = document.getElementById("messages");
    if (!messages) return;

    const message = document.createElement("div");
    message.className = "message " + sender;
    message.textContent = text;

    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;
}

// ===================================
// LESSON SYSTEM
// ===================================

function get_lessons(grade, subject) {
    if (!lesson_database[grade]) {
        return "Grade not found in my lesson database.";
    }

    if (!lesson_database[grade][subject]) {
        return "No lessons available for this subject yet.";
    }

    return lesson_database[grade][subject]
        .map((item, index) => `${index + 1}. ${item.lesson}`)
        .join("\n");
}

function findLesson(question) {
    const q = question.toLowerCase();

    for (const grade in lesson_database) {
        for (const subject in lesson_database[grade]) {
            for (const item of lesson_database[grade][subject]) {
                if (q.includes(item.lesson.toLowerCase())) {
                    return (
                        item.lesson + "\n\n" +
                        item.explanation + "\n\nExamples:\n" +
                        item.examples.join("\n")
                    );
                }
            }
        }
    }

    return null;
}

// ===================================
// OLD KNOWLEDGE SYSTEM
// ===================================

function getNEPAnswer(question) {
    const q = question.toLowerCase().trim();

    if (q.includes("who created you") || q.includes("who made you")) {
        return "I was created by Rajendra Bohara.";
    }

    if (q.includes("hello") || q === "hi" || q.includes("नमस्ते")) {
        return "Hello! 👋 Welcome to NEP AI. How can I help you?";
    }

    if (q.includes("your name") || q.includes("who are you")) {
        return "I am NEP AI, an independent educational assistant.";
    }

    if (q.includes("what can you do")) {
        return "I help students learn subjects and explore educational topics.";
    }

    if (
        q.includes("grade 1") &&
        (q.includes("mathematics") || q.includes("math")) &&
        (q.includes("lesson") || q.includes("chapter"))
    ) {
        return "Grade 1 - Mathematics\n\n" +
            get_lessons(1, "Mathematics");
    }

    const lessonAnswer = findLesson(q);
    if (lessonAnswer) return lessonAnswer;

    if (q.includes("what is mathematics")) {
        return "Mathematics is the study of numbers, shapes, patterns and calculations.";
    }

    if (q.includes("what is science")) {
        return "Science is the systematic study of the natural world.";
    }

    if (q.includes("what is computer")) {
        return "A computer is an electronic device that processes data and produces information.";
    }

    if (q.includes("capital of nepal") || q.includes("नेपालको राजधानी")) {
        return "Kathmandu is the capital city of Nepal.";
    }

    return null;
}

// ===================================
// BROWSER LOCAL AI
// ===================================

let engine = null;
let loadingPromise = null;

const MODEL_NAME = "Qwen3-0.6B-q4f16_1-MLC";

async function loadAI() {
    if (engine) return engine;
    if (loadingPromise) return loadingPromise;

    if (!navigator.gpu) {
        throw new Error(
            "WebGPU is not supported by this browser or device."
        );
    }

    loadingPromise = (async () => {
        addMessage(
            "🤖 Downloading local AI model. Please wait...",
            "bot"
        );

        const newEngine = await CreateMLCEngine(
            MODEL_NAME,
            {
                initProgressCallback: (progress) => {
                    console.log(progress.text);
                }
            }
        );

        engine = newEngine;

        addMessage("✅ NEP AI local model is ready!", "bot");

        return engine;
    })();

    try {
        return await loadingPromise;
    } catch (error) {
        loadingPromise = null;
        throw error;
    }
}

// ===================================
// GENERATE AI ANSWER
// ===================================

async function getAIAnswer(question) {
    const ai = await loadAI();

    const response = await ai.chat.completions.create({
        messages: [
            {
                role: "system",
                content:
                    "You are NEP AI, an educational assistant. " +
                    "Answer accurately in simple English or Nepali. " +
                    "Help students understand lessons step by step."
            },
            {
                role: "user",
                content: question
            }
        ],
        temperature: 0.7,
        max_tokens: 500
    });

    return response.choices[0].message.content;
}

// ===================================
// SEND MESSAGE
// ===================================

let isThinking = false;

async function sendMessage() {
    if (isThinking) return;

    const input = document.getElementById("userInput");
    const button = document.getElementById("sendButton");

    if (!input) return;

    const question = input.value.trim();
    if (!question) return;

    addMessage(question, "user");
    input.value = "";

    const oldAnswer = getNEPAnswer(question);

    if (oldAnswer) {
        addMessage(oldAnswer, "bot");
        return;
    }

    isThinking = true;
    if (button) button.disabled = true;

    const messages = document.getElementById("messages");
    const thinkingMessage = document.createElement("div");

    thinkingMessage.className = "message bot";
    thinkingMessage.textContent = "🤔 NEP AI is thinking...";
    messages.appendChild(thinkingMessage);

    try {
        const answer = await getAIAnswer(question);
        thinkingMessage.remove();
        addMessage(answer, "bot");

    } catch (error) {
        thinkingMessage.remove();

        console.error("NEP AI Error:", error);

        addMessage(
            "Sorry! Local AI could not start.\n\n" +
            "Please check your internet connection, WebGPU support, " +
            "and available device memory.\n\n" +
            "Error: " + error.message,
            "bot"
        );

    } finally {
        isThinking = false;
        if (button) button.disabled = false;
    }
}

// ===================================
// EVENT LISTENERS
// ===================================

window.sendMessage = sendMessage;

const button = document.getElementById("sendButton");
const input = document.getElementById("userInput");

if (button) {
    button.addEventListener("click", sendMessage);
}

if (input) {
    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    });
}

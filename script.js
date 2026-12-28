
function sendMessage() {
    const input = document.getElementById("userInput");
    const messages = document.getElementById("messages");

    if (!input || !messages) {
        console.error("NEP AI: HTML elements not found!");
        return;
    }

    const question = input.value.trim();

    if (question === "") {
        return;
    }

    // Display user message
    const userMessage = document.createElement("div");
    userMessage.className = "message user";
    userMessage.textContent = question;

    messages.appendChild(userMessage);

    input.value = "";

    // Display AI response
    const botMessage = document.createElement("div");
    botMessage.className = "message bot";

    botMessage.textContent =
        "Hello! I am NEP AI. My independent AI engine is under development.";

    messages.appendChild(botMessage);

    messages.scrollTop = messages.scrollHeight;
}

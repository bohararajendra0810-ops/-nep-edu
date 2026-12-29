async function sendMessage() {
    const input = document.getElementById("userInput");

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

    try {
        addMessage("🤔 NEP AI is thinking...", "bot");

        const answer = await getAIAnswer(question);

        const messages = document.getElementById("messages");

        if (messages && messages.lastElementChild) {
            messages.lastElementChild.remove();
        }

        addMessage(answer, "bot");

    } catch (error) {
        const messages = document.getElementById("messages");

        if (messages && messages.lastElementChild) {
            messages.lastElementChild.remove();
        }

        addMessage(
            "NEP AI Error: " + error.message,
            "bot"
        );
    }
}

window.sendMessage = sendMessage;

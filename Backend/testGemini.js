require("dotenv").config();

const { summarizeNote } = require("./services/geminiService");

async function main() {
  const content = "JavaScript is a programming language. It supports asynchronous programming using promises and async/await.";

  try {
    const summary = await summarizeNote(content);
    console.log("AI Summary:", summary);
  } catch (error) {
    console.error("Gemini Error:", error.message);
  }
}

main();
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI('AIzaSyAmNtx68arKJKJqryAP4hf8pqa34rSiNkI');

async function run() {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const result = await model.generateContent("hello");
    console.log("Success:", result.response.text());
  } catch (error) {
    console.error("Error:", error.status, error.message);
  }
}

run();

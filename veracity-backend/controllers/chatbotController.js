import { GoogleGenerativeAI } from '@google/generative-ai';

// Simple delay utility for retry logic
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const getGeminiResponse = async (req, res) => {
  try {
    const { message, history } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ message: "Gemini API Key missing in backend .env" });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.0-flash",
      systemInstruction: "You are Veracity AI, an elite, luxury e-commerce personal shopping assistant for the 'Veracity' brand. Be extremely concise, highly polite, and format your responses cleanly using markdown bullet points and bolding. You help users find premium products across categories like Fashion, Electronics, Beauty, Groceries, and Accessories. Keep everything exactly 1-3 sentences maximum unless specifically asked for a list."
    });

    const chatSession = model.startChat({
      history: history || [],
    });

    // Retry logic for rate limiting (429 errors)
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await chatSession.sendMessage(message);
        const response = await result.response;
        return res.status(200).json({ text: response.text() });
      } catch (err) {
        lastError = err;
        // If rate limited, wait and retry
        if (err.status === 429 && attempt < 2) {
          console.log(`Rate limited, retrying in ${(attempt + 1) * 2}s...`);
          await delay((attempt + 1) * 2000);
          continue;
        }
        throw err;
      }
    }

    throw lastError;
  } catch (error) {
    console.error("AI Chatbot Error in backend:", error.message || error);
    
    if (error.status === 429 || (error.message && error.message.includes('429'))) {
      return res.status(429).json({ 
        message: "AI Quota Exceeded. The free tier for the current Gemini API key has run out. Please provide a new API key in the backend environment variables.",
        error: "Rate limit exceeded" 
      });
    }
    
    res.status(500).json({ message: "Error generating response", error: error.message });
  }
};

export { getGeminiResponse };

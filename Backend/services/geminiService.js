const { GoogleGenAI } = require("@google/genai");
const ai= new GoogleGenAI({
    apiKey:process.env.GEMINI_API_KEY
});

async function summarizeNote(content) {
 
  const prompt=`Summarize the following note in 4–6 concise bullet points.

    Also extract the key takeaways.
    Use simple language.
    Do not add information that is not in the note.

    Note:
    ${content}`;
    const response=await ai.models.generateContent({
        model:"gemini-3.5-flash-lite",
        contents:prompt,

    });
    return response.text;

}

module.exports={summarizeNote };

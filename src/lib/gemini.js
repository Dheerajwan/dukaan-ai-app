const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent`

export const generatePoster = async (prompt) => {
  const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        responseModalities: ["image", "text"],
      }
    })
  })

  if (!response.ok) {
    throw new Error('Gemini API error')
  }

  const data = await response.json()
  const imageData = data.candidates[0].content.parts.find(p => p.inlineData)
  return `data:image/png;base64,${imageData.inlineData.data}`
} 

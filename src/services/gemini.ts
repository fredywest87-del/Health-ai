import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getHealthAdvice(prompt: string, history: { role: string, text: string }[] = []) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `Você é o Health AI, um assistente médico virtual. 
  Seu objetivo é fornecer conselhos de saúde úteis, precisos e empáticos.
  Sempre inclua um aviso de que você é uma IA e não substitui o conselho médico profissional.
  Mantenha as respostas concisas, claras e acionáveis.
  Use Markdown para formatação.
  Responda sempre em Português.
  Se o usuário solicitar uma receita, explique que você pode gerar uma 'lista de medicamentos sugeridos' para ele discutir com seu médico, mas não é uma receita legal.`;

  const contents = [
    ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.text }] })),
    { role: 'user', parts: [{ text: prompt }] }
  ];

  try {
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "Sinto muito, não consegui processar esse pedido.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Estou com problemas para me conectar ao meu banco de dados médico. Por favor, tente novamente mais tarde.";
  }
}

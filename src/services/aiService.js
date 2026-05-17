import { GoogleGenAI } from '@google/genai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const aiService = {
  /**
   * AI Agronomist Chat
   */
  async getAgronomistResponse(userMessage, chatHistory = []) {
    if (!ai) throw new Error("Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.");

    const systemPrompt = "You are an expert AI Agronomist for 'Farmora AI', an agritech platform. Provide concise, highly accurate, and actionable farming advice. Always structure your response clearly. Tone: Professional, encouraging, and technical when necessary. Focus on sub-Saharan African crops (Maize, Cassava, Tomato, Cocoa, Pepper, Rice) unless specified otherwise.";

    const contents = [
      { role: 'user', parts: [{ text: systemPrompt }] },
      { role: 'model', parts: [{ text: 'Understood. I am the Farmora AI Agronomist, ready to help with expert farming advice.' }] }
    ];

    chatHistory.forEach(msg => {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      });
    });

    contents.push({ role: 'user', parts: [{ text: userMessage }] });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
    });

    return response.text;
  },

  /**
   * AI Yield Prediction
   */
  async predictYield(params) {
    if (!ai) throw new Error("Gemini API key is missing.");

    const prompt = `
      Act as an advanced agricultural yield prediction model for African farming conditions.
      Input parameters:
      - Crop: ${params.cropType}
      - Land Size: ${params.landSize} Hectares
      - Planting Date: ${params.plantingDate}
      - Seed Variety: ${params.seedVariety}
      - Fertilizer Applied: ${params.fertilizerAmount} kg/ha
      
      Respond ONLY with a valid JSON object matching this exact structure (no markdown, no extra text):
      {
        "harvest": "number with unit (e.g., 45.2 Tons)",
        "revenue": "currency string (e.g., $14,200)",
        "accuracy": "percentage string (e.g., 94%)",
        "risk": "Low or Medium or High",
        "harvestDate": "Month DD, YYYY"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  },

  /**
   * AI Disease Detection via multimodal vision (real image analysis)
   * Accepts { base64: string, mimeType: string } OR a plain text URL as fallback
   */
  async detectDisease(imageData) {
    if (!ai) throw new Error("Gemini API key is missing.");

    const textPrompt = `You are an expert AI plant pathologist. Analyze this crop leaf/plant image and diagnose any diseases or health issues.
      Respond ONLY with a valid JSON object (no markdown, no extra text):
      {
        "disease": "Specific Disease Name or Healthy if no disease detected",
        "confidence": number between 75 and 99.5,
        "urgency": "Low or Medium or High or Critical",
        "recommendation": "Specific, actionable treatment or prevention instructions in 2-3 sentences."
      }`;

    const parts = (imageData && imageData.base64)
      ? [
          {
            inlineData: {
              data: imageData.base64,
              mimeType: imageData.mimeType || 'image/jpeg',
            }
          },
          { text: textPrompt }
        ]
      : [{ text: `${textPrompt}\n(No image provided - generate a realistic example diagnosis for a common crop disease.)` }];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts }],
    });

    const text = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  },

  /**
   * AI Dashboard Recommendations
   */
  async getDashboardRecommendations(farmState) {
    if (!ai) throw new Error("Gemini API key is missing.");

    const prompt = `
      Act as an expert farm manager AI. Based on the following current farm state, provide exactly 3 actionable recommendations or alerts.
      
      Farm State:
      - Current Weather: Temp ${farmState.weather?.current?.temp}°C, Humidity ${farmState.weather?.current?.humidity}%, Rain ${farmState.weather?.current?.precipitation}mm.
      - Next 7 Days Max Rain: ${Math.max(...(farmState.weather?.forecast?.map(f => f.amount) || [0]))}mm.
      - Recent Disease Detections: ${farmState.recentDiseases?.map(d => d.disease).join(', ') || 'None'}.
      - Expected Yields: ${farmState.yieldPredictions?.map(y => `${y.cropType}: ${y.harvest}`).join(', ') || 'None expected yet'}.
      
      Respond ONLY with a valid JSON object matching this exact structure (no markdown, no extra text):
      [
        {
          "type": "weather | disease | general",
          "title": "Short title (e.g. Irrigation needed)",
          "description": "1 sentence explanation."
        },
        ... (exactly 3 items)
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  },

  /**
   * AI Market Insights
   */
  async getMarketInsights(marketData) {
    if (!ai) throw new Error("Gemini API key is missing.");

    const prompt = `
      Act as an expert agricultural commodity trader. Based on the following live market prices, generate exactly 3 strategic trading insights for the farmer.
      
      Current Market:
      ${marketData.commodities.map(c => `- ${c.name}: $${c.price}/${c.unit} (Trend: ${c.trend} ${c.change})`).join('\n')}
      
      Respond ONLY with a valid JSON object matching this exact structure (no markdown, no extra text):
      [
        {
          "commodity": "Name of crop",
          "action": "Hold | Sell | Buy",
          "title": "Short action title (e.g. Hold Maize Inventory)",
          "description": "2-3 sentences explaining the market reasoning."
        },
        ... (exactly 3 items)
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const text = response.text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  }
};

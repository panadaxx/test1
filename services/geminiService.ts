
import { GoogleGenAI } from "@google/genai";
import { Message, MessageType } from "../types";

// Helper to initialize AI using custom key or environment key
const getAI = () => {
    // 优先使用用户在设置界面配置并保存到本地的 Key
    const customKey = localStorage.getItem('gemini_api_key');
    const apiKey = customKey || process.env.API_KEY;
    
    if (!apiKey) {
        throw new Error("API Key is missing. Please configure it in Settings.");
    }
    return new GoogleGenAI({ apiKey });
};

// Generate a reply using Gemini 3 or Gemini 2.5 series models
export const generateReply = async (
  history: Message[],
  systemInstruction: string,
  lastUserMessage: Message
): Promise<string> => {
  try {
    const ai = getAI();
    const savedModel = localStorage.getItem('gemini_model') || 'gemini-3-flash-preview';

    const recentHistory = history.slice(-6).map(msg => ({
      role: msg.senderId === 'me' ? 'user' : 'model',
      parts: [
        msg.type === MessageType.IMAGE 
          ? { text: "[Sent an image]" } 
          : msg.type === MessageType.AUDIO
            ? { text: `[Sent a voice message. Transcription: ${msg.transcription || 'unknown'}]` }
            : msg.type === MessageType.FILE
              ? { text: `[Sent a file: ${msg.fileName || 'unknown'}]` }
              : { text: msg.content }
      ]
    }));

    let parts: any[] = [];
    
    if (lastUserMessage.type === MessageType.IMAGE) {
        const base64Data = lastUserMessage.content.split(',')[1];
        parts.push({
            inlineData: {
                mimeType: 'image/jpeg', 
                data: base64Data
            }
        });
        parts.push({ text: "Please look at this image I sent you." });
    } else if (lastUserMessage.type === MessageType.AUDIO) {
        parts.push({ text: `(User sent a voice message. Content: "${lastUserMessage.transcription}". Please reply naturally to this spoken content.)` });
    } else if (lastUserMessage.type === MessageType.FILE) {
        parts.push({ text: `(User sent a file named "${lastUserMessage.fileName}". Please acknowledge receipt of the file.)` });
    } else {
        parts.push({ text: lastUserMessage.content });
    }

    const modelId = lastUserMessage.type === MessageType.IMAGE ? 'gemini-2.5-flash-image' : savedModel;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        ...recentHistory.slice(0, -1),
        { role: 'user', parts: parts }
      ],
      config: {
        systemInstruction: systemInstruction,
      }
    });

    return response.text || "...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "API 连接失败，请检查设置中的 API Key 是否正确。";
  }
};

export const transcribeAudio = async (base64Audio: string): Promise<string> => {
    try {
        const ai = getAI();
        const cleanBase64 = base64Audio.split(',')[1] || base64Audio;
        const savedModel = localStorage.getItem('gemini_model') || 'gemini-3-flash-preview';
        
        const response = await ai.models.generateContent({
            model: savedModel, 
            contents: [
                {
                    parts: [
                        { 
                            inlineData: { 
                                mimeType: 'audio/webm',
                                data: cleanBase64 
                            } 
                        },
                        { text: "Please transcribe this audio exactly as spoken. Return ONLY the text content, no introductory words." }
                    ]
                }
            ]
        });
        
        return response.text?.trim() || "无法识别音频内容";
    } catch (error) {
        console.error("Transcription failed:", error);
        return "转文字失败";
    }
}

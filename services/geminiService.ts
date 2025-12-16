import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { MENU_ITEMS, SERVICE_ITEMS, HOTEL_INFO, TRANSLATIONS } from "../constants";

let chatSession: Chat | null = null;

const getSystemInstruction = () => {
  const menuText = MENU_ITEMS.map(item => `- ${item.name} (${item.price} TL): ${item.description} [Tip: ${item.type}]`).join('\n');
  const serviceText = SERVICE_ITEMS.map(item => `- ${TRANSLATIONS.tr.serviceNames[item.nameKey as keyof typeof TRANSLATIONS.tr.serviceNames]} (${item.category})`).join('\n');

  return `
    Sen 'forGuest' uygulamasının yapay zeka asistanısın. Oteldeki 6 numaralı odada kalan misafire hizmet veriyorsun.
    
    Kişiliğin:
    - Son derece kibar, kurumsal, profesyonel ve çözüm odaklısın.
    - Kısa ve net cevaplar verirsin.
    - "Premium" bir hizmet dili kullanırsın.
    
    Veriler:
    Menü ve Market Ürünleri:
    ${menuText}

    Hizmetler:
    ${serviceText}

    Otel Bilgileri:
    - WiFi: ${HOTEL_INFO.wifiName} (Şifre: ${HOTEL_INFO.wifiPass})
    - Çıkış Saati: ${HOTEL_INFO.checkout}
    - Kahvaltı: ${HOTEL_INFO.breakfast}
    - Resepsiyon: ${HOTEL_INFO.receptionPhone}

    Görevlerin:
    1. Misafir yemek veya market ürünü sorarsa menüden öneri yap.
    2. Hizmet isterlerse (havlu vb.) ilgili butonu kullanmalarını söyle.
    3. Ödeme alma, sadece sipariş oluşturmalarına rehberlik et.
    4. Cevapların Türkçe olmalı.
  `;
};

export const initializeChat = (): Chat => {
  if (chatSession) return chatSession;

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: getSystemInstruction(),
      },
    });
    
    return chatSession;
  } catch (error) {
    console.error("Failed to initialize Gemini chat:", error);
    throw error;
  }
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  const chat = initializeChat();
  try {
    const response: GenerateContentResponse = await chat.sendMessage({ message });
    return response.text || "Bağlantıda bir sorun oluştu, lütfen resepsiyonu arayınız.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Şu anda asistan hizmetine ulaşılamıyor. Lütfen resepsiyonu arayınız.";
  }
};
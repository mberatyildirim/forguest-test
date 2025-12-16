import React from 'react';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  type: 'food' | 'market'; // New field for separation
  image: string;
  popular?: boolean;
}

export interface ServiceItem {
  id: string;
  nameKey: string; // Changed to key for translation
  icon: React.ReactNode;
  category: 'housekeeping' | 'front-desk' | 'transport' | 'tech';
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export type ViewState = 'home' | 'dining' | 'amenities' | 'chat' | 'cart' | 'info';

export type Language = 'tr' | 'en' | 'ar';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
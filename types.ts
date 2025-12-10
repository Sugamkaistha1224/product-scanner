export enum SafetyLevel {
  SAFE = 'SAFE',
  MODERATE = 'MODERATE',
  UNSAFE = 'UNSAFE',
  UNKNOWN = 'UNKNOWN'
}

export enum Category {
  FOOD = 'Food',
  COSMETIC = 'Cosmetic',
  MEDICINE = 'Medicine',
  ELECTRONIC = 'Electronics',
  OTHER = 'Other'
}

export interface IngredientAnalysis {
  name: string;
  safety: string; // "Safe", "Harmful", "Beneficial"
  description: string;
}

export interface AlternativeProduct {
  name: string;
  brand: string;
  reason: string; // Why is it better?
}

export interface ProductAnalysis {
  id: string; // Unique ID for storage
  timestamp: number; // Scan time
  productName: string;
  brandName: string;
  category: string;
  manufacturingDate?: string;
  expiryDate?: string;
  ingredients: IngredientAnalysis[];
  safetyLevel: SafetyLevel;
  safetyReason: string;
  isAuthentic: boolean;
  isUseful: boolean;
  fssai?: string;
  alternatives: AlternativeProduct[];
}

export interface ScanHistoryItem {
  id: string;
  timestamp: number;
  data: ProductAnalysis;
}

export type ScanMode = 'CAMERA' | 'UPLOAD' | 'BARCODE' | 'FSSAI' | 'LINK';

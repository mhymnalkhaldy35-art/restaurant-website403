/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MenuItem {
  id: number | string;
  name: string;
  category: string;
  price: number;
  img: string;
  description: string;
  rating: number;
  duration: string; // e.g. "١٥-٢٠ دقيقة"
  tags: string[];
  ingredients: string[];
}

export interface ExtraOption {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  id: string; // unique cart line item id (item.id + serialised customizations)
  item: MenuItem;
  quantity: number;
  spicyLevel: 'بارد' | 'متوسط' | 'حار جداً';
  selectedExtras: ExtraOption[];
  notes?: string;
  finalPricePerUnit: number;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  avatar?: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldAlert, Sparkles, Check, Clock, Flame, Star, Heart } from 'lucide-react';
import { MenuItem, ExtraOption, CartItem } from '../types';
import { EXTRA_OPTIONS } from '../data';

interface FoodDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

export default function FoodDetailModal({ item, onClose, onAddToCart }: FoodDetailModalProps) {
  if (!item) return null;

  const [quantity, setQuantity] = useState(1);
  const [spicyLevel, setSpicyLevel] = useState<CartItem['spicyLevel']>('متوسط');
  const [selectedExtras, setSelectedExtras] = useState<ExtraOption[]>([]);
  const [notes, setNotes] = useState('');
  const [isLoved, setIsLoved] = useState(false);

  const toggleExtra = (extra: ExtraOption) => {
    if (selectedExtras.some(e => e.id === extra.id)) {
      setSelectedExtras(selectedExtras.filter(e => e.id !== extra.id));
    } else {
      setSelectedExtras([...selectedExtras, extra]);
    }
  };

  const basePrice = item.price;
  const extrasTotal = selectedExtras.reduce((sum, e) => sum + e.price, 0);
  const finalPricePerUnit = basePrice + extrasTotal;
  const totalPrice = finalPricePerUnit * quantity;

  const handleAdd = () => {
    // Generate an ID based on item and selected options to bundle same items in cart
    const extrasIds = selectedExtras.map(e => e.id).sort().join('-');
    const cartItemId = `${item.id}-${spicyLevel}-${extrasIds}-${notes.trim()}`;

    onAddToCart({
      id: cartItemId,
      item,
      quantity,
      spicyLevel,
      selectedExtras,
      notes: notes.trim() || undefined,
      finalPricePerUnit
    });
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="relative w-full max-w-2xl overflow-hidden bg-zinc-950 text-white border border-zinc-800 rounded-3xl shadow-2xl flex flex-col max-h-[90vh] z-10"
        >
          {/* Top Hero Image */}
          <div className="relative h-64 sm:h-72 w-full overflow-hidden shrink-0">
            <img
              src={item.img}
              alt={item.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
            
            {/* Close Button */}
            <button
              onClick={onClose}
              id="close-detail-modal"
              className="absolute top-4 right-4 bg-black/60 hover:bg-brand-red text-white p-2.5 rounded-full backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Favorite Button */}
            <button
              onClick={() => setIsLoved(!isLoved)}
              className="absolute top-4 left-4 bg-black/60 hover:bg-zinc-900 text-white p-2.5 rounded-full backdrop-blur-sm transition-all duration-300 hover:scale-110 active:scale-95"
            >
              <Heart className={`w-5 h-5 transition-colors ${isLoved ? "fill-brand-red text-brand-red" : "text-white"}`} />
            </button>

            {/* Title overlay */}
            <div className="absolute bottom-4 right-6 left-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="flex gap-2 mb-2">
                  {item.tags.map(tag => (
                    <span key={tag} className="bg-brand-red/90 text-white text-xs px-2.5 py-1 rounded-full font-bold flex items-center gap-1 shadow-sm">
                      <Sparkles className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-gold tracking-tight">{item.name}</h2>
              </div>
              <div className="bg-zinc-900/90 backdrop-blur-md border border-zinc-800 px-4 py-2 rounded-2xl flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-brand-gold text-brand-gold" />
                  <span className="font-bold text-sm text-zinc-100">{item.rating}</span>
                </div>
                <div className="w-[1px] h-4 bg-zinc-800" />
                <div className="flex items-center gap-1 text-zinc-300 text-sm">
                  <Clock className="w-4 h-4 text-brand-gold" />
                  <span>{item.duration}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Content - Scrollable */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
            {/* Description */}
            <div>
              <p className="text-zinc-300 leading-relaxed text-sm sm:text-base">
                {item.description}
              </p>
            </div>

            {/* Ingredients */}
            <div className="bg-zinc-900/40 border border-zinc-900 p-4 rounded-2xl">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">المكونات الأساسية</h3>
              <div className="flex flex-wrap gap-2">
                {item.ingredients.map(ing => (
                  <span key={ing} className="bg-zinc-900 text-zinc-300 text-xs px-3 py-1.5 rounded-lg border border-zinc-800 font-medium">
                    {ing}
                  </span>
                ))}
              </div>
            </div>

            {/* Spicy Level Selector */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-brand-gold flex items-center gap-2">
                <Flame className="w-4 h-4 text-brand-red" />
                درجة الحرارة
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {(['بارد', 'متوسط', 'حار جداً'] as const).map(level => {
                  const isActive = spicyLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSpicyLevel(level)}
                      className={`py-3 px-4 rounded-2xl font-bold border transition-all text-sm flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        isActive
                          ? 'bg-brand-red/10 border-brand-red text-brand-red shadow-lg shadow-brand-red/5 scale-[1.02]'
                          : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      <span>{level}</span>
                      {level === 'حار جداً' && <span className="text-[10px] text-brand-red font-normal">سبايسي نار</span>}
                      {level === 'بارد' && <span className="text-[10px] text-zinc-500 font-normal">خالي من الفلفل</span>}
                      {level === 'متوسط' && <span className="text-[10px] text-zinc-500 font-normal">لسعة خفيفة</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Extra Options Selector */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-brand-gold">إضافات وتعديلات</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {EXTRA_OPTIONS.map(extra => {
                  const isSelected = selectedExtras.some(e => e.id === extra.id);
                  return (
                    <button
                      key={extra.id}
                      type="button"
                      onClick={() => toggleExtra(extra)}
                      className={`p-3.5 rounded-2xl border transition-all text-right flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-brand-gold/5 border-brand-gold text-brand-gold shadow-md'
                          : 'bg-zinc-900/40 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                          isSelected ? 'bg-brand-gold border-brand-gold text-black' : 'border-zinc-700'
                        }`}>
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <span className="text-sm font-semibold">{extra.name}</span>
                      </div>
                      <span className="text-xs font-bold text-brand-red bg-zinc-900/80 px-2 py-1 rounded-lg border border-zinc-800">
                        +{extra.price.toLocaleString()} د.ع
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes / Special Instructions */}
            <div className="space-y-2">
              <label htmlFor="modal-notes" className="text-sm font-bold text-brand-gold block">ملاحظات خاصة</label>
              <textarea
                id="modal-notes"
                rows={2}
                placeholder="مثال: بدون طماطم، زيادة ثومية، حمّص الخبز جيداً..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-xl p-3 text-sm text-zinc-100 outline-none resize-none transition-all placeholder-zinc-600"
              />
            </div>
          </div>

          {/* Footer controls - Static */}
          <div className="p-6 border-t border-zinc-900 bg-zinc-950 flex flex-col sm:flex-row items-center gap-4 shrink-0">
            {/* Quantity Controller */}
            <div className="flex items-center gap-3 bg-zinc-900 border border-zinc-800 p-1.5 rounded-2xl w-full sm:w-auto justify-between sm:justify-start">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-brand-red hover:text-brand-red flex items-center justify-center font-black transition-all cursor-pointer select-none text-lg active:scale-90"
              >
                -
              </button>
              <span className="w-12 text-center text-lg font-black font-sans">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-brand-gold hover:text-brand-gold flex items-center justify-center font-black transition-all cursor-pointer select-none text-lg active:scale-90"
              >
                +
              </button>
            </div>

            {/* Add Button & Price */}
            <button
              onClick={handleAdd}
              className="flex-1 w-full bg-brand-red hover:bg-brand-gold hover:text-black text-white py-4 px-6 rounded-2xl font-bold flex items-center justify-between shadow-xl shadow-brand-red/10 transition-all duration-300 hover:scale-[1.02] active:scale-95 cursor-pointer group"
            >
              <span className="flex items-center gap-2">
                أضف للسلة
                <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                <span className="text-xs group-hover:text-black/80 text-white/80 font-normal">
                  {quantity} {quantity === 1 ? 'وجبة' : 'وجبات'}
                </span>
              </span>
              <span className="text-lg font-black tracking-tight">{totalPrice.toLocaleString()} د.ع</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trash2, ShoppingBag, Plus, Minus, Send, ArrowRight, MapPin, User, Phone, ClipboardList, Truck, Check } from 'lucide-react';
import { CartItem } from '../types';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export default function CartSidebar({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart
}: CartSidebarProps) {
  const [step, setStep] = useState<1 | 2>(1); // 1 = cart items, 2 = checkout details
  
  // Checkout form fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [street, setStreet] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [error, setError] = useState('');

  // Delivery details state
  const [deliveryArea, setDeliveryArea] = useState<string>('');
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [showDeliveryModal, setShowDeliveryModal] = useState<boolean>(false);

  const cartTotal = cart.reduce((sum, item) => sum + (item.finalPricePerUnit * item.quantity), 0);

  const handleSelectArea = (areaName: string, fee: number) => {
    setDeliveryArea(areaName);
    setDeliveryFee(fee);
    setDistrict(areaName); // Pre-fill district with chosen area
    setShowDeliveryModal(false);
    setStep(2); // Automatically advance to step 2
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('يرجى كتابة الاسم الكريم لتسجيل الطلب');
      return;
    }
    if (!phone.trim()) {
      setError('يرجى إدخال رقم الجوال للتواصل');
      return;
    }
    if (!deliveryArea) {
      setError('يرجى اختيار منطقة التوصيل لحساب الرسوم');
      setShowDeliveryModal(true);
      return;
    }
    if (!district.trim() || !street.trim()) {
      setError('يرجى إدخال العنوان التفصيلي للتوصيل');
      return;
    }

    // Build WhatsApp message format beautifully
    let msg = `*طلب جديد من مأكولات علي ناصر* 🍔🍕🔥\n\n`;
    msg += `👤 *العميل:* ${name.trim()}\n`;
    msg += `📞 *الجوال:* ${phone.trim()}\n`;
    msg += `📍 *العنوان:* ${district.trim()} - الشارع: ${street.trim()}\n`;
    msg += `🚚 *منطقة التوصيل:* ${deliveryArea} (${deliveryFee === 0 ? 'توصيل مجاني' : `رسوم التوصيل: ${deliveryFee.toLocaleString()} د.ع`})\n`;
    if (deliveryNotes.trim()) {
      msg += `📝 *ملاحظات التوصيل:* ${deliveryNotes.trim()}\n`;
    }
    msg += `\n───────────────\n`;
    msg += `🛒 *الطلبات:* \n\n`;

    cart.forEach((item, index) => {
      msg += `*${index + 1}. ${item.item.name}* (عدد: ${item.quantity})\n`;
      msg += `   - الحرارة: ${item.spicyLevel}\n`;
      if (item.selectedExtras.length > 0) {
        msg += `   - الإضافات: ${item.selectedExtras.map(e => `${e.name} (+${e.price.toLocaleString()} د.ع)`).join(', ')}\n`;
      }
      if (item.notes) {
        msg += `   - ملاحظة: "${item.notes}"\n`;
      }
      msg += `   - السعر: ${(item.finalPricePerUnit * item.quantity).toLocaleString()} د.ع\n\n`;
    });

    msg += `───────────────\n`;
    msg += `💵 *قيمة الوجبات:* ${cartTotal.toLocaleString()} د.ع\n`;
    msg += `🚚 *رسوم التوصيل:* ${deliveryFee === 0 ? 'مجاني' : `${deliveryFee.toLocaleString()} د.ع`}\n`;
    msg += `💰 *المجموع الكلي النهائي: ${(cartTotal + deliveryFee).toLocaleString()} دينار عراقي*\n\n`;
    msg += `*شكراً لاختياركم مأكولات علي ناصر!* ❤️`;

    const encodedMsg = encodeURIComponent(msg);
    const whatsappUrl = `https://wa.me/9647867064066?text=${encodedMsg}`;
    
    // Open in a new window/tab
    window.open(whatsappUrl, '_blank');
    
    // Clear and close
    onClearCart();
    setStep(1);
    setDeliveryArea('');
    setDeliveryFee(0);
    onClose();
  };

  return (
    <>
      <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" dir="rtl">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Sidebar Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-md bg-zinc-950 border-r border-zinc-900 text-white h-full flex flex-col shadow-2xl z-10"
          >
            {/* Header */}
            <div className="p-6 border-b border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-brand-red/10 border border-brand-red/20 rounded-xl">
                  <ShoppingBag className="w-5 h-5 text-brand-red" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-brand-gold">سلة المشتريات</h2>
                  <p className="text-xs text-zinc-500">لديك {cart.length} {cart.length === 1 ? 'وجبة' : 'وجبات'} في السلة</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 bg-zinc-900 hover:bg-zinc-800 rounded-xl border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Steps Navigation Content */}
            {step === 1 ? (
              /* Step 1: Cart Items List */
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20">
                      <div className="w-20 h-20 bg-zinc-900/60 rounded-full flex items-center justify-center border border-zinc-800">
                        <ShoppingBag className="w-10 h-10 text-zinc-600" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-zinc-300">السلة فارغة حالياً</h3>
                        <p className="text-xs text-zinc-500 mt-1 max-w-xs mx-auto">تصفح قائمة الطعام الرائعة وأضف بعض الوجبات اللذيذة لتستمتع بالمذاق الفريد!</p>
                      </div>
                      <button
                        onClick={onClose}
                        className="bg-zinc-900 hover:bg-brand-red border border-zinc-800 text-zinc-300 hover:text-white py-2.5 px-6 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                      >
                        العودة للمنيو
                      </button>
                    </div>
                  ) : (
                    cart.map((cartItem) => (
                      <div
                        key={cartItem.id}
                        className="p-4 bg-zinc-900/40 border border-zinc-900 rounded-2xl flex gap-4 hover:border-zinc-800 transition-all group"
                      >
                        <img
                          src={cartItem.item.img}
                          alt={cartItem.item.name}
                          className="w-16 h-16 rounded-xl object-cover border border-zinc-800"
                        />
                        <div className="flex-1 space-y-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-extrabold text-sm text-zinc-100 truncate">{cartItem.item.name}</h4>
                            <button
                              onClick={() => onRemoveItem(cartItem.id)}
                              className="text-zinc-600 hover:text-brand-red p-1 rounded-lg hover:bg-brand-red/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          
                          {/* Customize Tags */}
                          <div className="flex flex-wrap gap-1.5 pt-0.5 pb-1">
                            <span className="text-[10px] bg-brand-red/10 text-brand-red font-semibold px-2 py-0.5 rounded-full border border-brand-red/10">
                              {cartItem.spicyLevel}
                            </span>
                            {cartItem.selectedExtras.map(extra => (
                              <span key={extra.id} className="text-[10px] bg-brand-gold/10 text-brand-gold font-semibold px-2 py-0.5 rounded-full border border-brand-gold/10">
                                + {extra.name}
                              </span>
                            ))}
                          </div>

                          {cartItem.notes && (
                            <p className="text-[10px] text-zinc-500 italic truncate mb-1">
                              "{cartItem.notes}"
                            </p>
                          )}

                          <div className="flex items-center justify-between pt-1.5">
                            {/* Quantity buttons */}
                            <div className="flex items-center gap-2 bg-zinc-900/80 p-1 border border-zinc-800/80 rounded-xl">
                              <button
                                onClick={() => onUpdateQuantity(cartItem.id, -1)}
                                className="p-1 bg-zinc-950 text-zinc-400 hover:text-white rounded-md border border-zinc-800/60 transition-all cursor-pointer active:scale-90"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold w-6 text-center font-sans">{cartItem.quantity}</span>
                              <button
                                onClick={() => onUpdateQuantity(cartItem.id, 1)}
                                className="p-1 bg-zinc-950 text-zinc-400 hover:text-white rounded-md border border-zinc-800/60 transition-all cursor-pointer active:scale-90"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            {/* Subtotal price */}
                            <span className="font-extrabold text-sm text-brand-gold">
                              {(cartItem.finalPricePerUnit * cartItem.quantity).toLocaleString()} د.ع
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="p-6 border-t border-zinc-900 bg-zinc-950 shrink-0 space-y-4">
                    {/* Bill breakdown */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-zinc-500">
                        <span>قيمة الوجبات</span>
                        <span>{cartTotal.toLocaleString()} د.ع</span>
                      </div>
                      
                      {deliveryArea ? (
                        <div className="flex justify-between text-xs text-zinc-500 items-center">
                          <div className="flex items-center gap-1">
                            <span>رسوم التوصيل</span>
                            <span className="text-[10px] text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded border border-brand-gold/20 font-bold max-w-[120px] truncate">
                              {deliveryArea}
                            </span>
                          </div>
                          <span className={deliveryFee === 0 ? "text-emerald-400 font-bold" : "text-brand-gold font-bold"}>
                            {deliveryFee === 0 ? 'مجاني' : `${deliveryFee.toLocaleString()} د.ع`}
                          </span>
                        </div>
                      ) : (
                        <div className="flex justify-between text-xs text-zinc-500">
                          <span>رسوم التوصيل</span>
                          <span className="text-brand-gold font-bold animate-pulse">يرجى تحديد المنطقة</span>
                        </div>
                      )}

                      <div className="w-full h-[1px] bg-zinc-900 my-1" />
                      <div className="flex justify-between text-base font-black">
                        <span className="text-brand-gold">المجموع الإجمالي</span>
                        <span className="text-xl text-brand-red font-sans">
                          {(cartTotal + deliveryFee).toLocaleString()} د.ع
                        </span>
                      </div>
                    </div>

                    {/* Next step button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!deliveryArea) {
                          setShowDeliveryModal(true);
                        } else {
                          setStep(2);
                        }
                      }}
                      className="w-full bg-brand-red hover:bg-brand-gold hover:text-black text-white py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-brand-red/15 transition-all duration-300 hover:scale-[1.01] cursor-pointer"
                    >
                      <span>{deliveryArea ? 'إدخال بيانات التوصيل' : 'اختيار منطقة التوصيل'}</span>
                      <ArrowRight className="w-4 h-4 rotate-180" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* Step 2: Delivery Checkout Details Form */
              <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
                  {/* Back button */}
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-1.5 text-zinc-400 hover:text-brand-gold text-xs font-bold transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                    <span>العودة لتعديل السلة</span>
                  </button>

                  <div className="bg-zinc-900/30 border border-zinc-900 p-4 rounded-2xl space-y-2">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">ملخص الحساب والطلب</h3>
                    <div className="space-y-1.5 text-xs text-zinc-400">
                      <div className="flex justify-between">
                        <span>قيمة الوجبات:</span>
                        <strong className="text-zinc-200 font-sans">{cartTotal.toLocaleString()} د.ع</strong>
                      </div>
                      {deliveryArea && (
                        <div className="flex justify-between items-center">
                          <span className="flex items-center gap-1">
                            <span>رسوم التوصيل ({deliveryArea}):</span>
                            <button
                              type="button"
                              onClick={() => setShowDeliveryModal(true)}
                              className="text-brand-gold hover:text-brand-red font-black text-[10px] underline cursor-pointer"
                            >
                              تغيير المنطقة ⚙️
                            </button>
                          </span>
                          <strong className={deliveryFee === 0 ? "text-emerald-400 font-sans" : "text-brand-gold font-sans"}>
                            {deliveryFee === 0 ? 'مجاني' : `${deliveryFee.toLocaleString()} د.ع`}
                          </strong>
                        </div>
                      )}
                      <div className="w-full h-[1px] bg-zinc-800/60 my-1" />
                      <div className="flex justify-between text-sm">
                        <span className="font-bold text-brand-gold">الإجمالي النهائي:</span>
                        <strong className="text-brand-red text-sm font-sans">{(cartTotal + deliveryFee).toLocaleString()} د.ع</strong>
                      </div>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div className="space-y-4">
                    {/* Name input */}
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-name" className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-brand-gold" />
                        الاسم الكريم <span className="text-brand-red">*</span>
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        required
                        placeholder="الاسم الثلاثي، مثال: حيدر علي الجبوري"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-xl p-3 text-sm text-zinc-100 outline-none transition-all placeholder-zinc-700"
                      />
                    </div>

                    {/* Phone input */}
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-phone" className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-brand-gold" />
                        رقم الجوال <span className="text-brand-red">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        required
                        placeholder="مثال: 07867064066"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-xl p-3 text-sm text-zinc-100 outline-none transition-all placeholder-zinc-700 text-right"
                      />
                    </div>

                    {/* Address Block */}
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-district" className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand-gold" />
                        عنوان التوصيل <span className="text-brand-red">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          id="checkout-district"
                          type="text"
                          required
                          placeholder="الحي / المنطقة"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="bg-zinc-900 border border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-xl p-3 text-sm text-zinc-100 outline-none transition-all placeholder-zinc-700"
                        />
                        <input
                          id="checkout-street"
                          type="text"
                          required
                          placeholder="الشارع / رقم المنزل"
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          className="bg-zinc-900 border border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-xl p-3 text-sm text-zinc-100 outline-none transition-all placeholder-zinc-700"
                        />
                      </div>
                    </div>

                    {/* Notes text-area */}
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-delivery-notes" className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                        <ClipboardList className="w-3.5 h-3.5 text-brand-gold" />
                        ملاحظات السائق (اختياري)
                      </label>
                      <textarea
                        id="checkout-delivery-notes"
                        rows={2}
                        placeholder="مثال: بجانب المسجد الكبير، جرس الباب لا يعمل يرجى الاتصال..."
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-xl p-3 text-sm text-zinc-100 outline-none resize-none transition-all placeholder-zinc-700"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-xs text-brand-red bg-brand-red/10 p-3 rounded-xl border border-brand-red/25 font-semibold text-center">
                      {error}
                    </p>
                  )}
                </div>

                <div className="p-6 border-t border-zinc-900 bg-zinc-950 shrink-0">
                  <button
                    type="submit"
                    className="w-full bg-[#25D366] hover:bg-[#20ba56] text-white py-4 px-6 rounded-2xl font-bold flex items-center justify-center gap-2.5 shadow-xl shadow-emerald-950/20 transition-all duration-300 hover:scale-[1.01] active:scale-95 cursor-pointer"
                  >
                    <Send className="w-5 h-5 fill-current" />
                    <span>إرسال الطلب عبر واتساب</span>
                  </button>
                  <p className="text-[10px] text-zinc-500 text-center mt-3">
                    بالنقر أعلاه، سيتم فتح محادثة مباشرة مع فرع التوصيل وتأكيد طلبك فوراً.
                  </p>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>

    {/* Delivery Area Selection Modal */}
    <AnimatePresence>
      {showDeliveryModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Modal Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.75 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowDeliveryModal(false)}
            className="absolute inset-0 bg-black/90 backdrop-blur-md"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="relative w-full max-w-md bg-zinc-950 border border-brand-gold/30 rounded-3xl p-6 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.8)] text-white text-right overflow-hidden"
            dir="rtl"
          >
            {/* Decorative Golden Ambient Glow */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-brand-gold/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-brand-red/10 rounded-full blur-3xl pointer-events-none" />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowDeliveryModal(false)}
              className="absolute top-4 left-4 p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl border border-zinc-800 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Icon & Title */}
            <div className="flex flex-col items-center text-center space-y-3 mb-6 relative z-10">
              <div className="w-14 h-14 bg-gradient-to-tr from-brand-gold/20 to-brand-gold/5 border border-brand-gold/30 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-gold/5">
                <Truck className="w-7 h-7 text-brand-gold animate-bounce" />
              </div>
              <h3 className="text-xl font-black text-brand-gold">منطقة التوصيل والرسوم</h3>
              <p className="text-xs sm:text-sm text-zinc-300 font-medium">
                يرجى اختيار منطقة التوصيل لحساب رسوم التوصيل.
              </p>
            </div>

            {/* Options List */}
            <div className="space-y-3 relative z-10">
              {[
                { id: 'hira-center', name: 'داخل مركز مدينة الحيرة', fee: 0, label: 'مجاني' },
                { id: 'hira-outer', name: 'خارج مركز مدينة الحيرة', fee: 2000, label: '2,000 د.ع' },
                { id: 'sakhir-center', name: 'داخل مركز مدينة أبو صخير', fee: 1000, label: '1,000 د.ع' },
                { id: 'sakhir-outer', name: 'خارج مركز مدينة أبو صخير', fee: 2000, label: '2,000 د.ع' },
              ].map((option) => {
                const isSelected = deliveryArea === option.name;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelectArea(option.name, option.fee)}
                    className={`w-full text-right p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between group cursor-pointer ${
                      isSelected
                        ? 'bg-brand-gold/10 border-brand-gold shadow-[0_4px_20px_rgba(212,175,55,0.15)]'
                        : 'bg-zinc-900/60 border-zinc-800/80 hover:border-brand-gold/40 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                        isSelected ? 'border-brand-gold bg-brand-gold text-zinc-950' : 'border-zinc-700 group-hover:border-brand-gold/60'
                      }`}>
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3.5]" />}
                      </div>
                      <span className={`text-sm font-bold transition-colors ${
                        isSelected ? 'text-brand-gold' : 'text-zinc-200 group-hover:text-white'
                      }`}>
                        {option.name}
                      </span>
                    </div>
                    
                    <span className={`text-xs sm:text-sm font-black px-3 py-1 rounded-xl border transition-all ${
                      isSelected
                        ? option.fee === 0 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-brand-gold/10 border-brand-gold/20 text-brand-gold'
                        : option.fee === 0 ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-500/85' : 'bg-zinc-800 border-zinc-700/60 text-zinc-400 group-hover:text-zinc-200'
                    }`}>
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Tip / Footer */}
            <div className="mt-6 p-3 bg-zinc-900/40 border border-zinc-900 rounded-xl flex items-start gap-2.5 relative z-10">
              <MapPin className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
              <p className="text-[11px] text-zinc-400 leading-normal">
                يتم تحضير كافة الوجبات طازجة وتوصيلها بحقائب حرارية خاصة لضمان وصولها ساخنة ومقرمشة.
              </p>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  </>
);
}

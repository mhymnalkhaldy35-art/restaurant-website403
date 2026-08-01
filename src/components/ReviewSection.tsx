/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, MessageSquare, Send, Quote, Sparkles, AlertCircle } from 'lucide-react';
import { Review } from '../types';
import { INITIAL_REVIEWS } from '../data';

export default function ReviewSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('alinasser_reviews');
    if (saved) {
      try {
        setReviews(JSON.parse(saved));
      } catch (e) {
        setReviews(INITIAL_REVIEWS);
      }
    } else {
      setReviews(INITIAL_REVIEWS);
      localStorage.setItem('alinasser_reviews', JSON.stringify(INITIAL_REVIEWS));
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('يرجى كتابة اسمك');
      return;
    }
    if (!comment.trim()) {
      setError('يرجى كتابة تعليقك');
      return;
    }

    const newReview: Review = {
      id: `rev_${Date.now()}`,
      name: name.trim(),
      rating,
      comment: comment.trim(),
      date: new Date().toLocaleDateString('ar-SA', { year: 'numeric', month: '2-digit', day: '2-digit' }),
      avatar: `https://images.unsplash.com/photo-${[
        '1535713875002-d1d0cf377fde',
        '1494790108377-be9c29b29330',
        '1507003211169-0a1dd7228f2d',
        '1570295999919-56ceb5ecca61',
        '1438761681033-6461ffad8d80',
        '1628157582853-a796fa650a6a'
      ][Math.floor(Math.random() * 6)]}?q=80&w=100`
    };

    const updated = [newReview, ...reviews];
    setReviews(updated);
    localStorage.setItem('alinasser_reviews', JSON.stringify(updated));

    setName('');
    setComment('');
    setRating(5);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 4000);
  };

  const avgRating = reviews.length
    ? parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
    : 0;

  const countByRating = (r: number) => reviews.filter(rev => rev.rating === r).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Summary column */}
      <div className="lg:col-span-4 bg-zinc-950 border border-zinc-900 rounded-3xl p-6 sm:p-8 space-y-6">
        <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
          <Star className="w-5 h-5 fill-brand-gold text-brand-gold" />
          تقييمات عملائنا
        </h3>

        <div className="flex items-center gap-4">
          <div className="text-5xl font-black text-brand-gold font-sans">{avgRating}</div>
          <div>
            <div className="flex text-brand-gold">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-5 h-5 ${s <= Math.round(avgRating) ? 'fill-current' : 'text-zinc-800'}`}
                />
              ))}
            </div>
            <p className="text-xs text-zinc-500 mt-1">بناءً على {reviews.length} تقييم حقيقي</p>
          </div>
        </div>

        {/* Breakdown bar chart */}
        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = countByRating(stars);
            const pct = reviews.length ? (count / reviews.length) * 100 : 0;
            return (
              <div key={stars} className="flex items-center gap-3 text-xs">
                <span className="w-10 text-zinc-400 font-bold flex items-center gap-1">
                  {stars}
                  <Star className="w-3.5 h-3.5 text-brand-gold fill-brand-gold" />
                </span>
                <div className="flex-1 h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-gold rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-zinc-500 text-left">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review list column */}
      <div className="lg:col-span-4 space-y-4">
        <h4 className="text-sm font-bold text-zinc-500 tracking-wider uppercase mb-2">أحدث المراجعات</h4>
        <div className="max-h-[500px] overflow-y-auto pr-2 space-y-4 custom-scrollbar">
          <AnimatePresence initial={false}>
            {reviews.map((rev) => (
              <motion.div
                key={rev.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-zinc-900/40 border border-zinc-900 rounded-2xl p-5 relative"
              >
                <Quote className="absolute top-4 left-4 w-10 h-10 text-zinc-800/40 pointer-events-none" />
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={rev.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100'}
                    alt={rev.name}
                    className="w-10 h-10 rounded-full object-cover border border-zinc-800"
                  />
                  <div>
                    <h5 className="font-bold text-sm text-zinc-100">{rev.name}</h5>
                    <span className="text-[10px] text-zinc-500">{rev.date}</span>
                  </div>
                </div>
                <div className="flex text-brand-gold gap-0.5 mb-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-current' : 'text-zinc-800'}`}
                    />
                  ))}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">{rev.comment}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Review submission form */}
      <div className="lg:col-span-4 bg-zinc-950 border border-zinc-900 rounded-3xl p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-brand-red" />
          شاركنا رأيك وتجربتك
        </h3>
        <p className="text-xs text-zinc-500 leading-relaxed">
          ملاحظاتكم هي سر تميزنا وتطورنا الدائم. أخبرنا عن جودة طعامنا والخدمة!
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Stars Selection */}
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-zinc-400 block">تقييمك بالنجوم</span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => {
                const filled = hoverRating ? s <= hoverRating : s <= rating;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 hover:scale-125 transition-transform duration-200 cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        filled ? 'text-brand-gold fill-brand-gold' : 'text-zinc-800'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name Field */}
          <div className="space-y-1.5">
            <label htmlFor="review-name" className="text-xs font-bold text-zinc-400 block">الاسم الكريم</label>
            <input
              id="review-name"
              type="text"
              placeholder="مثال: صالح العلي"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-xl p-3 text-sm text-zinc-100 outline-none transition-all placeholder-zinc-700"
            />
          </div>

          {/* Comment Field */}
          <div className="space-y-1.5">
            <label htmlFor="review-comment" className="text-xs font-bold text-zinc-400 block">تعليقك وتقييمك</label>
            <textarea
              id="review-comment"
              rows={3}
              placeholder="اكتب هنا تجربتك مع الطعام، التوصيل، المعاملة..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-xl p-3 text-sm text-zinc-100 outline-none resize-none transition-all placeholder-zinc-700"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-brand-red bg-brand-red/10 p-2.5 rounded-lg border border-brand-red/20">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>شكرًا لك! تم نشر تقييمك بنجاح.</span>
            </motion.div>
          )}

          <button
            type="submit"
            className="w-full bg-zinc-900 hover:bg-brand-red border border-zinc-800 hover:border-brand-red text-zinc-300 hover:text-white py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
          >
            <Send className="w-4 h-4" />
            إرسال تقييمك
          </button>
        </form>
      </div>
    </div>
  );
}

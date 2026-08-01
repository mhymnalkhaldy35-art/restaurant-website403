/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  X,
  Search,
  Moon,
  Sun,
  ShoppingCart,
  Truck,
  Utensils,
  Award,
  Star,
  Clock,
  ChevronDown,
  Phone,
  MapPin,
  Instagram,
  Twitter,
  Facebook,
  Heart,
  Sparkles,
  PhoneCall,
  Check,
  ChefHat
} from 'lucide-react';

import { MenuItem, CartItem } from './types';
import { MENU_ITEMS, FAQ_ITEMS } from './data';
import FoodDetailModal from './components/FoodDetailModal';
import CartSidebar from './components/CartSidebar';
import ReviewSection from './components/ReviewSection';
import AdminDashboard from './components/AdminDashboard';
import { getMeals, seedMeals } from './firebase';

const settings = {
  chefImageUrl: '',
  chefName: 'علي ناصر',
  chefTitle: 'الشيف التنفيذي والمؤسس'
};

export default function App() {
  // Navigation & Theme
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal & Cart
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [badgeTrigger, setBadgeTrigger] = useState(false);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Menu items dynamic state from Firestore
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [isAdminView, setIsAdminView] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Load menu items from Firestore
  const loadLiveMenu = async () => {
    try {
      const dbMeals = await getMeals();
      if (dbMeals && dbMeals.length > 0) {
        // Validate if live menu is outdated (e.g. contains 'pizza' or count mismatch)
        const hasPizza = dbMeals.some(m => m.category === 'pizza' || m.name.includes('بيتزا'));
        const isOutdatedCount = dbMeals.length !== MENU_ITEMS.length;
        if (hasPizza || isOutdatedCount) {
          console.log("Live menu from Firestore is outdated. Falling back to the new local menu.");
          setMenuItems(MENU_ITEMS);
        } else {
          setMenuItems(dbMeals);
        }
      } else {
        // Fall back to offline defaults if empty
        setMenuItems(MENU_ITEMS);
      }
    } catch (e) {
      console.error("Failed to load live menu from Firebase, using offline default:", e);
      setMenuItems(MENU_ITEMS);
    }
  };

  useEffect(() => {
    loadLiveMenu();
  }, []);

  // Load cart and theme from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('alinasser_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        setCart([]);
      }
    }

    const savedTheme = localStorage.getItem('alinasser_theme');
    if (savedTheme === 'light') {
      setTheme('light');
      document.documentElement.classList.add('light-theme');
    } else {
      setTheme('dark');
      document.documentElement.classList.remove('light-theme');
    }
  }, []);

  // Sync scroll for sticky header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync theme changes
  const toggleTheme = () => {
    if (theme === 'dark') {
      setTheme('light');
      localStorage.setItem('alinasser_theme', 'light');
      document.documentElement.classList.add('light-theme');
    } else {
      setTheme('dark');
      localStorage.setItem('alinasser_theme', 'dark');
      document.documentElement.classList.remove('light-theme');
    }
  };

  // Cart operations
  const handleAddToCart = (newItem: CartItem) => {
    const updatedCart = [...cart];
    const existingIndex = updatedCart.findIndex(i => i.id === newItem.id);

    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += newItem.quantity;
    } else {
      updatedCart.push(newItem);
    }

    setCart(updatedCart);
    localStorage.setItem('alinasser_cart', JSON.stringify(updatedCart));
    
    // Trigger cart badge animation
    setBadgeTrigger(true);
    setTimeout(() => setBadgeTrigger(false), 500);

    // Open Cart sidebar automatically to show item added
    setIsCartOpen(true);
  };

  const handleAddDirectlyToCart = (item: MenuItem) => {
    const directCartItem: CartItem = {
      id: `${item.id}-default`,
      item,
      quantity: 1,
      spicyLevel: 'بارد',
      selectedExtras: [],
      finalPricePerUnit: item.price
    };
    handleAddToCart(directCartItem);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    let updatedCart = cart.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    });

    setCart(updatedCart);
    localStorage.setItem('alinasser_cart', JSON.stringify(updatedCart));
  };

  const handleRemoveItem = (id: string) => {
    const updatedCart = cart.filter(item => item.id !== id);
    setCart(updatedCart);
    localStorage.setItem('alinasser_cart', JSON.stringify(updatedCart));
  };

  const handleClearCart = () => {
    setCart([]);
    localStorage.removeItem('alinasser_cart');
  };

  // Filter products based on search and tab category
  const filteredMenu = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.ingredients.some(ing => ing.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div
      className={`min-h-screen ${
        theme === 'dark' ? 'bg-[#0a0a0a] text-white' : 'bg-[#fcfbf9] text-zinc-900'
      } transition-colors duration-300 antialiased font-sans`}
      dir="rtl"
    >
      {/* HEADER SECTION */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? theme === 'dark'
              ? 'bg-[#0f0f0f]/95 backdrop-blur-md shadow-lg border-b border-zinc-900 py-3'
              : 'bg-white/95 backdrop-blur-md shadow-md border-b border-zinc-200 py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo */}
          <a href="#" className="flex items-center gap-2 text-xl sm:text-2xl font-black tracking-tight group">
            <span className="text-brand-gold transition-colors group-hover:text-brand-red">مأكولات</span>
            <span className="text-brand-red transition-colors group-hover:text-brand-gold">علي ناصر</span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {[
              { label: 'الرئيسية', href: '#home' },
              { label: 'المنيو', href: '#menu' },
              { label: 'التقييمات', href: '#reviews' },
              { label: 'الأسئلة الشائعة', href: '#faq' },
              { label: 'لماذا نحن؟', href: '#features' },
              { label: 'اتصل بنا', href: '#contact' }
            ].map(link => (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm font-bold transition-all hover:text-brand-gold relative after:content-[''] after:absolute after:bottom-[-4px] after:right-0 after:w-0 after:h-[2px] after:bg-brand-gold hover:after:w-full after:transition-all duration-300 ${
                  theme === 'dark' ? 'text-zinc-300' : 'text-zinc-600'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Nav Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Admin Dashboard button */}
            <button
              onClick={() => setIsAdminView(true)}
              className={`p-2.5 rounded-xl border transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1.5 ${
                theme === 'dark'
                  ? 'bg-zinc-900 border-zinc-800 text-brand-gold hover:bg-zinc-800'
                  : 'bg-zinc-100 border-zinc-200 text-brand-red hover:bg-zinc-200'
              }`}
              title="لوحة تحكم الإدارة"
            >
              <Sparkles className="w-4 h-4 text-brand-gold fill-brand-gold" />
              <span className="text-xs font-black">لوحة الإدارة</span>
            </button>

            {/* Dark/Light toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl border transition-all hover:scale-105 active:scale-95 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-zinc-900 border-zinc-800 text-brand-gold hover:bg-zinc-800'
                  : 'bg-zinc-100 border-zinc-200 text-brand-red hover:bg-zinc-200'
              }`}
              title="تغيير المظهر"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Shopping Cart button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className={`relative p-2.5 rounded-xl border transition-all hover:scale-105 active:scale-95 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-100 hover:bg-zinc-800'
                  : 'bg-zinc-100 border-zinc-200 text-zinc-800 hover:bg-zinc-200'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              <AnimatePresence>
                {cartTotalItems > 0 && (
                  <motion.span
                    key={cartTotalItems}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: badgeTrigger ? 1.4 : 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute -top-2 -left-2 bg-brand-red text-white text-[11px] font-black font-sans h-5 min-w-[20px] px-1.5 rounded-full flex items-center justify-center border-2 border-zinc-950 shadow-md"
                  >
                    {cartTotalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`md:hidden p-2.5 rounded-xl border transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-100'
                  : 'bg-zinc-100 border-zinc-200 text-zinc-800'
              }`}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-30 md:hidden" dir="rtl">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`absolute top-0 right-0 bottom-0 w-3/4 max-w-xs border-l p-6 flex flex-col justify-between ${
                theme === 'dark'
                  ? 'bg-[#0f0f0f] border-zinc-900 text-white'
                  : 'bg-white border-zinc-200 text-zinc-900'
              }`}
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b pb-4 border-zinc-800/20">
                  <span className="font-extrabold text-brand-gold text-lg">قائمة التصفح</span>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-1.5 text-zinc-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex flex-col gap-4">
                  {[
                    { label: 'الرئيسية', href: '#home' },
                    { label: 'المنيو', href: '#menu' },
                    { label: 'التقييمات', href: '#reviews' },
                    { label: 'الأسئلة الشائعة', href: '#faq' },
                    { label: 'لماذا نحن؟', href: '#features' },
                    { label: 'اتصل بنا', href: '#contact' }
                  ].map(link => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-base font-extrabold py-1.5 hover:text-brand-gold transition-colors"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              </div>

              {/* Drawer footer info */}
              <div className="border-t pt-4 border-zinc-800/20 space-y-2 text-xs text-zinc-500 leading-relaxed">
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand-gold" />
                  07867064066
                </p>
                <p>مأكولات علي ناصر - تجربة الفاست فود العالمية بلمسة عراقية</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* HERO SECTION */}
      <section
        id="home"
        className="relative min-h-[95vh] flex items-center justify-center overflow-hidden bg-cover bg-center pt-24"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, ${theme === 'dark' ? '0.78' : '0.65'}), rgba(0, 0, 0, ${theme === 'dark' ? '0.85' : '0.75'})), url('https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=1965&auto=format&fit=crop')`
        }}
      >
        {/* Soft elegant particle lights */}
        <div className="absolute inset-0 bg-radial-gradient from-brand-red/10 via-transparent to-transparent pointer-events-none opacity-60" />

        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 relative z-10 space-y-6 sm:space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col items-center space-y-4"
          >
            {/* Chef Official Circular Avatar */}
            <div className="relative inline-flex flex-col items-center mb-4">
              <div className="relative p-1 rounded-full bg-gradient-to-tr from-brand-gold/20 via-brand-gold to-brand-gold/20 shadow-[0_10px_35px_rgba(197,160,89,0.25)] hover:shadow-[0_15px_45px_rgba(197,160,89,0.4)] transition-all duration-500 hover:scale-[1.03]">
                <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full border-2 border-brand-gold/50 overflow-hidden bg-zinc-950 flex items-center justify-center">
                  {settings.chefImageUrl ? (
                    <img
                      src={settings.chefImageUrl}
                      alt={settings.chefName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : !imageError ? (
                    <img
                      src="/chef_ali_nasser.jpg"
                      alt={settings.chefName}
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-5 text-center space-y-1.5 text-brand-gold/95">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-brand-gold/80 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                      </svg>
                      <span className="text-[10px] sm:text-xs text-brand-gold/80 font-bold leading-normal font-sans">
                        تعذر تحميل الصورة
                      </span>
                      <p className="text-[8px] sm:text-[9px] text-zinc-400 leading-relaxed font-sans max-w-[130px]">
                        يتعذر على البيئة السحابية استخراج ملفات الوسائط من المحادثة وكتابتها برمجياً إلى القرص بسبب قيود الأمان للمنصة.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Professional Chef Label */}
              <div className="mt-4 text-center">
                <div className="inline-flex flex-col items-center px-6 py-2 rounded-2xl bg-zinc-900/80 backdrop-blur-md border border-brand-gold/20 shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
                  <span className="text-[10px] sm:text-xs uppercase tracking-[0.15em] text-brand-gold font-bold block mb-1">
                    {settings.chefTitle}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-gold animate-pulse" />
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-wide">
                      الشيف <span className="text-brand-gold">{settings.chefName}</span>
                    </h3>
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-gold animate-pulse" />
                  </div>
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 bg-brand-gold/10 border border-brand-gold/25 px-4 py-1.5 rounded-full text-brand-gold text-xs sm:text-sm font-extrabold tracking-wide mb-2 shadow-sm animate-pulse">
              <Sparkles className="w-4 h-4 text-brand-red" />
              تذوق المذاق الأصيل بجودة عالمية حائزة على شهادات
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black text-brand-gold tracking-tight leading-tight">
              مأكولات <span className="text-brand-red block sm:inline mt-2 sm:mt-0">علي ناصر</span>
            </h1>

            <p className="text-zinc-300 text-base sm:text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
              الطعم الذي يجمع بين الجودة والتحضير الطازج والنكهات العراقية الأصيلة. استمتع بأشهى البرغر، الشاورما، الساندويتشات، والدجاج المقرمش، المحضرة يوميًا بمكونات طازجة ومذاق لا يُنسى.
            </p>
          </motion.div>

          {/* Hero CTAs */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="#menu"
              className="w-full sm:w-auto bg-brand-red hover:bg-brand-gold hover:text-zinc-950 text-white font-black px-10 py-4 sm:py-5 rounded-full shadow-2xl shadow-brand-red/20 transition-all duration-300 hover:scale-105 active:scale-95 text-center text-sm sm:text-base cursor-pointer"
            >
              تصفح المنيو واطلب الآن 😋
            </a>
            <a
              href="#contact"
              className="w-full sm:w-auto bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold px-8 py-4 sm:py-5 rounded-full backdrop-blur-sm transition-all duration-300 text-center text-sm sm:text-base cursor-pointer hover:border-white/40"
            >
              موقعنا ومواعيد العمل
            </a>
          </motion.div>
        </div>

        {/* Decorative divider gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#0a0a0a] to-transparent pointer-events-none" />
      </section>

      {/* WHY CHOOSE US (FEATURES) SECTION */}
      <section
        id="features"
        className={`py-16 sm:py-24 ${
          theme === 'dark' ? 'bg-[#0e0e0e]' : 'bg-[#f4f2ee]'
        } transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black tracking-widest text-brand-red uppercase">خدماتنا المميزة</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-gold tracking-tight">لماذا تختار مأكولات علي ناصر؟</h2>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              نحن نهتم بأدق التفاصيل من اختيار المكونات والتحضير اليومي إلى التعبئة والتوصيل السريع لنقدم لكم أفضل تجربة طعام ممكنة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Truck className="w-10 h-10 text-brand-red" />,
                title: 'توصيل فائق السرعة',
                desc: 'لدينا طاقم توصيل مجهز بأحدث الحقائب الحرارية لضمان وصول وجبتك ساخنة، مقرمشة وطازجة بأسرع وقت ممكن.'
              },
              {
                icon: <Utensils className="w-10 h-10 text-brand-gold" />,
                title: 'جودة عالمية ومكونات طازجة',
                desc: 'نستخدم لحوماً ودواجن محلية طازجة 100% تُذبح يومياً، مع خضروات منتقاة بعناية لضمان الطعم المثالي والصحي.'
              },
              {
                icon: <Award className="w-10 h-10 text-brand-red" />,
                title: 'أفضل الأسعار المناسبة',
                desc: 'نقدم وجبات مشبعة ذات جودة فائقة وحشوات غنية بأسعار منافسة وعروض مميزة تناسب جميع الأفراد والعائلات.'
              }
            ].map((feat, idx) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-100px' }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
                className={`p-8 sm:p-10 rounded-3xl border transition-all duration-300 hover:shadow-xl hover:translate-y-[-5px] ${
                  theme === 'dark'
                    ? 'bg-zinc-950 border-zinc-900/60 hover:border-zinc-800'
                    : 'bg-white border-zinc-200/80 hover:border-zinc-300'
                }`}
              >
                <div className="p-3 bg-zinc-900/10 inline-flex rounded-2xl mb-6 border border-zinc-800/10">
                  {feat.icon}
                </div>
                <h3 className="text-xl font-bold text-brand-gold mb-3">{feat.title}</h3>
                <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE MENU SECTION */}
      <section id="menu" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          {/* Section title */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black tracking-widest text-brand-red uppercase">تصفح قائمتنا الغنية</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-gold tracking-tight">قائمة الطعام والمأكولات</h2>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              اختر وجبتك المفضلة من تشكيلتنا الواسعة والفريدة. يمكنك تخصيص المكونات والصلصات والإضافات لكل وجبة حسب رغبتك!
            </p>
          </div>

          {/* Search bar input container */}
          <div className="max-w-lg mx-auto relative group">
            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-zinc-500 group-focus-within:text-brand-gold transition-colors">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              id="menu-search"
              placeholder="ابحث عن وجبتك (لحم بعجين، كباب، كرسبي، إينو...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pr-12 pl-4 py-3.5 rounded-2xl text-sm border font-medium outline-none transition-all placeholder-zinc-500 ${
                theme === 'dark'
                  ? 'bg-zinc-950 border-zinc-800 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold text-zinc-100'
                  : 'bg-white border-zinc-200 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold text-zinc-900 shadow-sm'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 left-4 flex items-center text-zinc-500 hover:text-brand-red text-xs transition-colors cursor-pointer"
              >
                مسح البحث
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex justify-center gap-2 overflow-x-auto pb-3 pt-1 scroll-smooth snap-x snap-mandatory scrollbar-none">
            {[
              { id: 'all', label: 'الكل 🍽️' },
              { id: 'dough', label: 'لحم بعجين 🥙' },
              { id: 'snack', label: 'السناك 🌯' },
              { id: 'weight', label: 'الوزن 🍗' }
            ].map(cat => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`py-2.5 px-6 rounded-full text-xs sm:text-sm font-bold transition-all duration-300 shrink-0 snap-center cursor-pointer ${
                    isActive
                      ? 'bg-brand-gold text-zinc-950 font-black shadow-lg shadow-brand-gold/10'
                      : theme === 'dark'
                        ? 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                        : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 shadow-sm'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Menu Grid results */}
          {filteredMenu.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <p className="text-zinc-500 text-sm">عذراً! لم نجد أي وجبة تطابق كلمة البحث "{searchQuery}"</p>
              <button
                onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                className="text-brand-gold hover:text-brand-red text-xs font-black underline"
              >
                إعادة ضبط البحث وتصفح الكل
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pt-4">
              <AnimatePresence mode="popLayout">
                {filteredMenu.map(item => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4 }}
                    className={`rounded-3xl overflow-hidden border transition-all duration-300 hover:shadow-2xl hover:translate-y-[-8px] flex flex-col justify-between h-full relative group ${
                      theme === 'dark'
                        ? 'bg-zinc-950 border-zinc-900/60 hover:border-zinc-800'
                        : 'bg-white border-zinc-200/80 hover:border-zinc-300 shadow-sm'
                    }`}
                  >
                    {/* Item Image & Badges */}
                    <div className="relative h-48 overflow-hidden shrink-0">
                      <img
                        src={item.img}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      {/* Top Badges */}
                      <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                        {item.tags.map(tag => (
                          <span
                            key={tag}
                            className="bg-brand-red/90 backdrop-blur-sm text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md flex items-center gap-1"
                          >
                            <Sparkles className="w-3 h-3" />
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Info footer on image */}
                      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-lg flex items-center gap-2.5 border border-white/10">
                        <div className="flex items-center gap-0.5 text-brand-gold text-[11px] font-bold">
                          <Star className="w-3 h-3 fill-current" />
                          <span>{item.rating}</span>
                        </div>
                        <div className="w-[1px] h-3 bg-white/20" />
                        <div className="flex items-center gap-0.5 text-zinc-300 text-[11px]">
                          <Clock className="w-3 h-3" />
                          <span>{item.duration}</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Info */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div className="space-y-2 mb-4">
                        <h3 className="font-extrabold text-base tracking-tight group-hover:text-brand-gold transition-colors">{item.name}</h3>
                        <p className="text-zinc-500 text-xs leading-relaxed line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      <div className="space-y-3.5">
                        {/* Price block */}
                        <div className="flex items-baseline justify-between">
                          <span className="text-zinc-500 text-[11px] font-bold">السعر للوجبة</span>
                          <span className="text-xl font-black text-brand-red font-sans">
                            {item.price.toLocaleString()} <span className="text-xs font-bold text-zinc-500">د.ع</span>
                          </span>
                        </div>

                        {/* Order action */}
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => handleAddDirectlyToCart(item)}
                            className="w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer bg-brand-red text-white hover:bg-brand-red/90 hover:shadow-lg hover:shadow-brand-red/20 border border-transparent"
                          >
                            أضف إلى السلة 🛒
                          </button>
                          
                          <button
                            onClick={() => setSelectedItem(item)}
                            className={`w-full py-2 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              theme === 'dark'
                                ? 'bg-zinc-900 border border-zinc-800 hover:border-brand-gold hover:text-brand-gold text-zinc-400'
                                : 'bg-zinc-50 border border-zinc-200 hover:border-brand-red hover:text-brand-red text-zinc-600'
                            }`}
                          >
                            تخصيص وإضافة إضافات ⚙️
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* REVIEWS SECTION */}
      <section
        id="reviews"
        className={`py-16 sm:py-24 ${
          theme === 'dark' ? 'bg-[#0f0f0f]' : 'bg-[#f5f4f0]'
        } border-y border-zinc-900/10 transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black tracking-widest text-brand-red uppercase">آراء عملائنا الأوفياء</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-gold tracking-tight">ماذا يقولون عنا؟</h2>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              تقييمات عملائنا الحقيقية تعبر عن مدى شغفنا ومجهوداتنا المستمرة لتقديم الطعام والمذاق بأرقى المعايير اليومية.
            </p>
          </div>

          <ReviewSection />
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black tracking-widest text-brand-red uppercase">نجيب على استفساراتكم</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-gold tracking-tight">الأسئلة الشائعة</h2>
            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
              تصفح الأسئلة المكررة لمعرفة تفاصيل جودة لحومنا وطريقة تحضير الطعام والتوصيل الآمن.
            </p>
          </div>

          <div className="space-y-4">
            {FAQ_ITEMS.map((faq, index) => {
              const isOpen = openFaq === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                    isOpen
                      ? 'border-brand-gold bg-brand-gold/5'
                      : theme === 'dark'
                        ? 'border-zinc-900 bg-zinc-950/50'
                        : 'border-zinc-200 bg-white shadow-sm'
                  }`}
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="w-full text-right p-5 flex items-center justify-between gap-4 font-bold text-sm sm:text-base cursor-pointer"
                  >
                    <span className={isOpen ? 'text-brand-gold font-extrabold' : 'text-zinc-300'}>
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-brand-gold transition-transform duration-300 shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="p-5 pt-0 border-t border-zinc-800/10 text-xs sm:text-sm text-zinc-400 leading-relaxed">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MAP & LOCATION INFO */}
      <section
        id="contact"
        className={`py-16 sm:py-24 ${
          theme === 'dark' ? 'bg-[#0a0a0a]' : 'bg-[#fcfbf9]'
        } border-t border-zinc-900/10 transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Column: text, contact info */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-8 bg-zinc-950 border border-zinc-900 rounded-3xl p-6 sm:p-8">
              <div className="space-y-4">
                <span className="text-xs font-black tracking-widest text-brand-red uppercase">تفضل بزيارتنا أو اطلب الآن</span>
                <h2 className="text-3xl font-extrabold text-brand-gold">موقع فرعنا ومواعيد العمل</h2>
                <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
                  يسعدنا استقبالكم لتناول الوجبات الطازجة مباشرة في صالتنا المكيفة المريحة، أو تفضل بطلب وجبتك وسيصلك سائقونا فوراً.
                </p>
              </div>

              {/* Info grid details */}
              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="p-2 bg-brand-red/10 border border-brand-red/20 rounded-xl text-brand-red shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-zinc-300">عنوان المطعم</h4>
                    <p className="text-xs text-zinc-500 mt-1">العراق - النجف الأشرف - الحيرة - بجانب صيدلية دكتور أحمد</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 bg-brand-gold/10 border border-brand-gold/25 rounded-xl text-brand-gold shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-zinc-300">أوقات العمل اليومية</h4>
                    <p className="text-xs text-zinc-500 mt-1">يومياً من الساعة ١٢:٠٠ ظهراً حتى الساعة ٠٢:٠٠ بعد منتصف الليل</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2 bg-brand-red/10 border border-brand-red/20 rounded-xl text-brand-red shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-zinc-300">خدمة عملاء فرع التوصيل</h4>
                    <p className="text-xs text-zinc-500 mt-1">الهاتف الموحد: 07867064066</p>
                  </div>
                </div>
              </div>

              {/* Instant Call CTA buttons */}
              <div className="flex flex-col pt-2">
                <a
                  href="tel:07867064066"
                  className="w-full bg-brand-red hover:bg-brand-gold text-white hover:text-zinc-950 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all text-sm cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4" />
                  اتصال مباشر سريع
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 h-[400px] lg:h-auto border border-zinc-900 rounded-3xl overflow-hidden relative shadow-2xl">
              <iframe
                src="https://maps.google.com/maps?q=الحيرة،%20النجف%20الأشرف،%20العراق&t=&z=14&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer"
                title="موقع مطعم مأكولات علي ناصر"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER SECTION */}
      <footer className="bg-black border-t-4 border-brand-red py-12 text-zinc-400 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
            {/* About Block */}
            <div className="md:col-span-5 space-y-4">
              <h3 className="text-lg font-black text-brand-gold tracking-tight">مأكولات علي ناصر</h3>
              <p className="text-zinc-500 text-xs leading-relaxed">
                نحن نسعى دائماً وبكل شغف لتقديم وجبات الفاست فود المفضلة إليكم بأعلى جودة عالمية وأقوى تتبيلة عربية شامية مميزة، محضرين الطعام بأيدي كفاءات وطباخين مهرة.
              </p>
              <div className="flex items-center gap-3 pt-2">
                {[
                  { icon: <Instagram className="w-5 h-5" />, href: '#' },
                  { icon: <Twitter className="w-5 h-5" />, href: '#' },
                  { icon: <Facebook className="w-5 h-5" />, href: '#' }
                ].map((social, idx) => (
                  <a
                    key={idx}
                    href={social.href}
                    className="w-10 h-10 bg-zinc-900 hover:bg-brand-red border border-zinc-800 hover:border-brand-red text-zinc-400 hover:text-white rounded-xl flex items-center justify-center transition-all cursor-pointer hover:scale-105"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Links Block */}
            <div className="md:col-span-3 space-y-3.5">
              <h4 className="font-extrabold text-zinc-200">روابط سريعة للتنقل</h4>
              <ul className="space-y-2 text-xs text-zinc-500">
                <li><a href="#menu" className="hover:text-brand-gold transition-colors">قائمة الطعام (المنيو)</a></li>
                <li><a href="#home" className="hover:text-brand-gold transition-colors">من نحن والقصة</a></li>
                <li><a href="#reviews" className="hover:text-brand-gold transition-colors">تقييمات العملاء</a></li>
                <li><a href="#faq" className="hover:text-brand-gold transition-colors">الأسئلة الشائعة والمساعدة</a></li>
              </ul>
            </div>

            {/* Location block details */}
            <div className="md:col-span-4 space-y-3.5">
              <h4 className="font-extrabold text-zinc-200">معلومات التواصل</h4>
              <ul className="space-y-2 text-xs text-zinc-500">
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-brand-gold shrink-0" />
                  <span>07867064066</span>
                </li>
                <li className="flex items-center gap-2 leading-relaxed">
                  <MapPin className="w-4 h-4 text-brand-gold shrink-0" />
                  <span>العراق - النجف الأشرف - الحيرة - بجانب صيدلية دكتور أحمد</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="w-full h-[1px] bg-zinc-900" />

          {/* Copyright notice */}
          <div className="flex flex-col gap-4 text-xs text-zinc-600">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <p>&copy; {new Date().getFullYear()} جميع الحقوق محفوظة لمأكولات علي ناصر.</p>
                <button
                  onClick={() => setIsAdminView(true)}
                  className="text-brand-gold hover:text-white transition-all font-bold duration-300 px-2 py-0.5 bg-zinc-900/40 rounded border border-zinc-800/40 hover:border-brand-gold/40 inline-flex items-center gap-1 cursor-pointer text-[11px]"
                >
                  <Sparkles className="w-3 h-3 text-brand-gold fill-brand-gold" />
                  <span>لوحة الإدارة</span>
                </button>
              </div>
              <p className="flex items-center gap-1">
                صُنع بكل حب لخدمتكم بأشهى الأطباق الطازجة 🍔🍗
              </p>
            </div>
            <div className="w-full h-[1px] bg-zinc-950/40 my-0.5" />
            <div className="text-center sm:text-right text-[11px] text-zinc-500/90 leading-relaxed">
              <span>تم تصميم وتطوير الموقع بواسطة </span>
              <a 
                href="https://wa.me/9647739127401" 
                target="_blank" 
                rel="noreferrer" 
                className="text-brand-gold hover:text-white transition-all font-bold duration-300 px-1 bg-zinc-900/40 rounded border border-zinc-800/40 hover:border-brand-gold/40 mx-1 inline-flex items-center gap-1 cursor-pointer"
              >
                MK Website
              </a>
              <span> - رقم الشركة: </span>
              <span className="font-mono text-zinc-400 hover:text-zinc-200 transition-colors">07739127401</span>
            </div>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}
      <a
        href="https://wa.me/9647867064066"
        target="_blank"
        rel="noreferrer"
        className="group fixed bottom-[20px] right-[20px] z-50 w-[58px] h-[58px] rounded-full bg-[#25D366] hover:bg-[#22c35e] flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.15)] transition-all duration-300 hover:scale-[1.08] active:scale-95 wa-minimal-pulse cursor-pointer"
        aria-label="تواصل معنا عبر واتساب"
      >
        {/* Simple Premium Tooltip */}
        <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 hidden sm:block z-50">
          <div className="bg-zinc-950 text-zinc-100 text-[13px] py-1.5 px-3.5 rounded-lg shadow-lg border border-zinc-800/60 whitespace-nowrap font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]"></span>
            تواصل معنا عبر واتساب
          </div>
        </div>

        {/* Clean White Official WhatsApp Logo SVG */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 448 512"
          className="w-7 h-7 fill-current text-white relative z-10"
        >
          <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 512l145.4-38.1c32.7 17.8 69.4 27.2 107.7 27.2 122.4 0 222-99.6 222-222 0-59.3-23-115.1-64.2-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-86.2 22.6 23-84-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 54 81.2 54 130.5 0 101.7-82.8 184.5-184.6 184.5zm101.1-138.8c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.3 5.7 23.7 9.1 31.7 11.7 13.4 4.3 25.6 3.7 35.3 2.2 10.8-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
        </svg>
      </a>

      {/* FOOD DETAIL MODAL */}
      <FoodDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAddToCart={handleAddToCart}
      />

      {/* CART SIDEBAR DRAWER */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      {/* ADMIN DASHBOARD COMPONENT */}
      {isAdminView && (
        <AdminDashboard
          onClose={() => setIsAdminView(false)}
          onRefreshMenu={loadLiveMenu}
        />
      )}
    </div>
  );
}

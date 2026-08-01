import React, { useState, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Edit2, 
  Trash2, 
  LogOut, 
  Image as ImageIcon, 
  Search, 
  Save, 
  AlertCircle, 
  ArrowRight,
  Sparkles,
  Upload,
  Clock,
  Heart,
  ChevronDown
} from 'lucide-react';
import { MenuItem } from '../types';
import { 
  auth, 
  getMeals, 
  addMeal, 
  updateMeal, 
  deleteMeal, 
  seedMeals,
  db
} from '../firebase';
import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User 
} from 'firebase/auth';
import { MENU_ITEMS } from '../data';

interface AdminDashboardProps {
  onClose: () => void;
  onRefreshMenu: () => void;
}

export default function AdminDashboard({ onClose, onRefreshMenu }: AdminDashboardProps) {
  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const isAuthenticated = !!user && isAdmin;

  // Meals State
  const [meals, setMeals] = useState<MenuItem[]>([]);
  const [mealsLoading, setMealsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<MenuItem | null>(null);
  
  // New/Edit Meal Form Fields
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('dough');
  const [formPrice, setFormPrice] = useState('');
  const [formImg, setFormImg] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDuration, setFormDuration] = useState('١٠-١٥ دقيقة');
  const [formTags, setFormTags] = useState('');
  const [formIngredients, setFormIngredients] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // File Upload State
  const [uploadProgress, setUploadProgress] = useState(false);

  // Verify Admin function
  const verifyAdminStatus = async (currentUser: User | null): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const { doc, getDoc, setDoc } = await import('firebase/firestore');
      const adminDocRef = doc(db, 'admins', currentUser.uid);
      const docSnap = await getDoc(adminDocRef);
      if (docSnap.exists()) {
        return true;
      }
      
      // If it's the owner email (mhymnalkhaldy35@gmail.com), auto-create the doc
      if (currentUser.email === 'mhymnalkhaldy35@gmail.com') {
        await setDoc(adminDocRef, {
          email: currentUser.email,
          createdAt: new Date().toISOString()
        });
        return true;
      }
    } catch (e) {
      console.error("Admin verification failed:", e);
    }
    return false;
  };

  // Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        const isVer = await verifyAdminStatus(currentUser);
        if (isVer) {
          setUser(currentUser);
          setIsAdmin(true);
        } else {
          // Force sign out immediately if not authorized
          await signOut(auth);
          setUser(null);
          setIsAdmin(false);
          setAuthError('عذراً، هذا الحساب غير مصرح له بدخول لوحة التحكم.');
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Fetch meals on auth change
  useEffect(() => {
    if (isAuthenticated) {
      fetchMeals();
    }
  }, [isAuthenticated]);

  // Fetch meals from Firestore
  const fetchMeals = async () => {
    setMealsLoading(true);
    try {
      // Seed first if empty, otherwise returns existing meals
      const loadedMeals = await seedMeals(MENU_ITEMS);
      setMeals(loadedMeals);
    } catch (error) {
      console.error("Error loading meals:", error);
    } finally {
      setMealsLoading(false);
    }
  };

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setAuthError('الرجاء إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setIsLoggingIn(true);
    setAuthError('');

    try {
      // Attempt standard Firebase Auth login
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const isVer = await verifyAdminStatus(userCredential.user);
      if (!isVer) {
        await signOut(auth);
        setAuthError('عذراً، هذا الحساب غير مصرح له بدخول لوحة التحكم.');
      }
    } catch (loginError: any) {
      console.error("Login failed:", loginError);
      if (loginError.code === 'auth/user-not-found' || loginError.code === 'auth/wrong-password' || loginError.code === 'auth/invalid-credential') {
        setAuthError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else {
        setAuthError('حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة لاحقاً.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
    setUser(null);
    setIsAdmin(false);
    setMeals([]);
    onRefreshMenu();
  };

  // Open Form Modal for adding
  const handleOpenAddModal = () => {
    setEditingMeal(null);
    setFormName('');
    setFormCategory('pizza');
    setFormPrice('');
    setFormImg('');
    setFormDescription('');
    setFormDuration('١٠-١٥ دقيقة');
    setFormTags('وجبة مميزة, طازج يومياً');
    setFormIngredients('مكونات طازجة, تتبيلة سرية');
    setFormError('');
    setIsFormModalOpen(true);
  };

  // Open Form Modal for editing
  const handleOpenEditModal = (meal: MenuItem) => {
    setEditingMeal(meal);
    setFormName(meal.name);
    setFormCategory(meal.category);
    setFormPrice(String(meal.price));
    setFormImg(meal.img);
    setFormDescription(meal.description);
    setFormDuration(meal.duration || '١٠-١٥ دقيقة');
    setFormTags(meal.tags ? meal.tags.join(', ') : '');
    setFormIngredients(meal.ingredients ? meal.ingredients.join(', ') : '');
    setFormError('');
    setIsFormModalOpen(true);
  };

  // Image upload to Base64 string converter
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setFormError('حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 2 ميغابايت.');
      return;
    }

    setUploadProgress(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormImg(reader.result as string);
      setUploadProgress(false);
    };
    reader.onerror = () => {
      setFormError('فشل قراءة ملف الصورة.');
      setUploadProgress(false);
    };
    reader.readAsDataURL(file);
  };

  // Handle Form Submit (Add or Edit)
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPrice || !formCategory || !formDescription) {
      setFormError('الرجاء تعبئة جميع الحقول الأساسية (الاسم، السعر، التصنيف، الوصف)');
      return;
    }

    const parsedPrice = Number(formPrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError('الرجاء إدخال سعر صالح أكبر من صفر');
      return;
    }

    setIsSubmitting(true);
    setFormError('');

    const tagsArray = formTags.split(',').map(t => t.trim()).filter(Boolean);
    const ingredientsArray = formIngredients.split(',').map(i => i.trim()).filter(Boolean);

    const mealPayload = {
      name: formName,
      category: formCategory,
      price: parsedPrice,
      img: formImg || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=500",
      description: formDescription,
      duration: formDuration,
      tags: tagsArray,
      ingredients: ingredientsArray,
      rating: editingMeal ? editingMeal.rating : 4.8
    };

    try {
      if (editingMeal) {
        // Edit mode
        await updateMeal(String(editingMeal.id), mealPayload);
      } else {
        // Add mode
        await addMeal(mealPayload);
      }

      setIsFormModalOpen(false);
      fetchMeals();
      onRefreshMenu();
    } catch (error: any) {
      setFormError('فشل حفظ البيانات: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Meal
  const handleDeleteMeal = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في حذف هذه الوجبة نهائياً؟')) {
      return;
    }

    try {
      await deleteMeal(id);
      fetchMeals();
      onRefreshMenu();
    } catch (error) {
      console.error("Error deleting meal:", error);
      alert('فشل حذف الوجبة من قاعدة البيانات.');
    }
  };

  // Arabic Labels for Categories
  const categoryLabels: { [key: string]: string } = {
    dough: 'لحم بعجين',
    snack: 'سناك',
    weight: 'بالوزن'
  };

  // Filtered list of meals for display
  const filteredMeals = meals.filter(meal => {
    const matchesCategory = selectedCategory === 'all' || meal.category === selectedCategory;
    const matchesSearch = meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          meal.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950 text-white flex flex-col font-sans" dir="rtl">
      {/* HEADER BAR */}
      <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border border-brand-gold flex items-center justify-center bg-zinc-950 text-brand-gold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-wide">لوحة تحكم الإدارة</h1>
            <p className="text-xs text-zinc-400">مطعم ومأكولات علي ناصر</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAuthenticated && (
            <button 
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold bg-zinc-800 hover:bg-brand-red/10 hover:text-brand-red transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          )}
          <button 
            onClick={onClose}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-bold bg-brand-gold/10 text-brand-gold hover:bg-brand-gold hover:text-zinc-950 transition-all cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 ml-1" />
            <span>العودة للموقع</span>
          </button>
        </div>
      </header>

      {/* AUTHENTICATION VIEW */}
      {authLoading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="w-12 h-12 rounded-full border-4 border-brand-gold border-t-transparent animate-spin mb-4" />
          <p className="text-zinc-400 font-medium">جاري التحقق من الهوية...</p>
        </div>
      ) : !isAuthenticated ? (
        <div className="flex-1 flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black">
          <div className="w-full max-w-md p-8 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full border border-brand-gold/30 flex items-center justify-center bg-zinc-950 mx-auto mb-4 shadow-[0_0_15px_rgba(197,160,89,0.15)]">
                <ImageIcon className="w-8 h-8 text-brand-gold" />
              </div>
              <h2 className="text-2xl font-black text-white">تسجيل دخول الإدارة</h2>
              <p className="text-xs text-zinc-400 mt-1.5">يرجى إدخال بيانات الأدمن للوصول للوحة التحكم</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {authError && (
                <div className="p-3.5 rounded-xl bg-brand-red/10 border border-brand-red/20 text-brand-red text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 block">البريد الإلكتروني للإدارة</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-600 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold outline-none transition-all text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 block">كلمة المرور</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800 text-white placeholder-zinc-600 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold outline-none transition-all text-sm"
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={isLoggingIn}
                className="w-full py-3 px-4 rounded-xl font-bold bg-brand-gold text-zinc-950 hover:bg-white hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoggingIn ? (
                  <>
                    <div className="w-5 h-5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                    <span>جاري تسجيل الدخول...</span>
                  </>
                ) : (
                  <span>دخول لوحة التحكم</span>
                )}
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* DASHBOARD INTERFACE */
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
          
          {/* WELCOME BANNER & STATS */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-zinc-900 border border-zinc-800">
            <div>
              <h2 className="text-xl sm:text-2xl font-black font-sans">أهلاً بك شيف علي ناصر 👋</h2>
              <p className="text-xs text-zinc-400 mt-1">يمكنك إضافة، تعديل وحذف الوجبات وإدارة محتوى المنيو بالكامل من هنا.</p>
            </div>
            
            <button 
              onClick={handleOpenAddModal}
              className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-black bg-brand-gold text-zinc-950 hover:bg-white transition-all cursor-pointer shadow-lg shadow-brand-gold/10 hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة وجبة جديدة</span>
            </button>
          </div>

          {/* SEARCH & FILTERS BAR */}
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن وجبة بالاسم أو الوصف..."
                className="w-full pr-11 pl-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:border-brand-gold outline-none transition-all text-sm"
              />
            </div>

            {/* Category tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 lg:pb-0 scrollbar-none shrink-0">
              <button 
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === 'all' 
                    ? 'bg-brand-gold text-zinc-950' 
                    : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
                }`}
              >
                الكل ({meals.length})
              </button>
              {Object.keys(categoryLabels).map(catKey => {
                const count = meals.filter(m => m.category === catKey).length;
                return (
                  <button 
                    key={catKey}
                    onClick={() => setSelectedCategory(catKey)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === catKey 
                        ? 'bg-brand-gold text-zinc-950' 
                        : 'bg-zinc-900 text-zinc-400 hover:text-white hover:bg-zinc-800 border border-zinc-800/80'
                    }`}
                  >
                    {categoryLabels[catKey]} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* MEALS GRID / LIST */}
          {mealsLoading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <div className="w-10 h-10 rounded-full border-4 border-brand-gold border-t-transparent animate-spin mb-3" />
              <p className="text-zinc-500 text-sm">جاري تحميل الوجبات من قاعدة البيانات...</p>
            </div>
          ) : filteredMeals.length === 0 ? (
            <div className="py-16 text-center rounded-2xl bg-zinc-900/40 border border-zinc-800/50">
              <AlertCircle className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
              <p className="text-zinc-400 font-medium">لم يتم العثور على أي وجبات تطابق البحث.</p>
              <p className="text-xs text-zinc-500 mt-1">حاول استخدام كلمات بحث أخرى أو اضغط على زر إضافة وجبة.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredMeals.map((meal) => (
                <div 
                  key={meal.id} 
                  className="flex flex-col rounded-2xl bg-zinc-900 border border-zinc-800 overflow-hidden shadow-md group hover:border-brand-gold/30 transition-all duration-300"
                >
                  {/* Image & Category tag */}
                  <div className="relative h-44 bg-zinc-950 overflow-hidden">
                    <img 
                      src={meal.img} 
                      alt={meal.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        // Fallback image if loading fails
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=500';
                      }}
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-zinc-950/80 backdrop-blur-md text-brand-gold border border-brand-gold/20">
                      {categoryLabels[meal.category] || meal.category}
                    </span>
                    <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-black/70 text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      {meal.duration || '١٠ دقيقة'}
                    </span>
                  </div>

                  {/* Content details */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h3 className="font-extrabold text-white text-base line-clamp-1">{meal.name}</h3>
                        <span className="font-black text-brand-gold text-sm whitespace-nowrap">
                          {meal.price.toLocaleString()} د.ع
                        </span>
                      </div>
                      <p className="text-zinc-400 text-xs leading-relaxed line-clamp-2 mb-3">{meal.description}</p>
                      
                      {/* Tags */}
                      {meal.tags && meal.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-4">
                          {meal.tags.map((tag, idx) => (
                            <span key={idx} className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400 border border-zinc-800">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Actions bar */}
                    <div className="flex items-center gap-2 border-t border-zinc-800/50 pt-3">
                      <button 
                        onClick={() => handleOpenEditModal(meal)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold bg-zinc-800 hover:bg-brand-gold hover:text-zinc-950 transition-all cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>تعديل</span>
                      </button>
                      <button 
                        onClick={() => handleDeleteMeal(String(meal.id))}
                        className="flex items-center justify-center p-2 rounded-lg bg-zinc-800 hover:bg-brand-red/10 hover:text-brand-red transition-all cursor-pointer"
                        title="حذف الوجبة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ADD/EDIT FORM MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-zinc-800 border-b border-zinc-700">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand-gold" />
                <h3 className="font-extrabold text-white text-lg">
                  {editingMeal ? 'تعديل بيانات الوجبة' : 'إضافة وجبة جديدة'}
                </h3>
              </div>
              <button 
                onClick={() => setIsFormModalOpen(false)}
                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-700 transition-all cursor-pointer text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              {formError && (
                <div className="p-3.5 rounded-xl bg-brand-red/10 border border-brand-red/20 text-brand-red text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Grid 1: Name and Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300 block">اسم الوجبة <span className="text-brand-red">*</span></label>
                  <input 
                    type="text" 
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="مثال: لحم بعجين بالجبن"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-brand-gold text-sm"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300 block">تصنيف الوجبة <span className="text-brand-red">*</span></label>
                  <div className="relative">
                    <select 
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-brand-gold text-sm appearance-none cursor-pointer"
                    >
                      <option value="dough">لحم بعجين</option>
                      <option value="snack">سناك / سندويشات</option>
                      <option value="weight">بالوزن (مشويات/بروستد)</option>
                    </select>
                    <ChevronDown className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Grid 2: Price and Duration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300 block">سعر الوجبة (بالدينار العراقي) <span className="text-brand-red">*</span></label>
                  <input 
                    type="number" 
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="مثال: 5000"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-brand-gold text-sm font-mono text-right"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300 block">وقت التحضير المتوقع</label>
                  <input 
                    type="text" 
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    placeholder="مثال: ١٠-١٥ دقيقة"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-brand-gold text-sm"
                  />
                </div>
              </div>

              {/* Image Selection and File Upload */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-300 block">صورة الوجبة <span className="text-zinc-500">(رابط أو رفع ملف)</span></label>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* File upload drag drop */}
                  <div className="relative border border-dashed border-zinc-700 hover:border-brand-gold/60 rounded-xl p-4 flex flex-col items-center justify-center bg-zinc-950/60 transition-all cursor-pointer group">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    <Upload className="w-6 h-6 text-zinc-500 group-hover:text-brand-gold transition-colors mb-2" />
                    <span className="text-xs font-bold text-zinc-300">اختر ملف صورة من جهازك</span>
                    <span className="text-[10px] text-zinc-500 mt-1">بحد أقصى 2 ميغابايت</span>
                  </div>

                  {/* URL Textbox */}
                  <div className="flex flex-col justify-center space-y-2">
                    <span className="text-[11px] text-zinc-500 font-bold block">أو أدخل رابط الصورة مباشرة:</span>
                    <input 
                      type="text" 
                      value={formImg}
                      onChange={(e) => setFormImg(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-brand-gold text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Preview Thumbnail */}
                {formImg && (
                  <div className="flex items-center gap-3 p-2 bg-zinc-950 rounded-xl border border-zinc-800 w-fit">
                    <img 
                      src={formImg} 
                      alt="معاينة الصورة" 
                      className="w-16 h-16 rounded-lg object-cover bg-zinc-900 border border-zinc-800"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=500';
                      }}
                    />
                    <div className="text-right">
                      <span className="text-[11px] font-bold text-zinc-400 block mb-1">تم توفير الصورة بنجاح</span>
                      <button 
                        type="button" 
                        onClick={() => setFormImg('')}
                        className="text-[10px] font-bold text-brand-red hover:underline"
                      >
                        إزالة الصورة
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Description textbox */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300 block">وصف الوجبة التفصيلي <span className="text-brand-red">*</span></label>
                <textarea 
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="اكتب وصفاً شهياً ومقنعاً للوجبة يجذب العملاء لطلبها..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-brand-gold text-sm leading-relaxed"
                  required
                />
              </div>

              {/* Grid 3: Tags and Ingredients */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300 block">العلامات والوسوم (مفصولة بفاصلة)</label>
                  <input 
                    type="text" 
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="مثال: الأكثر مبيعاً, كلاسيكي, عائلي"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-brand-gold text-sm"
                  />
                  <span className="text-[10px] text-zinc-500 block">تساعد في تصنيف وعرض ميزات الوجبة</span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300 block">المكونات (مفصولة بفاصلة)</label>
                  <input 
                    type="text" 
                    value={formIngredients}
                    onChange={(e) => setFormIngredients(e.target.value)}
                    placeholder="مثال: عجين إيطالي, جبنة موزاريلا, ببروني"
                    className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-white outline-none focus:border-brand-gold text-sm"
                  />
                  <span className="text-[10px] text-zinc-500 block">قائمة بالمكونات الأساسية للوجبة</span>
                </div>
              </div>
            </form>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-zinc-800 border-t border-zinc-700 flex items-center justify-end gap-3 shrink-0">
              <button 
                type="button" 
                onClick={() => setIsFormModalOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-bold bg-zinc-900 hover:bg-zinc-700 transition-all cursor-pointer"
              >
                إلغاء
              </button>
              <button 
                onClick={handleFormSubmit}
                disabled={isSubmitting || uploadProgress}
                className="px-5 py-2 rounded-lg text-sm font-black bg-brand-gold text-zinc-950 hover:bg-white hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                    <span>جاري الحفظ...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>حفظ التعديلات</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

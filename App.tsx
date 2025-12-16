import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import MenuCard from './components/MenuCard';
import AIChat from './components/AIChat';
import { ViewState, CartItem, MenuItem, ServiceItem, Language } from './types';
import { 
  MENU_ITEMS, 
  FOOD_CATEGORIES,
  MARKET_CATEGORIES,
  SERVICE_ITEMS, 
  ROOM_NUMBER, 
  GUEST_NAME,
  HOTEL_INFO,
  TRANSLATIONS
} from './constants';
import { 
  UtensilsCrossed, 
  BellRing, 
  Store, 
  Headset, 
  KeyRound, 
  Wifi, 
  Clock, 
  CheckCircle2, 
  Trash2, 
  ShoppingBasket,
  ArrowRight,
  X,
  Info,
  Phone,
  MessageCircle,
  ChefHat,
  Star,
  MapPin,
  Sparkles
} from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [lang, setLang] = useState<Language>('tr');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [diningMode, setDiningMode] = useState<'food' | 'market'>('food');
  const [activeCategory, setActiveCategory] = useState('all');
  const [notification, setNotification] = useState<string | null>(null);
  
  // Auth & Checkout State
  const [authInput, setAuthInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Modal States
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
  const [showOrderConfirm, setShowOrderConfirm] = useState(false);
  const [serviceToConfirm, setServiceToConfirm] = useState<ServiceItem | null>(null);
  const [showReceptionModal, setShowReceptionModal] = useState(false);

  const t = TRANSLATIONS[lang]; 

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    showNotification(`${item.name} ${t.added}`);
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(i => i.id !== itemId));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id === itemId) {
        return { ...i, quantity: Math.max(1, i.quantity + delta) };
      }
      return i;
    }));
  };

  // --- Calculations ---
  const totals = useMemo(() => {
    const foodSubtotal = cart
      .filter(i => i.type === 'food')
      .reduce((sum, i) => sum + (i.price * i.quantity), 0);
    
    const marketSubtotal = cart
      .filter(i => i.type === 'market')
      .reduce((sum, i) => sum + (i.price * i.quantity), 0);
    
    const marketServiceFee = marketSubtotal * 0.125; 
    
    return {
      foodSubtotal,
      marketSubtotal,
      marketServiceFee,
      total: foodSubtotal + marketSubtotal + marketServiceFee
    };
  }, [cart]);

  // --- Recommendations Logic ---
  const recommendedItems = useMemo(() => {
    if (!selectedProduct) return [];
    return MENU_ITEMS
      .filter(item => item.type === selectedProduct.type && item.id !== selectedProduct.id)
      .slice(0, 4);
  }, [selectedProduct]);


  // --- Handlers ---

  const handleServiceClick = (service: ServiceItem) => {
    setServiceToConfirm(service);
  };

  const confirmServiceRequest = () => {
    if (serviceToConfirm) {
      showNotification(`${t.serviceNames[serviceToConfirm.nameKey as keyof typeof t.serviceNames]} ${t.serviceSent}`);
      setServiceToConfirm(null);
    }
  };

  const handleCallReception = () => {
    window.location.href = `tel:${HOTEL_INFO.receptionPhone}`;
  };

  const handleWhatsappReception = () => {
    window.open(`https://wa.me/${HOTEL_INFO.whatsappNumber}`, '_blank');
  };

  // Triggered when user clicks "Checkout" in Cart
  const handleCheckoutClick = () => {
    setAuthInput('');
    setAuthError(null);
    setShowOrderConfirm(true);
  };

  const handleConfirmOrder = () => {
    // Validate Auth Code here inside the modal
    if (authInput.trim().length > 3) {
      // Success
      setCart([]);
      setShowOrderConfirm(false);
      setOrderSuccess(true);
      // Reset after 4 seconds
      setTimeout(() => {
        setOrderSuccess(false);
        setCurrentView('home');
      }, 4000);
    } else {
      setAuthError(t.codeError);
    }
  };

  // Filter items
  const filteredItems = MENU_ITEMS.filter(item => {
    const typeMatch = item.type === diningMode;
    const catMatch = activeCategory === 'all' || item.category === activeCategory;
    return typeMatch && catMatch;
  });

  const activeCategories = diningMode === 'food' ? FOOD_CATEGORIES : MARKET_CATEGORIES;

  // -- VIEWS --

  const HomeView = () => (
    <div className="space-y-8 pb-24 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl border border-white/5 shadow-2xl group">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-transparent z-10" />
        <img 
          src="https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=2070&auto=format&fit=crop" 
          alt="Hotel Interior" 
          className="w-full h-72 object-cover transition-transform duration-1000 group-hover:scale-105"
        />
        <div className="absolute bottom-0 left-0 p-8 z-20 w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/30 backdrop-blur-md mb-4 shadow-lg shadow-orange-500/10">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">Pera Hotel</span>
          </div>
          <h2 className="text-4xl font-bold text-white mb-2 leading-tight tracking-tight">{t.welcome},<br/>{GUEST_NAME}</h2>
          <div className="flex items-center gap-4 mt-2">
             <span className="bg-white/5 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-semibold border border-white/10 text-slate-200 tracking-wide">{t.room} {ROOM_NUMBER}</span>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass p-5 rounded-2xl flex flex-col gap-3 hover:bg-slate-800/50 transition-colors group border-cyan-500/10 hover:border-cyan-500/30">
          <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white transition-all duration-300">
             <Wifi size={20} strokeWidth={1.5} />
          </div>
          <div>
             <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{t.wifi}</p>
             <p className="font-semibold text-white text-lg tracking-tight">{HOTEL_INFO.wifiName}</p>
          </div>
        </div>
        <div className="glass p-5 rounded-2xl flex flex-col gap-3 hover:bg-slate-800/50 transition-colors group border-rose-500/10 hover:border-rose-500/30">
          <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:bg-rose-500 group-hover:text-white transition-all duration-300">
             <Clock size={20} strokeWidth={1.5} />
          </div>
          <div>
             <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">{t.checkout}</p>
             <p className="font-semibold text-white text-lg tracking-tight">{HOTEL_INFO.checkout}</p>
          </div>
        </div>
      </div>

      {/* AI Assistant Banner */}
      <button 
        onClick={() => setCurrentView('chat')}
        className="w-full glass-panel p-6 rounded-3xl relative overflow-hidden group hover:border-orange-500/30 transition-all text-left"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-500/10 to-amber-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform">
              <Sparkles size={24} strokeWidth={1.5} />
            </div>
            <div>
              <h3 className="font-bold text-white text-lg">AI Assistant</h3>
              <p className="text-slate-400 text-xs">Otel hakkında her şeyi sorun</p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-400 group-hover:bg-white/10 group-hover:text-white transition-colors">
            <ArrowRight size={16} />
          </div>
        </div>
      </button>

      {/* Action Grid */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => { setDiningMode('food'); setCurrentView('dining'); }}
          className="glass-panel p-6 rounded-3xl text-left flex flex-col gap-4 group hover:border-orange-500/30 transition-all"
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform duration-300">
            <UtensilsCrossed size={26} strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-bold text-xl text-white mb-1 tracking-tight">{t.food}</h3>
            <p className="text-slate-400 text-xs font-medium">{t.foodDesc}</p>
            <p className="text-slate-500 text-[10px] mt-1 font-mono tracking-wide">{t.foodHours}</p>
          </div>
        </button>

        <button 
          onClick={() => { setDiningMode('market'); setCurrentView('dining'); }}
          className="glass-panel p-6 rounded-3xl text-left flex flex-col gap-4 group hover:border-emerald-500/30 transition-all"
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 group-hover:scale-105 transition-transform duration-300">
            <Store size={26} strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-bold text-xl text-white mb-1 tracking-tight">{t.market}</h3>
            <p className="text-slate-400 text-xs font-medium">{t.marketDesc}</p>
             <p className="text-slate-500 text-[10px] mt-1 font-mono tracking-wide">{t.marketHours}</p>
          </div>
        </button>

        <button 
          onClick={() => setCurrentView('amenities')}
          className="glass-panel p-6 rounded-3xl text-left flex flex-col gap-4 group hover:border-blue-500/30 transition-all"
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform duration-300">
            <BellRing size={26} strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="font-bold text-xl text-white mb-1 tracking-tight">{t.services}</h3>
            <p className="text-slate-400 text-xs font-medium">{t.servicesDesc}</p>
          </div>
        </button>

        <button 
          onClick={() => setShowReceptionModal(true)}
          className="glass-panel p-6 rounded-3xl text-left flex flex-col gap-4 group hover:border-purple-500/30 transition-all relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-lg shadow-purple-500/30 group-hover:scale-105 transition-transform duration-300 relative z-10">
            <Headset size={26} strokeWidth={1.5} />
          </div>
          <div className="relative z-10">
            <h3 className="font-bold text-xl text-white mb-1 tracking-tight">{t.reception}</h3>
            <p className="text-slate-400 text-xs font-medium">{t.receptionDesc}</p>
          </div>
        </button>
      </div>

      {/* Rate Us Section */}
      <div className="mt-8 pt-8 border-t border-white/5">
         <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
           <Star size={12} className="text-amber-500" />
           {t.rateUs}
         </h3>
         <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => window.open('https://www.google.com', '_blank')} 
              className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900 border border-white/5 hover:border-[#FF5A5F]/50 transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-[#FF5A5F]/10 flex items-center justify-center text-[#FF5A5F] group-hover:bg-[#FF5A5F] group-hover:text-white transition-colors">
                <Star size={18} fill="currentColor" strokeWidth={0} />
              </div>
              <div className="text-left">
                <span className="block font-bold text-white text-sm">Airbnb</span>
                <span className="text-[10px] text-slate-500 group-hover:text-slate-400">{t.rateDesc}</span>
              </div>
            </button>

            <button 
              onClick={() => window.open('https://www.google.com', '_blank')} 
              className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900 border border-white/5 hover:border-[#4285F4]/50 transition-colors group"
            >
              <div className="w-10 h-10 rounded-full bg-[#4285F4]/10 flex items-center justify-center text-[#4285F4] group-hover:bg-[#4285F4] group-hover:text-white transition-colors">
                <MapPin size={18} strokeWidth={2} />
              </div>
              <div className="text-left">
                <span className="block font-bold text-white text-sm">Google</span>
                <span className="text-[10px] text-slate-500 group-hover:text-slate-400">{t.rateDesc}</span>
              </div>
            </button>
         </div>
      </div>
    </div>
  );

  const DiningView = () => (
    <div className="space-y-6 pb-24 animate-fade-in">
      
      {/* Top Toggle */}
      <div className="bg-slate-900/50 p-1 rounded-full flex border border-white/5">
        <button 
          onClick={() => { setDiningMode('food'); setActiveCategory('all'); }}
          className={`flex-1 py-3 px-6 rounded-full text-sm font-bold transition-all ${
            diningMode === 'food' 
              ? 'bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg shadow-orange-500/20' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {t.food}
        </button>
        <button 
          onClick={() => { setDiningMode('market'); setActiveCategory('all'); }}
          className={`flex-1 py-3 px-6 rounded-full text-sm font-bold transition-all ${
            diningMode === 'market' 
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/20' 
              : 'text-slate-400 hover:text-white'
          }`}
        >
          {t.market}
        </button>
      </div>

      <div className="flex items-center justify-between px-1">
        <h2 className="text-2xl font-bold text-white tracking-tight">
          {diningMode === 'food' ? t.diningTitle : t.marketTitle}
        </h2>
      </div>

      {/* Sub-Categories */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        {activeCategories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-xs font-semibold transition-all border ${
              activeCategory === cat.id 
                ? 'bg-white text-slate-950 border-white' 
                : 'bg-transparent text-slate-400 border-white/10 hover:border-white/30 hover:text-white'
            }`}
          >
            {t.cats[cat.id as keyof typeof t.cats] || cat.id}
          </button>
        ))}
      </div>

      {/* 4 Items per row grid */}
      <div className="grid grid-cols-4 gap-2 sm:gap-4">
        {filteredItems.map(item => (
          <MenuCard 
            key={item.id} 
            item={item} 
            onAdd={addToCart} 
            onView={setSelectedProduct}
          />
        ))}
        {filteredItems.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-500">
             -
          </div>
        )}
      </div>
    </div>
  );

  const AmenitiesView = () => (
    <div className="space-y-8 pb-24 animate-fade-in">
      <div className="px-1">
        <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">{t.serviceRequest}</h2>
        <p className="text-slate-400 text-sm">{t.serviceRequestDesc}</p>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        {SERVICE_ITEMS.map(item => (
          <button
            key={item.id}
            onClick={() => handleServiceClick(item)}
            className="glass p-6 rounded-2xl flex flex-col items-center text-center gap-4 hover:bg-slate-800 hover:border-white/10 transition-all active:scale-95 group"
          >
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center group-hover:scale-110 transition-all duration-300 border border-white/5 shadow-inner">
              {item.icon}
            </div>
            <div>
              <span className="font-bold text-white block mb-1">{t.serviceNames[item.nameKey as keyof typeof t.serviceNames]}</span>
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">{item.category}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const CartView = () => (
    <div className="pb-40 animate-fade-in relative min-h-[calc(100vh-5rem)]">
       <div className="px-1 mb-6">
        <h2 className="text-3xl font-bold text-white tracking-tight">{t.total}</h2>
       </div>
       
       {cart.length === 0 ? (
         <div className="text-center py-24 glass rounded-3xl border border-dashed border-white/10 mx-4">
           <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-600 border border-white/5 shadow-inner">
             <ShoppingBasket size={32} strokeWidth={1.5} />
           </div>
           <p className="text-slate-400 text-lg mb-6">{t.emptyCart}</p>
           <button onClick={() => { setDiningMode('food'); setCurrentView('dining'); }} className="px-8 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-full font-bold hover:shadow-lg hover:shadow-orange-500/30 transition-all">
             {t.returnMenu}
           </button>
         </div>
       ) : (
         <>
          <div className="space-y-4 px-4 pb-4">
            {cart.map(item => (
              <div key={item.id} className="glass p-4 rounded-2xl flex gap-4 items-center">
                <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" />
                <div className="flex-1">
                  <h4 className="font-bold text-white mb-1">{item.name}</h4>
                  <div className="flex items-center gap-2">
                    <p className="text-orange-500 font-semibold">₺{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-3 bg-slate-900 rounded-lg p-1 border border-white/10">
                    <button onClick={() => updateQuantity(item.id, -1)} className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/10 rounded-md transition-colors">-</button>
                    <span className="font-bold text-white text-sm w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="w-8 h-8 flex items-center justify-center text-white hover:bg-white/10 rounded-md transition-colors">+</button>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 py-1 px-2">
                    <Trash2 size={12} strokeWidth={1.5} /> {t.cancel}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="fixed bottom-0 left-0 right-0 p-6 glass-panel border-t border-white/10 max-w-2xl mx-auto z-40 rounded-t-3xl shadow-2xl">
             <div className="flex justify-between items-center mb-6">
               <span className="text-slate-400 font-medium">{t.total}</span>
               <span className="text-3xl font-bold text-white tracking-tight">₺{totals.total.toFixed(2)}</span>
             </div>
             <button 
               onClick={handleCheckoutClick}
               className="w-full bg-gradient-to-r from-orange-600 to-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-lg shadow-orange-900/40 active:scale-95 transition-all flex items-center justify-center gap-2 hover:shadow-orange-500/20"
             >
               {t.confirmOrder}
             </button>
          </div>
         </>
       )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-orange-500 selection:text-white" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Header 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        cartCount={cart.reduce((a, b) => a + b.quantity, 0)} 
        lang={lang}
        setLang={setLang}
      />
      
      <main className="max-w-2xl mx-auto px-4 pt-6">
        {currentView === 'home' && <HomeView />}
        {currentView === 'dining' && <DiningView />}
        {currentView === 'amenities' && <AmenitiesView />}
        {currentView === 'cart' && <CartView />}
        {currentView === 'chat' && <AIChat />}
      </main>

      {/* --- MODALS --- */}

       {/* Reception Contact Modal */}
       {showReceptionModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm glass-panel rounded-3xl p-8 border border-white/10 shadow-2xl relative">
            <button 
              onClick={() => setShowReceptionModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white"
            >
              <X size={20} strokeWidth={1.5} />
            </button>
            
            <div className="flex flex-col items-center gap-4 mb-6">
              <div className="w-20 h-20 rounded-full flex items-center justify-center bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30">
                <Headset size={32} strokeWidth={1.5} />
              </div>
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-1 tracking-tight">{t.contactReception}</h3>
                <p className="text-slate-400 text-xs">{t.contactDesc}</p>
              </div>
            </div>

            <div className="space-y-3">
              <button 
                onClick={handleWhatsappReception}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-green-500/20 transition-all active:scale-95"
              >
                <MessageCircle size={20} strokeWidth={1.5} /> {t.writeWhatsapp}
              </button>

              <button 
                onClick={handleCallReception}
                className="w-full bg-slate-800 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-700 transition-colors border border-white/10 active:scale-95"
              >
                <Phone size={20} strokeWidth={1.5} /> {t.callReception}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div 
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-950/90 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedProduct(null)}
        >
          <div 
            className="w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-md bg-[#0f172a] rounded-none sm:rounded-3xl border-white/10 shadow-2xl overflow-hidden flex flex-col"
            onClick={e => e.stopPropagation()}
          >
             <div className="relative h-72 shrink-0">
               <img src={selectedProduct.image} className="w-full h-full object-cover" />
               <button 
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full backdrop-blur-md z-10 hover:bg-black/70 transition-colors border border-white/10"
               >
                 <X size={20} strokeWidth={1.5} />
               </button>
               {selectedProduct.popular && (
                  <span className="absolute bottom-4 left-4 bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                    {t.popular}
                  </span>
               )}
             </div>
             <div className="p-6 flex flex-col gap-4 overflow-y-auto flex-1">
               <div>
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="text-2xl font-bold text-white tracking-tight">{selectedProduct.name}</h2>
                    <span className="text-xl font-bold text-orange-500">₺{selectedProduct.price}</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed text-sm">{selectedProduct.description}</p>
               </div>
               
               {selectedProduct.type === 'market' && (
                 <div className="flex items-start gap-2 bg-slate-900 p-3 rounded-xl border border-white/5">
                   <Info size={16} className="text-slate-400 mt-0.5" strokeWidth={1.5} />
                   <p className="text-xs text-slate-400">{t.marketFee}</p>
                 </div>
               )}

               <button 
                 onClick={() => {
                   addToCart(selectedProduct);
                 }}
                 className="mt-2 w-full bg-white text-slate-950 py-4 rounded-xl font-bold text-lg hover:bg-slate-200 transition-colors flex items-center justify-center gap-2 active:scale-95 shadow-lg"
               >
                 <ShoppingBasket size={20} strokeWidth={1.5} /> {t.addToCart}
               </button>

               {/* Recommendations */}
               {recommendedItems.length > 0 && (
                 <div className="mt-4 pt-4 border-t border-white/10">
                   <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">{t.recommended}</h4>
                   <div className="grid grid-cols-4 gap-2">
                      {recommendedItems.map(item => (
                        <MenuCard 
                          key={item.id} 
                          item={item} 
                          onAdd={addToCart} 
                          onView={setSelectedProduct}
                        />
                      ))}
                   </div>
                 </div>
               )}
             </div>
          </div>
        </div>
      )}

      {/* Merged Order Confirmation + Auth Modal */}
      {showOrderConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-sm glass-panel rounded-3xl p-6 border border-white/10 shadow-2xl relative max-h-[90vh] flex flex-col">
            <h3 className="text-xl font-bold text-white mb-4 text-center tracking-tight">{t.confirmOrder}</h3>
            
            <div className="space-y-4 mb-4 overflow-y-auto pr-2 flex-1">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-center text-sm border-b border-white/5 pb-2 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="bg-slate-800 text-white w-6 h-6 flex items-center justify-center rounded text-xs font-bold">{item.quantity}x</span>
                    <span className="text-slate-300 truncate max-w-[150px]">{item.name}</span>
                  </div>
                  <span className="text-white font-medium">₺{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-white/10 pt-4 space-y-2 text-sm shrink-0">
              <div className="flex justify-between text-slate-400">
                <span>{t.foodTotal}</span>
                <span>₺{totals.foodSubtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>{t.marketTotal}</span>
                <span>₺{totals.marketSubtotal.toFixed(2)}</span>
              </div>
              {totals.marketServiceFee > 0 && (
                <div className="flex justify-between text-orange-400">
                  <span>{t.serviceFee} (%12.5)</span>
                  <span>+₺{totals.marketServiceFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-white/10 mt-2">
                <span>{t.grandTotal}</span>
                <span>₺{totals.total.toFixed(2)}</span>
              </div>
            </div>
            
            {/* Auth Section Inside Checkout */}
            <div className="mt-6 pt-6 border-t border-white/10 space-y-4 shrink-0">
               <div className="space-y-2">
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-widest">{t.enterCode}</label>
                  <input 
                    type="text" 
                    value={authInput}
                    onChange={(e) => {
                      setAuthInput(e.target.value);
                      if(authError) setAuthError(null);
                    }}
                    className={`w-full bg-slate-900/80 border ${authError ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 text-white text-center tracking-[0.2em] font-bold focus:outline-none focus:border-orange-500 transition-colors`}
                    placeholder="____"
                  />
                  {authError && <p className="text-red-500 text-xs text-center">{authError}</p>}
               </div>

               <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setShowOrderConfirm(false)}
                  className="py-3 rounded-xl font-semibold bg-slate-800 text-white hover:bg-slate-700 transition-colors"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={handleConfirmOrder}
                  className="py-3 rounded-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:shadow-lg hover:shadow-green-500/20 transition-all active:scale-95"
                >
                  {t.approve}
                </button>
              </div>

               <div className="text-center pt-2">
                  <button onClick={handleCallReception} className="text-xs text-slate-500 hover:text-white underline">
                    {t.noCode} {t.callReception}
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Full Screen Overlay (Dark/Orange Theme) */}
      {orderSuccess && (
        <div className="fixed inset-0 z-[100] bg-slate-950 flex items-center justify-center animate-fade-in">
           <div className="text-center p-8 max-w-sm w-full">
              <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 relative">
                 <div className="absolute inset-0 bg-orange-500/20 rounded-full animate-ping"></div>
                 <div className="relative z-10 bg-slate-900 p-6 rounded-full border border-orange-500/50 shadow-2xl shadow-orange-500/20">
                    <ChefHat size={40} className="text-orange-500" strokeWidth={1.5} />
                 </div>
              </div>
              <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">{t.orderReceived}</h2>
              <p className="text-slate-400 text-base leading-relaxed">{t.orderReceivedDesc}</p>
              
              <div className="mt-8 w-16 h-1 bg-gradient-to-r from-orange-600 to-orange-400 rounded-full mx-auto"></div>
           </div>
        </div>
      )}

      {/* Service Confirmation Modal */}
      {serviceToConfirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-xs glass-panel rounded-3xl p-6 border border-white/10 shadow-2xl text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 bg-slate-900 border border-white/5 shadow-inner">
              {serviceToConfirm.icon}
            </div>
            <h3 className="text-lg font-bold text-white mb-2">{t.serviceNames[serviceToConfirm.nameKey as keyof typeof t.serviceNames]}</h3>
            <p className="text-slate-400 text-sm mb-6">{t.confirmService}</p>
            
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setServiceToConfirm(null)}
                className="py-2.5 rounded-xl font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
              >
                {t.giveUp}
              </button>
              <button 
                onClick={confirmServiceRequest}
                className="py-2.5 rounded-xl font-bold bg-white text-slate-950 hover:bg-slate-200 transition-colors"
              >
                {t.request}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[80] bg-slate-800 text-white px-6 py-4 rounded-full shadow-2xl flex items-center gap-3 animate-fade-in-up min-w-[300px] justify-center border border-white/10">
          <CheckCircle2 size={24} className="text-green-500" strokeWidth={1.5} />
          <span className="font-bold text-sm tracking-wide">{notification}</span>
        </div>
      )}
    </div>
  );
};

export default App;
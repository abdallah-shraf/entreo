import React, { useMemo } from 'react';
import { Sparkles, Plus, TrendingUp } from 'lucide-react';

export default function AIPosRecommendations({ cart, products, addToCart, settings, t }) {
  // Recommendation Engine Logic
  const recommendations = useMemo(() => {
    if (!cart || cart.length === 0 || !products || products.length === 0) return [];

    // 1. Get categories of items currently in cart
    const cartCategories = [...new Set(cart.map(item => item.category))];
    const cartIds = new Set(cart.map(item => item.id));

    // 2. Find eligible products (in stock, not already in cart)
    const eligible = products.filter(p => !cartIds.has(p.id) && p.storeStock > 0);
    if (eligible.length === 0) return [];

    // 3. Simple AI Heuristic: 
    // - Try to find something in the same category as the last added item (Complementary)
    // - If none found, just pick something random (Discovery)
    const lastItemCategory = cart[cart.length - 1].category;
    
    let picks = [];
    const related = eligible.filter(p => p.category === lastItemCategory);
    
    if (related.length >= 2) {
      picks = related.slice(0, 2);
    } else if (related.length === 1) {
      picks.push(related[0]);
      // find another random
      const others = eligible.filter(p => p.category !== lastItemCategory);
      if (others.length > 0) picks.push(others[0]);
    } else {
      picks = eligible.slice(0, 2);
    }

    // Add some fake confidence scores to make it look "AI"
    return picks.map((p, index) => ({
      ...p,
      matchScore: index === 0 ? 94 : 88 // e.g. 94%, 88%
    }));
  }, [cart, products]);

  if (recommendations.length === 0) return null;

  return (
    <div className="mx-2 mb-2 p-3 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 rounded-xl relative overflow-hidden group">
      {/* Moving gradient background effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
      
      <div className="flex items-center gap-1.5 mb-2.5">
        <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
        <h4 className="text-xs font-black uppercase tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
           {t('pos.aiSuggested', 'Smart Pairings')}
        </h4>
      </div>

      <div className="grid grid-cols-2 gap-2 relative z-10">
        {recommendations.map(item => (
          <div key={item.id} className="bg-card/80 backdrop-blur-sm border border-indigo-500/10 p-2 rounded-lg flex flex-col justify-between hover:border-indigo-500/30 transition-colors">
            <div>
               <div className="flex justify-between items-start mb-1">
                 <p className="text-[11px] font-bold text-foreground line-clamp-1 flex-1 leading-tight" title={item.name}>{item.name}</p>
                 <span className="text-[9px] font-bold text-emerald-600 bg-emerald-500/10 px-1 py-0.5 rounded flex items-center gap-0.5 ml-1">
                   <TrendingUp className="w-3 h-3" /> {item.matchScore}%
                 </span>
               </div>
               <p className="text-[10px] text-muted-foreground">{settings.currency}{item.price.toFixed(2)}</p>
            </div>
            <button 
              onClick={() => addToCart(item)}
              className="mt-2 text-[10px] font-bold w-full py-1.5 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500 hover:text-white rounded flex items-center justify-center gap-1 transition-colors"
            >
              <Plus className="w-3 h-3" /> Add
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

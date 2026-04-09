import React, { memo, useCallback } from 'react';
import { Search, Package } from 'lucide-react';

// Memoized individual product card — only re-renders when its own product changes
const ProductCard = memo(function ProductCard({ product, onAdd, currency, leftLabel }) {
  return (
    <button 
      onClick={() => onAdd(product)}
      className="flex flex-col text-left bg-card border border-border rounded-xl p-3 hover:border-primary hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group active:scale-95"
    >
      <div className="w-full h-24 bg-secondary rounded-lg mb-3 flex items-center justify-center text-muted-foreground group-hover:bg-primary/5 transition-colors relative overflow-hidden">
        <Package className="h-10 w-10 opacity-40 group-hover:scale-110 group-hover:text-primary transition-all duration-300 relative z-10" />
        <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm text-[10px] font-mono px-1.5 rounded text-muted-foreground">
          {product.sku}
        </div>
      </div>
      <span className="font-semibold text-sm text-foreground line-clamp-2 leading-tight h-10">{product.name}</span>
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
        <span className="text-primary font-bold text-base">{currency}{product.price.toFixed(2)}</span>
        <span className={`text-xs font-bold px-2 py-1 rounded-md ${product.storeStock > 10 ? 'bg-secondary text-muted-foreground' : 'bg-red-500/10 text-red-500'}`}>
          {product.storeStock} {leftLabel}
        </span>
      </div>
    </button>
  );
});

// Memoized grid — won't re-render when cart changes
const POSProductGrid = memo(function POSProductGrid({
  searchTerm, setSearchTerm,
  selectedCategory, setSelectedCategory,
  categories,
  filteredProducts,
  addToCart,
  searchInputRef,
  t,
  currency
}) {
  return (
    <div className="flex-1 flex flex-col bg-card border border-border rounded-xl shadow-sm overflow-hidden print:hidden">
      
      {/* Search Bar */}
      <div className="p-4 border-b border-border flex gap-4 items-center bg-muted/30">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            ref={searchInputRef}
            type="text" 
            placeholder={t('pos.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-shadow shadow-sm"
            autoFocus
          />
        </div>
        <div className="hidden sm:flex items-center gap-3 text-xs text-muted-foreground px-4 py-2 bg-secondary rounded-lg border border-border">
          <span className="flex items-center gap-1"><kbd className="bg-background border px-1.5 rounded text-[10px]">F9</kbd> Pay</span>
          <span className="flex items-center gap-1"><kbd className="bg-background border px-1.5 rounded text-[10px]">F4</kbd> Clear</span>
        </div>
      </div>
      
      {/* Category Chips */}
      <div className="flex gap-2 p-3 overflow-x-auto border-b border-border hide-scrollbar bg-background shadow-sm z-10">
        {categories.map(cat => (
          <button 
            key={cat} 
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all outline-none cursor-pointer active:scale-95 ${
              selectedCategory === cat 
              ? 'bg-primary text-primary-foreground shadow-md' 
              : 'bg-secondary text-secondary-foreground hover:bg-primary/20 focus:bg-primary/20'
            }`}
          >
            {cat === 'All' ? t('inventory.all') : cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 bg-muted/10 items-start content-start">
        {filteredProducts.map(product => (
          <ProductCard 
            key={product.id}
            product={product}
            onAdd={addToCart}
            currency={currency}
            leftLabel={t('common.left')}
          />
        ))}
        {filteredProducts.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center text-muted-foreground py-16 animate-fade-in">
            <Package className="h-16 w-16 mb-4 opacity-20" />
            <p className="text-lg font-medium">{t('pos.noProducts')} "{searchTerm}".</p>
          </div>
        )}
      </div>
    </div>
  );
});

export default POSProductGrid;


import React, { memo } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, Pause, X, User as UserIcon, Tag, MapPin, ReceiptText, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import EmptyState from '../EmptyState';
import AIPosRecommendations from './AIPosRecommendations';

const POSCart = function POSCart({
  cart, setCart,
  heldOrders, restoreOrder, handleHoldOrder,
  dynamicCustomers, selectedCustomer, setSelectedCustomer,
  customers, pointsRedeemed, setPointsRedeemed,
  settings,
  isDelivery, setIsDelivery,
  deliveryAddress, setDeliveryAddress,
  discount, setDiscount,
  subtotal, tax, discountAmount, total,
  amountPaid, setAmountPaid,
  addToCart, updateQty, removeItem, handleCheckout,
  t, products
}) {
  return (
    <div className="flex flex-col w-full lg:w-[420px] bg-card border border-border shadow-2xl rounded-2xl overflow-hidden shrink-0 print:hidden relative h-full max-h-screen">
      
      {/* 1. Header & Customers - Ultra Clean */}
      <div className="bg-muted/30 p-3 border-b border-border shrink-0 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-foreground flex items-center gap-2">
            <span className="bg-primary/10 text-primary p-1.5 rounded-lg">
              <ShoppingCart className="h-5 w-5" />
            </span>
            {t('pos.currentOrder', 'Current Order')}
          </h2>
          {cart.length > 0 && (
            <button 
              onClick={() => { setCart([]); setDiscount(''); }} 
              className="text-xs font-semibold text-destructive hover:bg-destructive/10 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        {/* Big easy-to-tap Customer Dropdown */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
            <UserIcon className="h-4 w-4" />
          </div>
          <select 
            value={selectedCustomer}
            onChange={(e) => {
               setSelectedCustomer(e.target.value);
               setPointsRedeemed(0);
            }}
            className="w-full bg-background border border-border hover:border-primary/50 cursor-pointer rounded-xl pl-10 pr-8 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none shadow-sm transition-colors"
          >
            {dynamicCustomers.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-muted-foreground">
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>

        {/* Loyalty Points Mini-Banner (Only shows if there are points) */}
        {selectedCustomer !== 'Walk-in Customer' && (() => {
           const cust = customers.find(c => c.name === selectedCustomer);
           if (!cust) return null;
           const available = cust.points - pointsRedeemed;
           
           const getTier = (pts) => {
             if (pts >= 300) return { label: t('crm.gold') || 'Gold', icon: '🥇', color: 'text-yellow-600 border-yellow-400' };
             if (pts >= 100) return { label: t('crm.silver') || 'Silver', icon: '🥈', color: 'text-slate-500 border-slate-300' };
             return { label: t('crm.bronze') || 'Bronze', icon: '🥉', color: 'text-amber-700 border-amber-500' };
           };
           const tier = getTier(cust.points || 0);

           return (
             <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-emerald-500/10 to-transparent border-l-2 border-emerald-500 rounded-r-lg text-xs">
               <div className="flex flex-col">
                 <span className="font-bold text-emerald-700 dark:text-emerald-400">⭐ {available} {t('crm.points') || 'Points Available'}</span>
                 <span className={cn("text-[10px] w-max font-bold mt-0.5", tier.color)}>{tier.icon} {tier.label}</span>
               </div>
               {available >= 10 && (
                 <button onClick={() => { setPointsRedeemed(prev => prev + 10); toast.success(`10 Points = ${settings.currency}1 Discount!`); }} className="text-emerald-600 font-bold bg-emerald-500/20 px-2 py-1 rounded hover:bg-emerald-500/30 transition-colors">
                   {t('crm.redeemPoints', 'Redeem Points').replace('{0}', '10').replace('{1}', '1')} (-{settings.currency}1)
                 </button>
               )}
               {pointsRedeemed > 0 && (
                 <span className="font-black text-emerald-600 bg-emerald-500/20 px-2 block ml-2 py-1 rounded">
                   -{settings.currency}{(pointsRedeemed / 10).toFixed(2)}
                 </span>
               )}
             </div>
           );
        })()}
      </div>

      {/* 2. Cart Items - Big Tap Targets */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 bg-background">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center">
             <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4 text-muted-foreground">
               <ReceiptText className="w-8 h-8 opacity-50" />
             </div>
             <p className="text-sm font-medium text-muted-foreground">No items in cart</p>
             <p className="text-xs text-muted-foreground/60 mt-1">Scan or click products to begin</p>
             
             {/* Held Orders quick access here if cart empty */}
             {heldOrders.length > 0 && (
               <div className="mt-8 w-full space-y-2">
                 <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Held Orders</p>
                 {heldOrders.map((order, idx) => (
                    <button key={order.id} onClick={() => restoreOrder(order.id)} className="w-full py-2 bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border border-amber-500/20 rounded-lg text-sm font-bold flex items-center justify-between px-4 transition-colors">
                      <span>Order #{idx + 1}</span>
                      <span>{order.items.length} items</span>
                    </button>
                 ))}
               </div>
             )}
          </div>
        ) : (
          cart.map(item => (
            <div key={item.id} className="flex flex-col p-3 bg-card border border-border shadow-sm rounded-xl">
              <div className="flex justify-between items-start mb-2">
                <div className="pr-4">
                  <h4 className="font-bold text-sm text-foreground line-clamp-1">{item.name}</h4>
                  <span className="text-xs text-muted-foreground font-medium">{settings.currency}{item.price.toFixed(2)} / unit</span>
                </div>
                <button onClick={() => removeItem(item.id)} className="text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 p-1.5 rounded-lg transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                {/* Big quantity stepper */}
                <div className="flex items-center bg-secondary rounded-lg border border-border h-10 w-32">
                  <button onClick={() => updateQty(item.id, -1)} className="flex-1 h-full flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors rounded-l-lg active:scale-95">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 font-bold text-center border-x border-border bg-background h-full flex items-center justify-center">{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} className="flex-1 h-full flex items-center justify-center text-foreground hover:bg-muted transition-colors rounded-r-lg active:scale-95">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                {/* Item Total */}
                <span className="font-black text-base text-foreground bg-primary/5 px-3 py-1.5 rounded-lg border border-primary/10">
                  {settings.currency}{(item.price * item.qty).toFixed(2)}
                </span>
              </div>
            </div>
          ))
        )}
        
        {/* 🔥 AI RECOMMENDATIONS 🔥 */}
        {cart.length > 0 && products && (
          <div className="mt-4 pt-2 border-t border-border/50">
            <AIPosRecommendations 
              cart={cart} 
              products={products} 
              addToCart={addToCart} 
              settings={settings} 
              t={t} 
            />
          </div>
        )}
      </div>

      {/* 3. Totals & Checkout Panel - Zero Clutter */}
      {cart.length > 0 && (
        <div className="bg-card border-t border-border shadow-[0_-15px_30px_-15px_rgba(0,0,0,0.1)] shrink-0 z-20">
          
          {/* Collapsed Options (Discount / Delivery) */}
          <div className="flex divide-x divide-border border-b border-border bg-muted/10">
            <div className="flex-1 p-2">
              <div className="relative">
                <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <input 
                  type="number" min="0" step="0.01" placeholder="Add Discount"
                  value={discount} onChange={(e) => setDiscount(e.target.value)}
                  className="w-full bg-transparent border-none text-xs focus:ring-0 pl-7 py-1 h-8 font-medium placeholder:text-muted-foreground/50"
                />
              </div>
            </div>
            <div className="flex-1 p-2 flex items-center justify-center">
              <label className="flex items-center gap-2 cursor-pointer w-full justify-center">
                <input type="checkbox" checked={isDelivery} onChange={(e) => setIsDelivery(e.target.checked)} className="rounded text-primary focus:ring-primary w-3.5 h-3.5" />
                <span className="text-xs font-semibold text-muted-foreground">Delivery</span>
              </label>
            </div>
          </div>
          
          {isDelivery && (
             <div className="px-3 py-2 bg-amber-500/5 border-b border-border">
                <input 
                  type="text" placeholder="Enter Full Delivery Address..."
                  value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary shadow-sm"
                  autoFocus
                />
             </div>
          )}

          {/* Totals Grid */}
          <div className="px-4 py-3 space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Subtotal</span>
              <span>{settings.currency}{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Tax ({settings.taxRate}%)</span>
              <span>{settings.currency}{tax.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-xs font-bold text-emerald-500">
                <span>Total Discount</span>
                <span>-{settings.currency}{discountAmount.toFixed(2)}</span>
              </div>
            )}
          </div>

          {/* Huge Cash Register Input Area */}
          <div className="px-4 pb-4 space-y-3">
            
            <div className="flex items-center gap-3">
              <div className="flex-1 border border-border rounded-xl bg-background overflow-hidden flex flex-col focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
                <div className="text-[10px] font-bold text-muted-foreground uppercase px-3 pt-1.5 pb-0.5">Amount Given</div>
                <div className="flex items-center px-3 pb-1.5">
                  <span className="text-muted-foreground font-bold mr-1">{settings.currency}</span>
                  <input 
                    type="number" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)}
                    placeholder={total.toFixed(2)}
                    className="w-full bg-transparent border-none p-0 text-xl font-black text-foreground focus:ring-0 outline-none placeholder:text-muted-foreground/30"
                  />
                </div>
              </div>

              {(amountPaid && parseFloat(amountPaid) > total) ? (
                 <div className="flex-1 bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-1.5 flex flex-col justify-center items-end">
                   <span className="text-[10px] font-bold text-amber-600/70 dark:text-amber-400/70 uppercase">Change Due</span>
                   <span className="text-lg font-black text-amber-600 dark:text-amber-400">{settings.currency}{(parseFloat(amountPaid) - total).toFixed(2)}</span>
                 </div>
              ) : (
                <div className="flex-1 border border-transparent flex flex-col justify-center items-end px-3">
                   <span className="text-[10px] font-bold text-muted-foreground/50 uppercase">Balance</span>
                   <span className="text-lg font-black text-muted-foreground/30">{settings.currency}0.00</span>
                 </div>
              )}
            </div>

            {/* Tap-friendly Quick Cash */}
            <div className="flex gap-1.5">
              {[10, 20, 50, 100].map(amt => (
                <button key={amt} onClick={() => setAmountPaid(prev => ((parseFloat(prev) || 0) + amt).toFixed(2))} className="flex-1 bg-muted/50 hover:bg-muted border border-border rounded-lg py-2.5 text-sm font-bold text-foreground transition-colors active:scale-95">
                  +{amt}
                </button>
              ))}
              <button onClick={() => setAmountPaid(total.toFixed(2))} className="flex-[1.5] bg-primary/10 hover:bg-primary/20 border border-primary/20 rounded-lg py-2.5 text-sm font-black text-primary transition-colors active:scale-95">
                Exact
              </button>
            </div>

            {/* Giant Action Row */}
            <div className="flex gap-2 pt-2">
              <button onClick={handleHoldOrder} className="flex flex-col items-center justify-center px-4 py-3 bg-secondary border border-border rounded-xl text-muted-foreground font-bold text-xs hover:bg-secondary/70 active:scale-95 transition-all">
                <Pause className="w-5 h-5 mb-1" /> HOLD
              </button>
              
              <button onClick={handleCheckout} className="flex-1 bg-primary text-primary-foreground rounded-xl flex items-center justify-between px-6 py-3 shadow-lg hover:shadow-primary/30 hover:bg-primary-hover active:scale-[0.98] transition-all group overflow-hidden relative">
                 {/* Shine animation */}
                 <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shimmer_1.5s_infinite]" />
                 
                 <div className="flex flex-col items-start z-10">
                   <span className="text-xs font-bold text-primary-foreground/80 uppercase tracking-widest leading-none mb-1">Charge</span>
                   <span className="flex items-center gap-2">
                     <CreditCard className="w-5 h-5" />
                     <span className="text-xl font-black">{settings.currency}{total.toFixed(2)}</span>
                   </span>
                 </div>
                 
                 <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center z-10">
                   <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary-foreground"><path d="M6.1584 3.13508C6.35985 2.95662 6.6673 2.97505 6.84576 3.1765L10.3458 7.1765C10.5015 7.35222 10.5015 7.61868 10.3458 7.7944L6.84576 11.7944C6.6673 11.9959 6.35985 12.0143 6.1584 11.8359C5.95696 11.6574 5.93853 11.35 6.11698 11.1485L9.18698 7.68545L6.11698 4.22238C5.93853 4.02093 5.95696 3.71348 6.1584 3.53502L6.1584 3.13508Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                 </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>  );
}

export default React.memo(POSCart);

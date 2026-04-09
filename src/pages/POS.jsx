import React from 'react';
import ReceiptModal from '../components/pos/ReceiptModal';
import POSProductGrid from '../components/pos/POSProductGrid';
import POSCart from '../components/pos/POSCart';
import { usePOSLogic } from '../hooks/usePOSLogic';

export default function POS() {
  const { state, derived, methods, refs, ctx } = usePOSLogic();
  
  const {
    cart, setCart,
    searchTerm, setSearchTerm,
    selectedCategory, setSelectedCategory,
    heldOrders,
    selectedCustomer, setSelectedCustomer,
    discount, setDiscount,
    amountPaid, setAmountPaid,
    pointsRedeemed, setPointsRedeemed,
    showReceipt, setShowReceipt,
    lastOrder,
    isDelivery, setIsDelivery,
    deliveryAddress, setDeliveryAddress
  } = state;

  const { dynamicCustomers, categories, filteredProducts, subtotal, tax, discountAmount, total } = derived;
  const { addToCart, updateQty, removeItem, handleHoldOrder, restoreOrder, handleCheckout, printReceipt, shareViaWhatsApp } = methods;
  const { searchInputRef } = refs;
  const { settings, t, customers, products } = ctx;

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-8rem)] gap-6 animate-page-enter">
      <POSProductGrid
        searchTerm={searchTerm} setSearchTerm={setSearchTerm}
        selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory}
        categories={categories}
        filteredProducts={filteredProducts}
        addToCart={addToCart}
        searchInputRef={searchInputRef}
        currency={settings.currency}
        t={t}
      />

      <POSCart
        cart={cart} setCart={setCart}
        heldOrders={heldOrders} restoreOrder={restoreOrder} handleHoldOrder={handleHoldOrder}
        dynamicCustomers={dynamicCustomers} selectedCustomer={selectedCustomer} setSelectedCustomer={setSelectedCustomer}
        customers={customers} pointsRedeemed={pointsRedeemed} setPointsRedeemed={setPointsRedeemed}
        settings={settings} products={products}
        isDelivery={isDelivery} setIsDelivery={setIsDelivery}
        deliveryAddress={deliveryAddress} setDeliveryAddress={setDeliveryAddress}
        discount={discount} setDiscount={setDiscount}
        subtotal={subtotal} tax={tax} discountAmount={discountAmount} total={total}
        amountPaid={amountPaid} setAmountPaid={setAmountPaid}
        addToCart={addToCart} updateQty={updateQty} removeItem={removeItem} handleCheckout={handleCheckout}
        t={t}
      />

      {/* ---------------- RECEIPT MODAL (PRINT OPTIMIZED) ---------------- */}
      <ReceiptModal 
        showReceipt={showReceipt} 
        setShowReceipt={setShowReceipt} 
        lastOrder={lastOrder} 
        settings={settings} 
        shareViaWhatsApp={shareViaWhatsApp} 
        printReceipt={printReceipt} 
      />
    </div>
  );
}

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useInventory } from '../context/InventoryContext';
import { useCustomers } from '../context/CustomersContext';
import { useInvoices } from '../context/InvoicesContext';
import { useDelivery } from '../context/DeliveryContext';
import { useNotifications } from '../context/NotificationContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import toast from 'react-hot-toast';

export function usePOSLogic() {
  const { products, updateProduct } = useInventory();
  const { customers, updateCustomer } = useCustomers();
  const { addInvoice } = useInvoices();
  const { addDelivery } = useDelivery();
  const { addNotification } = useNotifications();
  const { addLog } = useAudit();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { t } = useLanguage();

  const dynamicCustomers = useMemo(() => ['Walk-in Customer', ...customers.filter(c => c.status === 'Active').map(c => c.name)], [customers]);

  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [heldOrders, setHeldOrders] = useState([]);
  
  const [selectedCustomer, setSelectedCustomer] = useState(dynamicCustomers[0]);
  const [discount, setDiscount] = useState('');
  const [amountPaid, setAmountPaid] = useState('');
  const [pointsRedeemed, setPointsRedeemed] = useState(0);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  
  const [isDelivery, setIsDelivery] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');

  const searchInputRef = useRef(null);
  const barcodeBuffer = useRef('');
  const barcodeTimeout = useRef(null);

  const categories = useMemo(
    () => ['All', ...new Set(products.map(p => p.category))],
    [products]
  );

  const filteredProducts = useMemo(() => products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku === searchTerm;
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory && p.storeStock > 0;
  }), [products, searchTerm, selectedCategory]);

  const addToCart = useCallback((product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        const newQty = existing.qty + 1;
        if(newQty > product.storeStock) { toast.error('Not enough store stock'); return prev; }
        return prev.map(item => item.id === product.id ? { ...item, qty: newQty } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' && e.target.type === 'number') return;
      
      if (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA' && e.key.length === 1) {
        barcodeBuffer.current += e.key;
        clearTimeout(barcodeTimeout.current);
        barcodeTimeout.current = setTimeout(() => { barcodeBuffer.current = ''; }, 50);
      } else if (e.key === 'Enter' && barcodeBuffer.current.length >= 3) {
        e.preventDefault();
        const scannedCode = barcodeBuffer.current;
        barcodeBuffer.current = '';
        
        const product = products.find(p => p.sku.toLowerCase() === scannedCode.toLowerCase() || p.id === scannedCode);
        if (product) {
          if (product.storeStock > 0) {
            addToCart(product);
            toast.success(`${product.name} added`, { icon: '📦', duration: 1500 });
          } else {
            toast.error(`${product.name} is out of stock!`, { icon: '❌' });
          }
        } else {
          toast.error(`Product not found: ${scannedCode}`);
        }
      }

      if ((e.ctrlKey && e.key === 'f') || e.key === 'Dead' || e.key === '/') {
        if(e.target.tagName !== 'INPUT') {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      }
      if (e.key === 'F9' || (e.ctrlKey && e.key === 'Enter')) {
        e.preventDefault();
        if (cart.length > 0) handleCheckout();
      }
      if (e.key === 'F4' || e.key === 'Escape') {
        e.preventDefault();
        if (cart.length > 0) {
          setCart([]);
          setDiscount('');
          setAmountPaid('');
          setPointsRedeemed(0);
          setSelectedCustomer(dynamicCustomers[0]);
          toast('Cart cleared', { icon: '🧹' });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(barcodeTimeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart, discount, selectedCustomer, products, addToCart]);

  const updateQty = useCallback((id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return (newQty > 0 && newQty <= item.storeStock) ? { ...item, qty: newQty } : item;
      }
      return item;
    }));
  }, []);

  const removeItem = useCallback((id) => setCart(prev => prev.filter(item => item.id !== id)), []);
  
  const handleHoldOrder = useCallback(() => {
    if (cart.length === 0) return;
    setHeldOrders([...heldOrders, { id: Date.now(), items: cart, customer: selectedCustomer, discount, pointsRedeemed }]);
    setCart([]);
    setDiscount('');
    setPointsRedeemed(0);
    setSelectedCustomer(dynamicCustomers[0]);
    toast.success(t('pos.hold') + '...', { icon: '⏸️' });
  }, [cart, discount, heldOrders, pointsRedeemed, selectedCustomer, dynamicCustomers, t]);

  const restoreOrder = useCallback((orderId) => {
    const order = heldOrders.find(o => o.id === orderId);
    if (order) {
      if (cart.length > 0) {
        setHeldOrders(prev => [...prev.filter(o => o.id !== orderId), { id: Date.now(), items: cart, customer: selectedCustomer, discount, pointsRedeemed }]);
      } else {
        setHeldOrders(prev => prev.filter(o => o.id !== orderId));
      }
      setCart(order.items);
      setSelectedCustomer(order.customer);
      setDiscount(order.discount);
      setPointsRedeemed(order.pointsRedeemed || 0);
      toast.success('Order restored');
    }
  }, [cart, heldOrders, selectedCustomer, discount, pointsRedeemed]);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const tax = subtotal * (settings.taxRate / 100); 
  const discountAmount = (parseFloat(discount) || 0) + (pointsRedeemed / 10);
  const total = Math.max(0, subtotal + tax - discountAmount);

  const handleCheckout = () => {
    if (isDelivery && !deliveryAddress.trim()) {
      toast.error('Please enter a delivery address', { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' }});
      return;
    }
    if (amountPaid && parseFloat(amountPaid) < total) {
      toast.error(t('pos.insufficientFunds') || 'Amount paid is less than total', { icon: '⚠️' });
      return;
    }

    const orderId = `ORD-${Date.now().toString().slice(-6)}`;
    const invoiceTimestamp = new Date().toISOString();
    const eInvoiceData = {
      sellerName: settings.storeName,
      vatNumber: settings.vatNumber || '',
      timestamp: invoiceTimestamp,
      totalWithVat: total,
      vatAmount: tax,
      standard: settings.eInvoiceStandard || 'ETA',
    };
    setLastOrder({
      id: orderId,
      items: [...cart],
      customer: selectedCustomer,
      subtotal,
      tax,
      discount: discountAmount,
      total,
      amountPaid: parseFloat(amountPaid) || total,
      changeDue: parseFloat(amountPaid) > total ? parseFloat(amountPaid) - total : 0,
      date: new Date().toLocaleString(),
      timestamp: invoiceTimestamp,
      isDelivery,
      deliveryAddress,
      eInvoice: eInvoiceData,
    });
    
    cart.forEach(item => {
       const newStock = item.storeStock - item.qty;
       updateProduct(item.id, { storeStock: newStock });
       if (newStock <= 10) {
          addNotification({
              title: 'Low Stock Alert 🔴',
              message: `${item.name} stock has dropped to ${newStock} units. Please restock soon.`,
              type: 'warning'
          });
       }
    });

    if (selectedCustomer !== 'Walk-in Customer') {
       const custObj = customers.find(c => c.name === selectedCustomer);
       if (custObj) {
          const earned = Math.floor(total / 10);
          updateCustomer(custObj.id, {
             points: (custObj.points || 0) + earned - pointsRedeemed,
             totalSpent: custObj.totalSpent + total,
             totalPurchases: custObj.totalPurchases + 1
          });
          toast.success(`Customer earned ${earned} loyalty points!`, { icon: '⭐' });
       }
    }

    const newInvoice = {
      id: 'INV-' + Date.now().toString(36),
      number: orderId,
      customer: selectedCustomer,
      date: new Date().toISOString().split('T')[0],
      dueDate: 'Paid via POS',
      items: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
      status: 'Paid',
      total: total,
      tax: tax,
      timestamp: invoiceTimestamp,
      eInvoice: eInvoiceData,
    };
    addInvoice(newInvoice);

    if (isDelivery) {
       addDelivery({
         orderId: orderId,
         customer: selectedCustomer,
         address: deliveryAddress,
         driverId: null,
         status: 'Pending',
         date: new Date().toISOString()
       });
       addLog('POS Delivery Request', user?.name || 'Unknown', user?.role || 'user', `Requested delivery for order ${orderId}`);
    } else {
       addLog('POS Sale', user?.name || 'Unknown', user?.role || 'user', `Completed POS sale ${orderId} for $${total.toFixed(2)}`);
    }

    setShowReceipt(true);
    setCart([]);
    setDiscount('');
    setAmountPaid('');
    setPointsRedeemed(0);
    setDeliveryAddress('');
    setIsDelivery(false);
    setSelectedCustomer(dynamicCustomers[0]);
    toast.success(t('pos.paymentSuccess', 'Payment Successful'), { style: { borderRadius: '10px', background: 'var(--color-card)', color: 'var(--color-foreground)', border: '1px solid var(--border)' }});
  };

  const printReceipt = () => window.print();

  const shareViaWhatsApp = () => {
    if (!lastOrder) return;
    const text = `🧾 *${settings.storeName}*\n\n*Order:* #${lastOrder.id}\n*Total:* ${settings.currency}${lastOrder.total.toFixed(2)}\n\nThank you for shopping with us!`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return {
    state: {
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
      deliveryAddress, setDeliveryAddress,
    },
    derived: {
      dynamicCustomers,
      categories,
      filteredProducts,
      subtotal,
      tax,
      discountAmount,
      total,
    },
    methods: {
      addToCart,
      updateQty,
      removeItem,
      handleHoldOrder,
      restoreOrder,
      handleCheckout,
      printReceipt,
      shareViaWhatsApp,
    },
    refs: {
      searchInputRef
    },
    ctx: {
      settings,
      t,
      customers,
      products
    }
  };
}

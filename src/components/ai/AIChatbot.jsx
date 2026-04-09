import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Brain, User, MinusSquare } from 'lucide-react';
import { cn } from '../Sidebar';
import { useSettings } from '../../context/SettingsContext';
import { useLanguage } from '../../context/LanguageContext';
import { useInventory } from '../../context/InventoryContext';
import { useCustomers } from '../../context/CustomersContext';
import { useInvoices } from '../../context/InvoicesContext';

export default function AIChatbot() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: t('chat.welcome') || 'Hello! I am your smart assistant.', sender: 'bot' }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  
  const { settings } = useSettings();
  const apiKey = settings?.geminiApiKey;

  // Real-time system data
  const { products } = useInventory();
  const { customers } = useCustomers();
  const { invoices } = useInvoices();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userText = input;
    const userMsg = { id: Date.now(), text: userText, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    if (!apiKey) {
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          id: Date.now() + 1, 
          text: t('chat.apiKeyMissing') || 'Please add API key in settings.', 
          sender: 'bot' 
        }]);
        setIsTyping(false);
      }, 1000);
      return;
    }

    try {
      const chatHistory = messages
        .filter(m => m.id !== 1) // Skip the first default text
        .map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          parts: [{ text: m.text }]
        }));

      const contents = [
        ...chatHistory,
        { role: 'user', parts: [{ text: userText }] }
      ];

      const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
      const lowStockCount = products.filter(p => (p.storeStock + p.warehouseStock) < 10).length;
      
      const systemPrompt = `أنت المساعد التنفيذي الذكي لنظام (Smart ERP). 
مهمتك إجابة أسئلة المدير بدقة واحترافية وبشكل مقتضب جداً.
إليك بيانات النظام الحية الآن (استخدمها للإجابة عن أسئلة المدير ولا تسردها إلا إذا طلبها):
- إجمالي المنتجات في المخزون: ${products.length} منتج.
- عدد المنتجات التي أوشكت على النفاد (خطر): ${lowStockCount} منتجات.
- عدد العملاء المسجلين: ${customers.length} عملاء.
- عدد فواتير المبيعات: ${invoices.length} فاتورة.
- إجمالي المبيعات (الإيرادات): $${totalRevenue.toFixed(2)}.

أجب باللغة العربية، وكن احترافياً وواثقاً كخبير مالي وإداري. تجنب الأجوبة الطويلة ومرحباً بأي استفسار.`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents: contents
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || "Failed");
      }

      const botText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Error occurred";
      
      setMessages(prev => [...prev, { id: Date.now() + 1, text: botText, sender: 'bot' }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now() + 1, text: (t('chat.error') || 'Error: ') + error.message, sender: 'bot' }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => { setIsOpen(true); setIsMinimized(false); }}
        className="fixed bottom-6 ltr:right-6 rtl:left-6 z-50 p-4 bg-primary text-primary-foreground rounded-full shadow-[0_0_20px_rgba(var(--color-primary),0.4)] hover:shadow-[0_0_30px_rgba(var(--color-primary),0.6)] hover:scale-105 transition-all outline-none focus:ring-4 focus:ring-primary/30"
      >
        <MessageSquare size={26} />
      </button>
    );
  }

  return (
    <div className={cn(
      "fixed z-50 ltr:right-6 rtl:left-6 transition-all duration-300 ease-in-out bg-card border border-border flex flex-col shadow-2xl overflow-hidden",
      isMinimized ? "bottom-6 w-72 h-14 rounded-xl" : "bottom-6 w-80 sm:w-[420px] h-[550px] rounded-2xl"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 bg-gradient-to-r from-primary to-primary-hover text-primary-foreground cursor-pointer shadow-sm" onClick={() => setIsMinimized(!isMinimized)}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-background/20 rounded-lg backdrop-blur-sm">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm leading-none flex items-center gap-1.5">
              {t('chat.title')}
              {apiKey && <span className="bg-emerald-500/20 text-emerald-100 text-[9px] px-1.5 py-0.5 rounded-full border border-emerald-500/30">Gemini</span>}
            </h3>
            {!isMinimized && <span className="text-[10px] text-primary-foreground/80 mt-1 block">{t('chat.connected')}</span>}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="p-1 hover:bg-background/20 rounded transition-colors">
            <MinusSquare className="h-4 w-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="p-1 hover:bg-background/20 hover:text-red-200 rounded transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-secondary/30">
            {messages.map(msg => (
              <div key={msg.id} className={cn("flex gap-2 max-w-[85%]", msg.sender === 'user' ? "ltr:ml-auto rtl:mr-auto flex-row-reverse" : "ltr:mr-auto rtl:ml-auto")}>
                <div className={cn("flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center shadow-sm", msg.sender === 'user' ? "bg-card border border-border text-foreground" : "bg-primary text-primary-foreground")}>
                  {msg.sender === 'user' ? <User size={16} /> : <Brain size={16} />}
                </div>
                <div 
                  className={cn("p-3 rounded-2xl text-[13px] leading-relaxed shadow-sm whitespace-pre-wrap", msg.sender === 'user' ? "bg-primary text-primary-foreground rounded-tr-sm rtl:rounded-tl-sm flex-row-reverse" : "bg-card border border-border text-foreground rounded-tl-sm rtl:rounded-tr-sm")}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-2 max-w-[85%]">
                <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
                  <Brain size={16} />
                </div>
                <div className="p-3 bg-card border border-border rounded-2xl rounded-tl-sm flex items-center gap-1.5 shadow-sm">
                  <div className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 bg-card border-t border-border flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('chat.placeholder')}
              disabled={isTyping}
              className="flex-1 px-3 py-2 bg-secondary border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary text-sm transition-shadow disabled:opacity-60"
            />
            <button type="submit" disabled={!input.trim() || isTyping} className="p-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover shadow-sm transition-all disabled:opacity-50 active:scale-95">
              <Send className="h-4 w-4 rtl:rotate-180" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}

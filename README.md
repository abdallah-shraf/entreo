# 🏢 Smart Enterprise ERP System

نظام تخطيط موارد المؤسسات (ERP) الذكي والمتكامل، مبني باستخدام **React.js** و **Context API**. يتميز هذا النظام بترابط كامل (100% Interconnected) بين جميع الأقسام، مما يجعله بيئة عمل مؤسسية متقدمة.

---

## 🗺️ خريطة النظام (System Architecture Map)

تعتمد البنية التحتية للنظام على دمج مجموعة من الـ **Context Providers** التي تعمل معاً كمركز للبيانات (Global State).

```mermaid
graph TD
    App[App.js - Global Container]
    App --> Settings[SettingsContext]
    App --> Auth[AuthContext]
    App --> Finance[FinanceContext]
    App --> Inventory[InventoryContext]
    App --> HR[HRContext]
    App --> CRM[CustomersContext]
    App --> Invoices[InvoicesContext]
    App --> Orders[DeliveryContext]
    App --> Audit[AuditContext]
    App --> Notifications[NotificationContext]
    
    %% Interactions
    POS((نقطة البيع - POS))
    FinanceHub((المالية - Finance))
    ReportsHub((التقارير - Reports))
    
    POS -.->|يخصم من المخزون| Inventory
    POS -.->|يسجل الفاتورة| Invoices
    POS -.->|يكافئ العميل بنقاط| CRM
    POS -.->|يقرأ الضريبة والعملة| Settings
    POS -.->|إرسال طلبات الشحن| Orders
    POS -.->|إنذار نقص المخزون| Notifications
    
    FinanceHub -.->|يقرأ الإيرادات والمبيعات| Invoices
    FinanceHub -.->|يحسب المصروفات وخصومات الغياب| HR
    
    ReportsHub -.->|قراءة ومراقبة كافة البيانات الحية| FinanceHub
    ReportsHub -.->|حساب المبيعات وإيرادات المنتجات| Invoices
```

---

## 🧩 الوحدات الأساسية والترابط (Core Modules & Logic)

### 1. 🌐 إعدادات النظام العالمية (Settings Hub)
* **المسؤولية:** التحكم في العملة الحالية (Currency)، الضرائب (Tax Rates)، بيانات الشركة المطبوعة على الفاتورة.
* **الترابط:** يتم سحب العملة والضريبة بشكل لحظي في جميع أنظمة البيع والتقارير المالية.

### 2. 🛒 نقطة البيع (POS & Checkout)
* **المسؤولية:** إدارة المبيعات المباشرة.
* **الترابط:** 
  * يرسل الفواتير لـ `InvoicesContext`.
  * يسحب المخزون من `InventoryContext`.
  * إذا طلب العميل دليفرى، يصدر أمراً تلقائياً لـ `DeliveryContext`.

### 3. 👥 نظام إدارة ولاء العملاء (CRM Loyalty)
* **المسؤولية:** إدارة العملاء وبرنامج النقاط.
* **الترابط:** عند إتمام أي عملية بيع في الـ POS، يكتسب العميل نقاطاً (1 نقطة لكل 10 وحدات). ويمكنه في العمليات القادمة استبدال هذه النقاط (Redeem) لدفع جزء من الفاتورة.

### 4. 🧑‍💼 الموارد البشرية والرواتب الذكية (HR & Smart Payroll)
* **المسؤولية:** تسجيل بيانات الموظفين، إدارة أيام الغياب (Absences)، وتتبع الحضور.
* **الترابط:** يتم خصم الغياب آلياً من المرتب الأساسي، مما ينعكس فوراً كـ "مصروفات رواتب" (Payroll) مخفضة في شاشة الإدارة المالية.

### 5. 💰 الإدارة المالية (Enterprise Finance)
* **المسؤولية:** تتبع كافة الإيرادات وتجميع المصروفات من جميع الأقسام وحساب **الربح الصافي (Net Profit)** لحظياً.
* **الترابط:** تتواصل بصفتها "المظلة" التي تقرأ إيرادات الفواتير `Invoices` وتقرأ رواتب الموظفين من `HR` بصفتها مصروفات.

### 6. 📦 إدارة المخزون والمشتريات (Inventory)
* **المسؤولية:** متابعة المنتجات والتنبيهات عند نقص المخزون.
* **الترابط:** تقوم بإصدار إشعار (Low Stock Alert 🔴) فوراً عبر `NotificationContext` عندما يصل مخزون أي منتج لحد النفاذ أثناء عملية البيع.

### 7. 📊 التقارير التحليلية المتقدمة (Reports Hub)
* **المسؤولية:** لوحة تحكم ذكية وصورية تعرض صحة مسار العمل.
* **الترابط:** تسحب بيانات المبيعات الحية، أرباح المنتجات، والرواتب لبناء رسوم بيانية ديناميكية كاملة تتبدل باختلاف حركة الـ POS.

---

## 🛠️ التكنولوجيا المستخدمة (Tech Stack)
* **Frontend:** React.js, Tailwind CSS
* **Icons & Animation:** Lucide React, CSS Animations
* **Charts:** Recharts
* **State Management:** React Context API + LocalStorage Persistent Hooks

---

## 🚀 كيفية التشغيل (Getting Started)

لتشغيل هذا المشروع على بيئتك المحلية، اتبع الخطوات التالية:

1. **استنساخ المستودع (Clone the repository):**
   ```bash
   git clone <repository_url>
   cd ERPSYSTEM
   ```

2. **تثبيت الحزم البرمجية (Install dependencies):**
   ```bash
   npm install
   ```

3. **تشغيل النظام (Run the app):**
   ```bash
   npm run dev
   ```

---

## 🔮 خارطة الطريق المستقبلية (Future Roadmap)

بما أن النظام أثبت نجاحاً كبيراً كنواة Frontend تفاعلية بالكامل، فهذه هي أفضل الترقيات القادمة:

- [ ] **الترقية السحابية (Backend & Database):** استبدال الـ LocalStorage بربط حقيقي مع قاعدة بيانات (مثل Supabase, Firebase, أو Node/PostgreSQL).
- [ ] **نظام صلاحيات متقدم (RBAC):** تحديد قفل صفحات معينة (مثل المالية و HR) لغير الـ Admin، وترك الـ POS للكاشير فقط.
- [ ] **تصدير لـ PDF (PDF Generation):** إمكانية استخراج فواتير المشتريات وميزانية الشركة الشهرية في صورة ملفات PDF رسمية قابلة للطباعة عبر `jspdf`.
- [ ] **تعدد الفروع (Multi-branch Support):** فصل المخازن وحسابات الـ POS بحيث يدعم النظام شركات لها أكثر من فرع (مثل فرع القاهرة وفرع الإسكندرية).
- [ ] **ماسنجر داخلي للموظفين (Internal Chat):** إضافة ودجت شات صغير أسفل يمين الشاشة لسهولة تواصل الإدارة مع الكاشير أو موظفي المخازن بدلاً من تطبيقات خارجية.

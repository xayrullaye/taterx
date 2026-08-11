# Stripe To'lov Tizimini Sozlash 💳

## Maqsad: Mijozlar to'lov qilganda sizning kartangizga pul tushishi

---

## ✅ Qadam 1: Stripe Account Oching

### A. Ro'yxatdan O'tish
1. **https://dashboard.stripe.com/register** ga o'ting
2. Email va parol kiriting
3. Country: O'zbekiston yoki qo'llab-quvvatlanadigan davlatni tanlang
4. Business type: Individual yoki Company
5. Email ni tasdiqlang

### B. Account Ma'lumotlari
1. Dashboard'ga kiring
2. "Activate your account" tugmasini bosing
3. Kerakli ma'lumotlarni kiriting:
   - Ism-familiya
   - Tug'ilgan sana
   - Manzil
   - Telefon

---

## ✅ Qadam 2: Bank / Karta Ma'lumotlarini Ulang

### Pul Qabul Qilish Uchun:

1. **Settings > Payouts** ga o'ting
2. "Add bank account" yoki "Add debit card" bosing
3. Ma'lumotlarni kiriting:
   - Karta raqami (16 raqam)
   - Amal qilish muddati
   - CVV kodi
   - Yoki bank account (IBAN/SWIFT)

4. Stripe 2-3 kun ichida kichik summa yuboradi (tasdiqlash uchun)
5. Summani ko'rib, Stripe'da tasdiqlang

---

## ✅ Qadam 3: API Keys ni Oling

### Test Keys (Sinov uchun):

1. **Developers > API keys** ga o'ting
2. "Test mode" yonida toggle active bo'lsin
3. Ikkita key ko'rsatiladi:

```
Publishable key: pk_test_51H1j2k3l4m5n6o7p8q9r0s...
Secret key: sk_test_51H1j2k3l4m5n6o7p8q9r0s...
```

4. "Reveal test key" bosib, Secret key ni ko'ring
5. Ikkala key ni ham copy qiling

---

## ✅ Qadam 4: TATErx Saytiga Qo'ying

### A. .env Faylini Yangilang

`C:\Users\user\Desktop\TATE\.env` faylini oching:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB (hozircha demo mode)
MONGODB_URI=mongodb://localhost:27017/taterx

# JWT Secret
JWT_SECRET=taterx-super-secret-jwt-key-2024

# ⚡ STRIPE KEYS - O'ZGARTIRING!
STRIPE_SECRET_KEY=sk_test_SIZNING_SECRET_KEY
STRIPE_PUBLISHABLE_KEY=pk_test_SIZNING_PUBLISHABLE_KEY

# Admin
ADMIN_EMAIL=admin@taterx.com
ADMIN_PASSWORD=Admin@123456

# Frontend URL
FRONTEND_URL=http://localhost:5000
```

### B. checkout.js Faylini Yangilang

`C:\Users\user\Desktop\TATE\public\js\checkout.js` faylining 16-qatorini oching:

```javascript
const stripeKey = 'pk_test_SIZNING_PUBLISHABLE_KEY'; // Bu yerga pk_test_... ni qo'ying
```

---

## ✅ Qadam 5: Serverni Qayta Ishga Tushiring

Terminal'da:
```cmd
Ctrl+C  (server to'xtatish)
node server.js  (qayta ishga tushirish)
```

---

## ✅ Qadam 6: Test Qiling

### Test Card Bilan:

1. Brauzerda: **http://localhost:5000/checkout** ga o'ting
2. Karta ma'lumotlarini kiriting:
   - **Karta:** 4242 4242 4242 4242
   - **Sana:** 12/25 (kelajakdagi istalgan sana)
   - **CVC:** 123
   - **ZIP:** 12345

3. "Complete Payment" bosing
4. Stripe Dashboard'da "Payments" bo'limida ko'ring

---

## 💰 Pul Qanday Tushadi?

### Test Mode (Hozir):
- ❌ Haqiqiy pul tushMAYDI
- ✅ Test qilish uchun
- ✅ Dastur to'g'ri ishlashini tekshirish

### Live Mode (Keyinchalik):

**Live Mode'ga O'tish:**
1. Stripe'da "Activate account" tugmasini bosing
2. Hujjatlar yuklang (passport, biznes guvohnoma)
3. Stripe tasdiqlagandan keyin (1-7 kun)
4. Developers > API keys > "Live mode" toggle on
5. Live keys ni copy qiling (sk_live_... va pk_live_...)
6. .env va checkout.js da Test keys o'rniga Live keys qo'ying

**Pul Tushishi:**
- Mijoz to'lov qiladi: $99
- Stripe commission: $3.16 (2.9% + $0.30)
- Sizga qoladi: $95.84
- Payout: 2-7 kun ichida kartangizga tushadi

---

## 📊 To'lovlarni Kuzatish

### Stripe Dashboard:

1. **Payments** - Barcha to'lovlar
2. **Balance** - Hisobingizdagi pul
3. **Payouts** - Kartangizga o'tkazilganlar
4. **Customers** - Mijozlar ro'yxati

---

## ⚠️ Muhim Eslatmalar

### Test Mode vs Live Mode:

| Feature | Test Mode | Live Mode |
|---------|-----------|-----------|
| Pul | Haqiqiy emas | Haqiqiy pul |
| Kartalar | Test kartalar | Haqiqiy kartalar |
| Payout | Yo'q | Ha, kartangizga |
| Tekshirish | Ha | Yo'q, production |

### Xavfsizlik:

1. ❌ Secret key ni hech qachon GitHub'ga yuklashMANG
2. ❌ Secret key ni frontend'da ishlatMANG
3. ✅ .gitignore da .env fayl bo'lsin
4. ✅ Faqat backend'da Secret key ishlatiladi

---

## 🚀 Keyingi Qadamlar

### 1. Test Mode'da Sinab Ko'ring:
- Barcha funksiyalarni test qiling
- To'lovlar ishlayotganini tekshiring
- Dashboard'da ma'lumotlarni ko'ring

### 2. Live Mode'ga Tayyorlan:
- Account activation'ni boshlang
- Kerakli hujjatlarni tayyorlang
- Bank/karta ma'lumotlarini tasdiqlang

### 3. Live Mode'ga O'ting:
- Live keys ni oling
- Kodda almashtiring
- Test qiling (kichik summa bilan)
- Keyin to'liq ishga tushiring

---

## ❓ Savol-Javoblar

**Q: Stripe O'zbekistonda ishlaydimi?**
A: Ha, lekin xalqaro karta/bank kerak bo'lishi mumkin. Yoki Payoneer orqali.

**Q: Qancha commission oladi?**
A: 2.9% + $0.30 har bir to'lovdan.

**Q: Pul qachon tushadi?**
A: 2-7 kun ichida avtomatik (birinchi to'lovdan keyin 7 kun).

**Q: Test va Live keys farqi?**
A: Test - sinov uchun, Live - haqiqiy pul uchun.

**Q: Mijoz qaytarish so'rasa?**
A: Stripe Dashboard > Payments > Refund tugmasi.

---

## 📞 Yordam

**Stripe Documentation:**
- https://stripe.com/docs

**Stripe Support:**
- Dashboard > Help > Contact support

**TATErx Texnik Muammo:**
- Terminal output'ni tekshiring
- Browser console (F12)
- .env faylda keys to'g'riligini tekshiring

---

**Omad! Saytingiz orqali pul ishlashingiz mumkin! 💰🚀**

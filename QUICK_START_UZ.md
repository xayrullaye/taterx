# TATErx - Tezkor Boshlash 🚀

## ✅ Server ishlayapti!

**Brauzerda oching:** http://localhost:5000

## 📝 Nima qilish kerak:

### 1️⃣ MongoDB ni ulash (Ma'lumotlar saqlash uchun)

**A. Bepul Cloud versiya (Tavsiya etiladi):**

1. https://www.mongodb.com/cloud/atlas/register ga o'ting
2. Ro'yxatdan o'ting (bepul)
3. "Create a cluster" bosing (M0 Free tier)
4. "Connect" tugmasini bosing
5. "Connect your application" tanlang
6. Connection string ni ko'chiring (misol: `mongodb+srv://username:password@...`)
7. `.env` faylini oching va yangilang:
   ```
   MONGODB_URI=sizning_connection_string
   ```
8. Serverni qayta ishga tushiring

**B. Yoki lokal MongoDB:**
1. https://www.mongodb.com/try/download/community dan yuklab oling
2. O'rnating
3. Terminalda ishga tushiring: `mongod`

### 2️⃣ To'lov tizimini ulash (Stripe)

1. https://dashboard.stripe.com/register ga o'ting
2. Ro'yxatdan o'ting
3. Dashboard > Developers > API Keys ga o'ting
4. Test keys ni ko'chiring
5. `.env` faylida yangilang:
   ```
   STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
   STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxx
   ```
6. `public/js/checkout.js` faylini oching
7. 7-qatorni yangilang:
   ```javascript
   const stripe = Stripe('pk_test_sizning_publishable_key');
   ```

### 3️⃣ Rasmlarni qo'ying

**Andrew Tate rasmlari:**
- `public/images/tate-main.jpg` - Hero section uchun
- `public/images/tate-quote.jpg` - Checkout sahifasi uchun

**Professor rasmlari:**
- `public/images/professor1.jpg` - professor6.jpg gacha

**Student rasmlari:**
- `public/images/student1.jpg` - student4.jpg gacha

**Qanday qilish kerak:**
1. Internetdan Andrew Tate rasmlarini yuklab oling
2. Ularni `public/images/` papkasiga ko'chiring
3. Nom berishda e'tibor qiling (yuqoridagi nomlar bilan bir xil bo'lishi kerak)

## 🎮 Saytdan foydalanish:

1. **Bosh sahifa:** http://localhost:5000
2. **Ro'yxatdan o'tish:** http://localhost:5000/signup
3. **Kirish:** http://localhost:5000/login
4. **To'lov:** http://localhost:5000/checkout
5. **Dashboard:** http://localhost:5000/dashboard

## 🧪 Test qilish:

### Test Card (Stripe):
- **Karta raqami:** 4242 4242 4242 4242
- **Sana:** Kelajakdagi istalgan sana (masalan 12/25)
- **CVC:** Istalgan 3 raqam (masalan 123)
- **ZIP:** Istalgan 5 raqam (masalan 12345)

### Adminni yaratish:

MongoDB da bitta foydalanuvchini admin qilish:

```javascript
// MongoDB Compass yoki Shell da:
db.users.updateOne(
  { email: "sizning@email.com" },
  { $set: { role: "admin" } }
)
```

## ❗ Muammolar va yechimlar:

**1. Ro'yxatdan o'tish ishlamayapti:**
- MongoDB ulanganligini tekshiring
- `.env` dagi MONGODB_URI to'g'riligini tekshiring

**2. To'lov ishlamayapti:**
- Stripe keys ni to'g'ri qo'yganingizni tekshiring
- Test card raqamini ishlatayapsizmi?

**3. Rasmlar ko'rinmayapti:**
- `public/images/` papkasida rasmlar borligini tekshiring
- Rasm nomlari to'g'riligini tekshiring

## 🔥 Sayt xususiyatlari:

✅ 100% ingliz tilida
✅ Oylik ($99) va yillik ($999) to'lovlar
✅ Visa, Mastercard, Crypto to'lovlari
✅ Ro'yxatdan o'tish va kirish tizimi
✅ Admin panel API
✅ The Real World stilida dizayn
✅ Responsive - barcha qurilmalarda ishlaydi

## 💻 Serverga buyruqlar:

**Ishga tushirish:**
```cmd
cd C:\Users\user\Desktop\TATE
npm start
```

**To'xtatish:**
`Ctrl + C` ni bosing

**Yangi terminalda ishga tushirish:**
```cmd
cd C:\Users\user\Desktop\TATE
node server.js
```

## 📞 Yordam:

Agar savollar bo'lsa:
1. Terminal chiqishini tekshiring (xatolar ko'rsatiladi)
2. Browser Console ni oching (F12)
3. MongoDB va Stripe ulanganligini tekshiring

---

**Omad! Saytingiz tayyor! 🚀**

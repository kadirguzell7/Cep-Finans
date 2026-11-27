# Fikir Finans — React Native (Expo) Kişisel Finans Uygulaması

Eldeki nakit, aktif/pasif gelirler, giderler ve borçlara göre **yeme-içme bütçesi**, **birikim hedefi** ve **kişiselleştirilmiş finansal öneriler** üreten React Native + Expo Router uygulaması.

## Mimari ve Klasör Yapısı

```text
fikir/
├── app/                         # Expo Router dosya tabanlı navigasyon
│   ├── _layout.tsx              # Root Stack + FinanceProvider + Onboarding yönlendirmesi
│   ├── onboarding.tsx           # İlk giriş kurulum sihirbazı (iş, nakit, gelir, gider, borç)
│   └── (tabs)/
│       ├── _layout.tsx          # Alt sekme çubuğu (5 sekme)
│       ├── index.tsx            # Özet (Dashboard): nakit, net değer, günlük yeme-içme limiti, öneriler
│       ├── income.tsx           # Gelirler: Aktif / Pasif gelir ekleme ve filtreleme
│       ├── expenses.tsx         # Giderler: Yeme-içme bütçe çubuğu, zorunlu/isteğe bağlı ayrımı
│       ├── debts.tsx            # Borçlar: Borç/gelir oranı, taksit ödeme ve kapanış takibi
│       └── plan.tsx             # Plan & Profil: Acil durum fonu, tasarruf oranı, demo/sıfırlama
├── src/
│   ├── types/finance.ts         # Domain modelleri (Profile, Income, Expense, Debt, Summary)
│   ├── engine/financeEngine.ts  # Bütçe, yeme-içme limiti, tasarruf ve öneri hesaplama motoru
│   ├── storage/financeStorage.ts# AsyncStorage yerel kalıcılık + Repository arayüzü + Demo veri
│   ├── context/FinanceContext.tsx # Global state yönetimi ve CRUD işlemleri
│   ├── constants/categories.ts  # Gelir ve gider kategorileri (TR etiketler)
│   ├── components/              # Yeniden kullanılabilir UI bileşenleri (Card, ProgressBar vb.)
│   ├── theme/theme.ts           # Renk paleti, boşluk ve köşe yarıçapı sabitleri
│   └── utils/format.ts          # ₺ para birimi formatlama ve sayı ayrıştırıcı
├── app.json
├── babel.config.js
├── package.json
└── tsconfig.json
```

## Kurulum ve Çalıştırma

> **Not:** Bilgisayarınızda Node.js (LTS) kurulu değilse önce kurmanız gerekir:
> ```powershell
> winget install OpenJS.NodeJS.LTS
> ```
> Kurulumdan sonra terminali kapatıp yeniden açın.

```powershell
# 1. Bağımlılıkları yükle
npm install

# 2. TypeScript kontrolü
npm run typecheck

# 3. Expo geliştirme sunucusunu başlat (Expo Go ile QR okutabilirsiniz)
npx expo start
```

## Birlikte Geliştirilecek Sonraki Adımlar

- Yapay zeka destekli harcama koçu / sohbet ekranı
- Aylık geçmiş ve grafikler (gelir-gider trendi, pasta grafik)
- Borç kapatma stratejisi simülatörü (Çığ vs. Kartopu yöntemi)
- Bulut senkronizasyon ve kullanıcı girişi (Supabase / Firebase — `FinanceRepository` arayüzü hazır)

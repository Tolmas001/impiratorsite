/* ===== SOZLAMALAR — shu yerni to‘ldiring ===== */
export const CFG = {
  preview: false,           // true: bo‘sh bloklar o‘rnida "joy" ko‘rinadi; ishga tushirishda false qiling
  phone: '',                // '+998 90 123 45 67'
  telegram: '',             // 'imperator_biznes' (@ belgisisiz)
  instagram: '',            // 'imperator.biznes'
  address: '', hours: '', mapUrl: '',
  legalName: '',            // yuridik nom, maxfiylik siyosati uchun
  api: import.meta.env.VITE_API_URL || 'https://imperatorsever.vercel.app/api', // server (imperatorsever) manzili; kerak bo‘lsa VITE_API_URL bilan almashtiriladi
  founder: { name: '', role: '', photo: '', text: '' },
  logos: {},                // { 'Salesway': '/logos/salesway.png', ... } — fayllarni public/ ga qo‘ying
  reviews: [],              // [{ name, role, company, text, photo, video }]
  proofs: {},               // { 'salesway': ['/proof/salesway-1.webp'] }
  analytics: { ga: '', ym: '', pixel: '' },
};

/* Manzillar (URL) — o‘zgartirmang, matnlar content/*.json dagi tartibga bog‘langan */
export const SERVICE_SLUGS = ['toliq-marketing', 'smm', 'branding-naming', 'shaxsiy-brend', 'performance-marketing', 'prodakshen', 'dizayn', 'sotuv-audit', 'sotuv-bolimi-qurish', 'sotuv-trening'];
export const CASE_SLUGS = ['salesway', 'kafolat-crm', 'ebe-mebel', 'ebe-remont', 'drivers-village', 'cts-united', 'erect-holding', 'water-tech', 'sayid-ali', 'oil-bank'];
export const BLOG_SLUGS = ['reklama-bor-sotuv-yoq', 'sotuv-bolimi-30-kun', 'egasiz-osadigan-biznes', 'lid-narxi-va-roi', 'smm-kontent-reja', 'sotuv-skripti-etirozlar', 'biznesga-nom-tanlash', 'shaxsiy-brend-boshlash', 'reklama-videosi'];
export const AREA_ID = ['marketing', 'sotuv'];
export const REC = { marketing: ['toliq-marketing'], sotuv: ['sotuv-audit'] };

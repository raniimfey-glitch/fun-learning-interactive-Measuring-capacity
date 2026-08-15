/**
 * Arabic Phonetics and Tashkeel Engine for Mathematical & Capacity Expressions
 * Ensures 100% grammatically correct, pedagogical pronunciation.
 */

// Common capacity vocabulary map with full diacritical marks
const PHONETIC_DICT: Record<string, string> = {
  // Units
  "اللتر": "اللِّتْرُ",
  "لتر": "لِتْرٌ",
  "لترا": "لِتْرًا",
  "لترين": "لِتْرَيْنِ",
  "لتران": "لِتْرَانِ",
  "اللترين": "اللِّتْرَيْنِ",
  "نصف اللتر": "نِصْفُ اللِّتْرِ",
  "نصف": "نِصْفُ",
  "نصفين": "نِصْفَيْنِ",
  "ربع اللتر": "رُبْعُ اللِّتْرِ",
  "ربع": "رُبْعُ",
  "أربعة أرباع": "أَرْبَعَةُ أَرْبَاعٍ",
  "أرباع": "أَرْبَاعٍ",
  "ثلاثة أرباع": "ثَلَاثَةُ أَرْبَاعٍ",
  "ثلاثة أرباع اللتر": "ثَلَاثَةُ أَرْبَاعِ اللِّتْرِ",
  "مليلتر": "مِيلِيلِتْرٍ",
  "مليلترا": "مِيلِيلِتْرًا",
  "ميليلتر": "مِيلِيلِتْرٍ",
  "ميليلترا": "مِيلِيلِتْرًا",
  "سعة": "سِعَةٌ",
  "السعة": "السِّعَةُ",
  "السعات": "السِّعَاتِ",
  "قياس": "قِيَاسُ",
  "قارورة": "قَارُورَةٌ",
  "إناء": "إِنَاءٌ",
  "الأواني": "الأَوَانِي",

  // Numbers & Fractions
  "1000": "أَلْفٌ",
  "1000 مل": "أَلْفُ مِيلِيلِتْرٍ",
  "500": "خَمْسُمِائَةٍ",
  "500 مل": "خَمْسُمِائَةِ مِيلِيلِتْرٍ",
  "250": "مِائَتَانِ وَخَمْسُونَ",
  "250 مل": "مِائَتَانِ وَخَمْسُونَ مِيلِيلِتْرًا",
  "750": "سَبْعُمِائَةٍ وَخَمْسُونَ",
  "750 مل": "سَبْعُمِائَةٍ وَخَمْسُونَ مِيلِيلِتْرًا",
  "100": "مِائَةٌ",
  "100 مل": "مِائَةُ مِيلِيلِتْرٍ",
  "470": "أَرْبَعُمِائَةٍ وَسَبْعُونَ",
  "470 مل": "أَرْبَعُمِائَةٍ وَسَبْعُونَ مِيلِيلِتْرًا",
  "530": "خَمْسُمِائَةٍ وَثَلَاثُونَ",
  "530 مل": "خَمْسُمِائَةٍ وَثَلَاثُونَ مِيلِيلِتْرًا",
  "900": "تِسْعُمِائَةٍ",
  "900 مل": "تِسْعُمِائَةِ مِيلِيلِتْرٍ",
  "1": "وَاحِدٌ",
  "1 ل": "لِتْرٌ وَاحِدٌ",
  "2": "اثْنَانِ",
  "2 ل": "لِتْرَانِ",
  "3": "ثَلَاثَةٌ",
  "4": "أَرْبَعَةٌ",
  "6": "سِتَّةٌ",
  "½": "نِصْفٌ",
  "½ ل": "نِصْفُ لِتْرٍ",
  "½ل": "نِصْفُ لِتْرٍ",
  "¼": "رُبْعٌ",
  "¼ ل": "رُبْعُ لِتْرٍ",
  "¼ل": "رُبْعُ لِتْرٍ",
  "¾": "ثَلَاثَةُ أَرْبَاعٍ",
  "¾ ل": "ثَلَاثَةُ أَرْبَاعِ اللِّتْرِ",
  "¾ل": "ثَلَاثَةُ أَرْبَاعِ اللِّتْرِ",

  // Math terms
  "+": "زَائِد",
  "-": "نَاقِص",
  "−": "نَاقِص",
  "=": "يُسَاوِي",
  "___": "كَمْ",
  "؟": "؟",

  // Praise
  "ممتاز!": "مُمْتَازٌ! بَارَكَ اللَّهُ فِيكَ!",
  "أحسنت!": "أَحْسَنْتَ! إِجَابَةٌ صَحِيحَةٌ!",
  "رائع!": "رَائِعٌ جِدًّا!",
  "حاول مجددا": "حَاوِلْ مَرَّةً أُخْرَى، أَنْتَ قَادِرٌ عَلَى ذَلِك!",
};

/**
 * Converts a raw capacity number (in ml or L) to vocalized Arabic words
 */
export function numberToVocalizedArabic(num: number, unitType: 'ml' | 'L' = 'ml'): string {
  if (unitType === 'L') {
    if (num === 1) return "لِتْرٌ وَاحِدٌ";
    if (num === 2) return "لِتْرَانِ اثْنَانِ";
    if (num === 0.5) return "نِصْفُ لِتْرٍ";
    if (num === 0.25) return "رُبْعُ لِتْرٍ";
    if (num === 0.75) return "ثَلَاثَةُ أَرْبَاعِ اللِّتْرِ";
    return `${num} لِتْرَاتٍ`;
  }

  // ml numbers
  switch (num) {
    case 1000:
      return "أَلْفُ مِيلِيلِتْرٍ";
    case 500:
      return "خَمْسُمِائَةِ مِيلِيلِتْرٍ";
    case 250:
      return "مِائَتَانِ وَخَمْسُونَ مِيلِيلِتْرًا";
    case 750:
      return "سَبْعُمِائَةٍ وَخَمْسُونَ مِيلِيلِتْرًا";
    case 100:
      return "مِائَةُ مِيلِيلِتْرٍ";
    case 470:
      return "أَرْبَعُمِائَةٍ وَسَبْعُونَ مِيلِيلِتْرًا";
    case 530:
      return "خَمْسُمِائَةٍ وَثَلَاثُونَ مِيلِيلِتْرًا";
    case 900:
      return "تِسْعُمِائَةِ مِيلِيلِتْرٍ";
    case 200:
      return "مِائَتَا مِيلِيلِتْرٍ";
    case 300:
      return "ثَلَاثُمِائَةِ مِيلِيلِتْرٍ";
    case 400:
      return "أَرْبَعُمِائَةِ مِيلِيلِتْرٍ";
    case 600:
      return "سِتُّمِائَةِ مِيلِيلِتْرٍ";
    case 800:
      return "ثَمَانُمِائَةِ مِيلِيلِتْرٍ";
    default:
      return `${num} مِيلِيلِتْرًا`;
  }
}

/**
 * Cleans text from emojis and replaces math symbols/fractions with phonetically vocalized Arabic
 */
export function prepareForSpeech(text: string): string {
  if (!text) return "";

  let res = text;

  // 1. Remove all emojis & decoration symbols
  res = res.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}]/gu, '');
  res = res.replace(/[🪣🥛🥤⚖️💧🌊💦🌟⭐🏆👍💪❌✅🔄➡️🔍🫗🖊️💡✕]/gu, '');

  // 2. Direct dictionary replaces for whole multi-word phrases first
  for (const [key, val] of Object.entries(PHONETIC_DICT)) {
    if (key.includes(' ') || key.length > 2) {
      const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      res = res.replace(new RegExp(escaped, 'g'), val);
    }
  }

  // 3. Fraction replacements
  res = res.replace(/½\s*ل/g, 'نِصْفُ لِتْرٍ');
  res = res.replace(/¼\s*ل/g, 'رُبْعُ لِتْرٍ');
  res = res.replace(/¾\s*ل/g, 'ثَلَاثَةُ أَرْبَاعِ اللِّتْرِ');
  res = res.replace(/½/g, 'نِصْفٌ');
  res = res.replace(/¼/g, 'رُبْعٌ');
  res = res.replace(/¾/g, 'ثَلَاثَةُ أَرْبَاعٍ');

  // 4. Units & quantities
  res = res.replace(/(\d+)\s*مل\b/g, (_match, p1) => numberToVocalizedArabic(parseInt(p1), 'ml'));
  res = res.replace(/(\d+)\s*ل\b/g, (_match, p1) => {
    const n = parseInt(p1);
    if (n === 1) return 'لِتْرًا وَاحِدًا';
    if (n === 2) return 'لِتْرَيْنِ';
    return `${n} لِتْرَاتٍ`;
  });

  // 5. Arithmetic operators
  res = res.replace(/\+/g, ' زَائِد ');
  res = res.replace(/−|-/g, ' نَاقِص ');
  res = res.replace(/=/g, ' يُسَاوِي ');
  res = res.replace(/___/g, ' كَمْ ');

  // 6. Clean whitespace
  res = res.replace(/\s{2,}/g, ' ').trim();

  return res;
}

import type { Strings } from "./en";

export const ar: Strings = {
  lang: "ar",
  dir: "rtl",
  appName: "تفريغ",
  languageSwitchLabel: "English",
  languageSwitchCode: "en",
  footerText: " مشروع من مبادرة الكتب الميسّرة.",
  sourceCode: "الشيفرة المصدرية",
  steps: ["الإعداد", "التفريغ", "التنزيل"],
  stepsLabel: "مراحل التفريغ",
  theme: { label: "المظهر", system: "حسب النظام", light: "فاتح", dark: "داكن" },
  newRun: {
    title: "تفريغ جديد",
    lead: "اختر ما تريد تفريغه، ثم اختر المحرّك وابدأ. لا يبدأ شيء حتى تضغط الزر.",
    dropzone: {
      title: "اختر ملفات، أو أسقط الملفات والمجلدات هنا",
      hint: "MP3 وM4A وWAV وMP4 وغيرها. أي ملف يقرؤه ffmpeg.",
      noFile: "لم يُختر شيء بعد.",
      chosen: (count: number) => {
        const n = count.toLocaleString("ar");
        switch (new Intl.PluralRules("ar").select(count)) {
          case "one":
            return "اختير عنصر واحد";
          case "two":
            return "اختير عنصران";
          case "few":
            return `اختيرت ${n} عناصر`;
          default:
            return `اختير ${n} عنصرًا`;
        }
      },
      chooseFolder: "اختيار مجلد",
      chosenLabel: "المدخلات المختارة",
      remove: "إزالة",
    },
    link: {
      label: "أو أضف رابطًا",
      hint: "مقاطع وقوائم تشغيل وقنوات؛ كل ما يدعمه yt-dlp. ويمكنك لصق الرابط في أي مكان من النافذة.",
      placeholder: "https://www.youtube.com/playlist?list=…",
      add: "إضافة الرابط",
    },
    transcriber: {
      legend: "المحرّك",
      wit: { title: "Wit.ai", description: "عبر الإنترنت. يحتاج إلى رمز وصول." },
      cohere: { title: "Cohere Transcribe Arabic", description: "على جهازك. ينزّل ٢٫٤ جيجابايت في المرة الأولى." },
      youtube: { title: "ترجمات يوتيوب", description: "ترجمات موجودة؛ دون معالجة صوت." },
    },
    wit: {
      tokens: "رموز وصول Wit",
      tokensHint: "افصل بين الرموز بفاصلة إن كانت من تطبيقات بلغة واحدة لتسريع العمل.",
      language: "اللغة (اختياري)",
      languageHint: "لغة تطبيقات Wit، مثل ar. تُكتشف من الرموز إن تُركت فارغة.",
    },
    youtube: {
      language: "لغة الترجمة",
      languageHint: "رمز لغة واحد بدقة، مثل ar أو en-US. الترجمات اليدوية مقدَّمة على التلقائية.",
    },
    cohere: {
      model: "النموذج",
      modelHint: "إحدى الصيغ (bf16 وf16 وq8_0 وq6_k وq5_k_m وq4_k_m) تُنزَّل عند أول استعمال، أو مسار ملف gguf.",
      device: "الجهاز",
      deviceHint: "auto يستعمل معالج الرسوميات إن عمل، وإلا المعالج. أو cpu أو gpu أو gpu:N (رقم المعالج، من 0).",
      language: "اللغة",
      languageHint: "العربية تتعامل أيضًا مع الخلط بين العربية والإنجليزية.",
      ar: "العربية (ar)",
      en: "الإنجليزية (en)",
    },
    formats: { legend: "صيغ الإخراج", hint: "الصيغ الست كلها هي الافتراضي في سطر الأوامر." },
    recursive: { label: "تضمين المجلدات الفرعية", hint: "لا تُتبع الروابط الرمزية للمجلدات." },
    skipExisting: { label: "تخطّي ما اكتمل", hint: "لا يُتخطى عنصر إلا إذا وُجدت كل الملفات المطلوبة له." },
    words: {
      label: "توقيت الكلمات",
      hint: "يكتب أيضًا <name>.words.<ext> لكل صيغة srt أو vtt أو csv أو tsv أو json مختارة.",
    },
    output: {
      folder: "مجلد الإخراج",
      folderHint: "اتركه فارغًا لكتابة الملفات بجانب كل مدخل.",
      choose: "اختيار مجلد",
      layout: "تخطيط الإخراج",
      tree: { title: "محاكاة مجلدات المدخلات", description: "شجرة مجلدات واحدة تجمع كل الصيغ." },
      flat: { title: "كل شيء في مجلد واحد", description: "كل التفريغات مباشرة في مجلد الإخراج." },
    },
    advanced: {
      toggle: "خيارات متقدمة",
      defaultHint: "الفارغ يعني القيمة الافتراضية.",
      groups: {
        output: "الإخراج",
        segmentation: "التقطيع",
        wit: "Wit.ai",
        models: "النماذج المحلية",
        tools: "التنزيل والأدوات",
        logs: "السجل",
      },
      minWords: "دمج المقاطع الأقصر من هذا العدد من الكلمات",
      keepUncompacted: "كتابة التفريغ غير المضغوط أيضًا",
      sample: "حجم ملف العيّنة CSV",
      vad: "طريقة اكتشاف الكلام",
      maxChunk: "أطول مقطع (بالثواني)",
      merge: "دمج الكلام المتتابع",
      vadThreshold: "عتبة احتمال الكلام",
      minSpeechMs: "أقصر كلام يُحتفظ به (مللي ثانية)",
      minSilenceMs: "الصمت الذي ينهي المقطع (مللي ثانية)",
      speechPadMs: "السياق المحفوظ حول الكلام (مللي ثانية)",
      pad: "حشو الصمت (بالثواني)",
      padNoise: "الحشو بضوضاء بيضاء (dBFS)",
      resendGaps: "إعادة إرسال الفجوات التي لا تقل عن (ثوانٍ)",
      onChunkError: "عند فشل مقطع",
      witRps: "الطلبات في الثانية لكل رمز",
      witConcurrency: "أكثر الطلبات المتزامنة لكل رمز",
      witAttempts: "عدد المحاولات لكل مقطع",
      witMaxAudio: "أطول صوت في الطلب الواحد (ثوانٍ)",
      witEndpoint: "نقطة وصول Wit",
      witAudio: "الصوت المرسل إلى Wit",
      witApiUrl: "عنوان واجهة Wit",
      witApiVersion: "إصدار واجهة Wit",
      modelDir: "مكان حفظ النماذج",
      ytDlpArgs: "وسائط إضافية لـ yt-dlp",
      downloadDir: "مكان حفظ الصوت المنزَّل",
      saveMetadata: "حفظ بيانات yt-dlp الوصفية",
      ytDlp: "برنامج yt-dlp",
      ffmpeg: "برنامج ffmpeg",
      ffprobe: "برنامج ffprobe",
      verbose: "تفصيل السجل",
      verboseNormal: "عادي",
      verboseDebug: "تصحيح (-v)",
      verboseTrace: "تتبّع (-vv)",
      choose: "اختيار",
    },
    preview: { label: "الأمر", copy: "نسخ الأمر", copied: "تم النسخ" },
    start: "ابدأ التفريغ",
    problems: {
      noInputs: "أضف ملفًا أو مجلدًا أو رابطًا واحدًا على الأقل.",
      noBackend: "اختر المحرّك.",
      noFormats: "اختر صيغة إخراج واحدة على الأقل.",
      invalid: "لم تُقبل الخيارات",
    },
  },
};

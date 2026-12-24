import { getRuntimeStringBinding } from "@/lib/runtime-bindings";

export type PoetryPathStatus = {
  id: string;
  title: string;
  purpose: string;
  state: "active" | "ready" | "needs_configuration";
};

export function listPoetryPaths(): PoetryPathStatus[] {
  const nvidiaReady = Boolean(getRuntimeStringBinding("NVIDIA_API_KEY"));
  const voiceReady = Boolean(getRuntimeStringBinding("VOICESTUDIO_API_URL"));
  const shortsReady = Boolean(getRuntimeStringBinding("OPENSHORTS_API_URL"));
  const markItDownReady = Boolean(getRuntimeStringBinding("MARKITDOWN_API_URL"));

  return [
    {
      id: "analysis",
      title: "مسار التحليل والتحرير",
      purpose: "يفهم القصة ثم يخطط للمعنى والبحر والقافية قبل الكتابة.",
      state: "active",
    },
    {
      id: "model-routing",
      title: "مسار توزيع النماذج",
      purpose: "يفصل التحليل والمسودة والتدقيق، مع محول NVIDIA قابل للتفعيل ومحرّك أساسي احتياطي.",
      state: nvidiaReady ? "ready" : "needs_configuration",
    },
    {
      id: "references",
      title: "مسار المراجع الشعرية",
      purpose: "يربط البحور والمفردات النبطية والنجدية بقواعد مرجعية موجزة ومحترمة للحقوق.",
      state: "active",
    },
    {
      id: "safety",
      title: "مسار الأمان",
      purpose: "يسمح بالمزاح والضحك والسبّ، ويميّزها عن القذف والاتهامات غير الموثّقة بحق أطراف حقيقية.",
      state: "active",
    },
    {
      id: "last-line",
      title: "مسار البيت الأخير",
      purpose: "يقيس قوة القفل وصلته بالقصة والمطلع والتحول العاطفي.",
      state: "active",
    },
    {
      id: "voice",
      title: "مسار الصوت",
      purpose: "يتيح سماع القصيدة في الجهاز، ويجهز الربط الآمن مع VoiceStudio.",
      state: voiceReady ? "ready" : "active",
    },
    {
      id: "cards",
      title: "مسار بطاقات القصيدة",
      purpose: "ينشئ بطاقة عربية قابلة للتنزيل والمشاركة من دون إرسال النص إلى خدمة خارجية.",
      state: "active",
    },
    {
      id: "shorts",
      title: "مسار الفيديو القصير",
      purpose: "يحوّل القصيدة إلى مخطط مشاهد جاهز، مع محول OpenShorts اختياري.",
      state: shortsReady ? "ready" : "active",
    },
    {
      id: "documents",
      title: "مسار استيراد المراجع",
      purpose: "يقرأ النص وMarkdown مباشرة، ويجهز MarkItDown للملفات المكتبية بعد المراجعة.",
      state: markItDownReady ? "ready" : "active",
    },
    {
      id: "mobile",
      title: "مسار الجوال",
      purpose: "يراجع اللمس والتسجيل والتنزيل والعرض على الشاشات الصغيرة.",
      state: "active",
    },
  ];
}

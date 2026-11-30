const designs = [
  {
    id: "korea-surgical-steps",
    title: "ست مراحل دقيقة لاستبدال مفصل الركبة",
    country: "كوريا الجنوبية",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "steps",
    styleLabel: "خطوات متسلسلة",
    theme: "burgundy",
    accent: "#7b3144",
    image: "https://static.wixstatic.com/media/3724a4_3b496bfb84e346f0b0895b8849325df7~mv2.jpg/v1/fill/w_1400,h_1050,al_c,q_88/3724a4_3b496bfb84e346f0b0895b8849325df7~mv2.jpg",
    source: "https://www.naeunjang.com/portfolio-collections/my-portfolio/medicalillustration",
    sourceName: "نايون جانغ",
    sourceType: "رسم طبي متخصص",
    description: "الأقوى لشرح الجراحة مرحلة بمرحلة مع تسلسل تشريحي واضح ومساحة مناسبة للعناوين العربية.",
    tags: ["تشريح", "تسلسل", "تعليم المريض"],
    recommended: true
  },
  {
    id: "indonesia-three-panel",
    title: "من التلف إلى تركيب المفصل في ثلاث لوحات",
    country: "إندونيسيا",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "comparison",
    styleLabel: "مقارنة بصرية",
    theme: "burgundy",
    accent: "#8a4050",
    image: "https://cms.tzuchihospital.co.id/storage/photos/13/total%20knee%20replacement/indikasi%20total%20knee%20replacement.jpg",
    source: "https://tzuchihospital.co.id/article/total-knee-replacement",
    sourceName: "مستشفى تزو تشي",
    sourceType: "مستشفى",
    description: "بناء شديد البساطة: ركبة متضررة، تحضير العظام، ثم المفصل الصناعي النهائي.",
    tags: ["قبل وبعد", "ثلاث خطوات", "مبسّط"]
  },
  {
    id: "japan-clean-replacement",
    title: "تبسيط ياباني هادئ لمراحل الاستبدال",
    country: "اليابان",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "steps",
    styleLabel: "خطوات متسلسلة",
    theme: "burgundy",
    accent: "#6f3848",
    image: "https://storage.googleapis.com/studio-design-asset-files/projects/rROnBk7pOA/s-600x510_356257ab-4d0d-41fa-9b14-0b83c30ae63b.webp",
    source: "https://sincellclinic.com/column/what-is-osteoarthritis-knee-surgery",
    sourceName: "عيادة سينسل",
    sourceType: "عيادة متخصصة",
    description: "خطوط نظيفة ومساحات بيضاء كبيرة؛ مناسب جداً لجمهور المريض غير المتخصص.",
    tags: ["ياباني", "مساحة بيضاء", "واضح"]
  },
  {
    id: "spain-eras",
    title: "بروتوكول التعافي السريع بعد الجراحة",
    country: "إسبانيا",
    category: "recovery",
    categoryLabel: "التعافي",
    style: "timeline",
    styleLabel: "خط زمني",
    theme: "green",
    accent: "#4d8563",
    image: "https://www.quironsalud.com/ruber-internacional/en/comunication/health-content/cirugia-protesis-de-rodilla-recuperacion-rapida-protocolos.files/3366041-cirugia%20protesis%20de%20rodilla%20recuperacion%20rapida%20protocolo%20ERAS.jpg?aspectRatio=true&height=900&width=1100",
    source: "https://www.quironsalud.com/ruber-internacional/en/comunication/health-content/cirugia-protesis-de-rodilla-recuperacion-rapida-protocolos",
    sourceName: "كيرون سالود",
    sourceType: "مجموعة مستشفيات",
    description: "يحوّل رحلة التعافي إلى مراحل مترابطة قبل العملية وأثناءها وبعدها بدلاً من نص طويل.",
    tags: ["تعافٍ سريع", "قبل وبعد", "مسار"]
  },
  {
    id: "france-custom-knee",
    title: "رحلة تصنيع مفصل ركبة مخصص للمريض",
    country: "فرنسا",
    category: "replacement",
    categoryLabel: "مفصل مخصص",
    style: "journey",
    styleLabel: "رحلة وخارطة",
    theme: "sky",
    accent: "#3f7f9d",
    image: "https://www.sebastiennicoules.fr/images/5506-09%20-%20PTG%20sur%20mesure.png",
    source: "https://www.sebastiennicoules.fr/articles/prothese-de-genou-sur-mesure-quels-avantages",
    sourceName: "د. سيباستيان نيكول",
    sourceType: "جراح عظام",
    description: "يعرض الانتقال من التصوير إلى النموذج ثم تصنيع القطع وأخيراً الزراعة الجراحية.",
    tags: ["تصنيع مخصص", "تصوير", "مفصل صناعي"]
  },
  {
    id: "usa-total-knee-poster",
    title: "إنفوجرافيك شامل لاستبدال الركبة",
    country: "الولايات المتحدة",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "technical",
    styleLabel: "رسم تقني",
    theme: "burgundy",
    accent: "#7c3748",
    image: "https://gabbimd.com/wp-content/uploads/2019/01/Infographic-Total-Knee-Replacement.jpg",
    source: "https://gabbimd.com/services/knee-pain-relief-tkr/",
    sourceName: "غوراف آبي",
    sourceType: "مركز عظام",
    description: "تركيب ملصق طويل يجمع المشكلة والمكونات والخطوات والنتيجة في صفحة واحدة.",
    tags: ["ملصق", "معلومات شاملة", "أجزاء المفصل"]
  },
  {
    id: "japan-two-stage",
    title: "إزالة التلف ثم تثبيت المفصل الصناعي",
    country: "اليابان",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "comparison",
    styleLabel: "مقارنة بصرية",
    theme: "burgundy",
    accent: "#8a4a57",
    image: "https://static.wixstatic.com/media/e05dc1_d0431a39ce144e83bfed35f03651c59d~mv2.jpg/v1/fill/w_1000,h_686,al_c,q_85/e05dc1_d0431a39ce144e83bfed35f03651c59d~mv2.jpg",
    source: "https://www.wajo-kitahiro.com/post/%E4%BA%BA%E5%B7%A5%E8%86%9D%E9%96%A2%E7%AF%80-%E6%89%8B%E8%A1%93%E3%81%AE%E6%B5%81%E3%82%8C%E3%81%A8%E7%A8%AE%E9%A1%9E",
    sourceName: "مركز واجو كيتاهيرو",
    sourceType: "مركز طبي",
    description: "مقارنة مباشرة من مرحلتين، مناسبة لشريحة واحدة ذات رسالة قوية وسريعة.",
    tags: ["مرحلتان", "رسم خطي", "بسيط"]
  },
  {
    id: "korea-robotic-workflow",
    title: "التخطيط الروبوتي في ثلاث مراحل",
    country: "كوريا الجنوبية",
    category: "robotic",
    categoryLabel: "الجراحة الروبوتية",
    style: "steps",
    styleLabel: "خطوات متسلسلة",
    theme: "sky",
    accent: "#397e9f",
    image: "https://sehunghospital.co.kr/data/editor/2304/thumb-f705d230a810db8de7742baaf3f904a1_1680681733_9882_835x626.png",
    source: "https://sehunghospital.co.kr/sh_information/96",
    sourceName: "مستشفى سيهونغ",
    sourceType: "مستشفى",
    description: "استشارة وتصوير، نموذج ثلاثي الأبعاد، ثم تخطيط دقيق للقطع وزاوية الزراعة.",
    tags: ["روبوت", "نموذج ثلاثي", "تخطيط"]
  },
  {
    id: "taiwan-knee-diagram",
    title: "شرح مرئي مبسط للمفصل الصناعي",
    country: "تايوان",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "technical",
    styleLabel: "رسم تقني",
    theme: "burgundy",
    accent: "#864152",
    image: "https://imgs.gvm.com.tw/upload/gallery/20210407/78834_05.jpg",
    source: "https://health.gvm.com.tw/article/78834",
    sourceName: "صحة غلوبال فيوز",
    sourceType: "منصة صحية",
    description: "رسم تعليمي يوازن بين الواقعية التشريحية والتبسيط، مناسب للأسئلة الشائعة.",
    tags: ["مفصل صناعي", "شرح", "أسئلة شائعة"]
  },
  {
    id: "china-six-steps",
    title: "عملية الاستبدال في ست لوحات مرقمة",
    country: "الصين",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "steps",
    styleLabel: "خطوات متسلسلة",
    theme: "burgundy",
    accent: "#7b3144",
    image: "https://www.ysrmyy.cn/uploadnew/images/2023/11/8914241.png",
    source: "https://www.ysrmyy.cn/list/310/4063.html",
    sourceName: "مستشفى ينغشان الشعبي",
    sourceType: "مستشفى حكومي",
    description: "ترقيم واضح من الشق الجراحي وحتى الإغلاق؛ مرجع قوي للتسلسل، لكنه يحتاج تبسيطاً للمريض.",
    tags: ["ست خطوات", "جراحي", "مرقّم"]
  },
  {
    id: "uk-recovery-roadmap",
    title: "خارطة التعافي من التحضير حتى العودة للحياة",
    country: "بريطانيا",
    category: "recovery",
    categoryLabel: "التعافي",
    style: "timeline",
    styleLabel: "خط زمني",
    theme: "green",
    accent: "#4a8662",
    image: "https://images.squarespace-cdn.com/content/v1/6111429150d1082c183b5c44/c1933ab3-1e6b-4752-ad28-88722be02761/Recovery%2BRoadmapl%2BA4.png",
    source: "https://www.benjiphysio.co.uk/post-knee-replacement-advice",
    sourceName: "بنجي للعلاج الطبيعي",
    sourceType: "علاج طبيعي",
    description: "يوضح التوقعات الواقعية زمنياً: التحضير، المستشفى، المنزل، ثم استعادة النشاط.",
    tags: ["خط زمني", "تأهيل", "عودة للنشاط"],
    recommended: true
  },
  {
    id: "australia-patient-journey",
    title: "رحلة مريض جراحة العظام كاملة",
    country: "أستراليا",
    category: "journey",
    categoryLabel: "رحلة المريض",
    style: "journey",
    styleLabel: "رحلة وخارطة",
    theme: "green",
    accent: "#4f8567",
    image: "https://www.mater.org.au/getmedia/2d6b6a1b-67ea-4e61-8cc3-0b724c035e2d/Orthopaedics-Journey-Portrait-FA.jpg",
    source: "https://www.mater.org.au/health-services/our-services/orthopaedics",
    sourceName: "مستشفى ماتر",
    sourceType: "مستشفى",
    description: "مسار رأسي من الإحالة والفحوص إلى الجراحة والعلاج الطبيعي والمتابعة.",
    tags: ["رحلة", "مراحل الرعاية", "عمودي"]
  },
  {
    id: "global-engineering-view",
    title: "المنظور الهندسي لتقنية استبدال الركبة",
    country: "عالمي",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "technical",
    styleLabel: "رسم تقني",
    theme: "sky",
    accent: "#377c9f",
    image: "https://cdn.livephysics.com/infographics/medtech-knee-replacement.png",
    source: "https://livephysics.com/infographics/medtech-knee-replacement/",
    sourceName: "لايف فيزيكس",
    sourceType: "إنفوجرافيك تقني",
    description: "يركز على محور التحميل، توزيع الوزن، والمكونات المعدنية والبلاستيكية للمفصل.",
    tags: ["هندسي", "تحميل الوزن", "مكونات"]
  },
  {
    id: "usa-meniscus-arthroscopy",
    title: "إصلاح تمزق الغضروف الهلالي بالمنظار",
    country: "الولايات المتحدة",
    category: "meniscus",
    categoryLabel: "الغضروف الهلالي",
    style: "technical",
    styleLabel: "رسم تقني",
    theme: "sky",
    accent: "#3c7d9a",
    image: "https://api.kramesstaywell.com/Content/ebd5aa86-5c85-4a95-a92a-a524015ce556/medical-illustrations/Images/pmuscsk20140310v0002",
    source: "https://orthosportsmed.com/did-i-tear-my-meniscus-symptoms-of-a-torn-meniscus/",
    sourceName: "مركز طب العظام والرياضة",
    sourceType: "مركز طبي",
    description: "يوضح موضع التمزق ودخول المنظار والأداة داخل المفصل من زاوية واحدة مفهومة.",
    tags: ["منظار", "تمزق", "إصلاح"]
  },
  {
    id: "uae-high-tibial-osteotomy",
    title: "تقويم أعلى عظمة الساق وإعادة توزيع الحمل",
    country: "الإمارات",
    category: "osteotomy",
    categoryLabel: "تقويم العظام",
    style: "comparison",
    styleLabel: "مقارنة بصرية",
    theme: "sky",
    accent: "#4b8298",
    image: "https://drmohamedelfekky.com/wp-content/uploads/2025/11/Gemini_Generated_Image_a212tia212tia21-e1763027553546.jpeg",
    source: "https://drmohamedelfekky.com/knee-osteotomy-surgery-in-dubai/",
    sourceName: "د. محمد الفقي",
    sourceType: "جراح عظام",
    description: "قبل الجراحة وأثناء التثبيت وبعد تصحيح المحور؛ قوي بصرياً لكن الرسم يحتاج تدقيقاً طبياً قبل الاقتباس.",
    tags: ["تقويم", "محور الساق", "تثبيت"]
  },
  {
    id: "japan-acl-reconstruction",
    title: "إعادة بناء الرباط الصليبي بخمس مراحل",
    country: "اليابان",
    category: "acl",
    categoryLabel: "الرباط الصليبي",
    style: "steps",
    styleLabel: "خطوات متسلسلة",
    theme: "burgundy",
    accent: "#814050",
    image: "https://www.medijump.com/uploads/unitTypes/zHZ0bH.jpg",
    source: "https://www.medijump.com/knee-ligament-surgery-acl-procedures-in-tokyo-japan",
    sourceName: "دليل جراحة الرباط بطوكيو",
    sourceType: "دليل طبي",
    description: "تسلسل واضح لإزالة الرباط التالف وحفر الأنفاق وتمرير الطُعم ثم تثبيته.",
    tags: ["رباط صليبي", "طُعم", "أنفاق العظم"]
  },
  {
    id: "francophone-meniscus-suture",
    title: "خياطة الغضروف الهلالي تحت المنظار",
    country: "فرنكوفوني",
    category: "meniscus",
    categoryLabel: "الغضروف الهلالي",
    style: "steps",
    styleLabel: "خطوات متسلسلة",
    theme: "sky",
    accent: "#3f809c",
    image: "https://www.blog.doctorhaoudichirurgienorthopediste.fr/2022/03/17/SUTURE-REPARATION-MENISCALE-SOUS-ARTHROSCOPIE/image5.jpg",
    source: "https://www.blog.doctorhaoudichirurgienorthopediste.fr/2022/03/17/SUTURE-REPARATION-MENISCALE-SOUS-ARTHROSCOPIE/",
    sourceName: "د. كمال الحوضي",
    sourceType: "جراح عظام",
    description: "ست رسومات تتابع مرور الخيط وشدّه حتى اكتمال تثبيت الغضروف.",
    tags: ["خياطة", "منظار", "ست مراحل"]
  },
  {
    id: "robotic-four-steps",
    title: "أربع ركائز للجراحة الروبوتية الدقيقة",
    country: "عالمي",
    category: "robotic",
    categoryLabel: "الجراحة الروبوتية",
    style: "steps",
    styleLabel: "خطوات متسلسلة",
    theme: "sky",
    accent: "#367b9c",
    image: "https://images.squarespace-cdn.com/content/v1/67d07e08d2c9225531af29f2/9cc998a9-9ddd-4839-9514-99f7758d0fc2/TKA%2BRobotic%2BSurgery%2B13.jpg",
    source: "https://osymonsillustration.com/medicine",
    sourceName: "أوليفيا سايمونز",
    sourceType: "رسم طبي متخصص",
    description: "تخطيط قبل العملية، تحديد المعالم، موازنة الأربطة، ثم تحضير العظام بمساعدة الروبوت.",
    tags: ["روبوت", "موازنة الأربطة", "تخطيط"],
    recommended: true
  },
  {
    id: "arabic-three-stage",
    title: "شرح عربي مباشر لاستبدال مفصل الركبة",
    country: "عربي",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "comparison",
    styleLabel: "مقارنة بصرية",
    theme: "burgundy",
    accent: "#8a3e50",
    image: "https://www.med.tn/uploads/blogs/orthop%C3%A9diste/1200x628%20%D8%AC%D8%B1%D8%A7%D8%AD%D8%A9%20%D8%A7%D8%B3%D8%AA%D8%A8%D8%AF%D8%A7%D9%84%20%D9%85%D9%81%D8%B5%D9%84%20%D8%A7%D9%84%D8%B1%D9%83%D8%A8%D8%A9.jpg",
    source: "https://www.med.ma/%D8%A7%D9%84%D9%85%D8%AC%D9%84%D8%A9-%D8%A7%D9%84%D8%B7%D8%A8%D9%8A%D8%A9/%D8%AC%D8%B1%D8%A7%D8%AD%D8%A9-%D8%A7%D8%B3%D8%AA%D8%A8%D8%AF%D8%A7%D9%84-%D9%85%D9%81%D8%B5%D9%84-%D8%A7%D9%84%D8%B1%D9%83%D8%A8%D8%A9-3046",
    sourceName: "المجلة الطبية",
    sourceType: "محتوى عربي",
    description: "مرجع عربي بسيط يثبت سهولة الفهم، لكنه يحتاج هوية بصرية أقوى ومساحة نص أقل.",
    tags: ["عربي", "ثلاث لوحات", "مبسّط"]
  },
  {
    id: "arabic-prosthesis-parts",
    title: "مكونات مفصل الركبة الصناعي بالعربية",
    country: "عربي",
    category: "replacement",
    categoryLabel: "استبدال المفصل",
    style: "technical",
    styleLabel: "رسم تقني",
    theme: "sky",
    accent: "#437f99",
    image: "https://www.sehatok.com/sites/default/files/styles/large_16_9/public/2023-10/04%20%2810%29.jpg?h=8abcec71&itok=GYWulk4B",
    source: "https://www.sehatok.com/%D8%B7%D8%A8/%D8%AF%D9%88%D8%A7%D8%B9%D9%8A-%D8%AA%D8%A8%D8%AF%D9%8A%D9%84-%D9%85%D9%81%D8%B5%D9%84-%D8%A7%D9%84%D8%B1%D9%83%D8%A8%D8%A9-%D9%88%D9%85%D8%AE%D8%A7%D8%B7%D8%B1%D9%87",
    sourceName: "صحتك",
    sourceType: "منصة صحية عربية",
    description: "منظور أمامي وجانبي يشرح القطعة الفخذية والقاعدة الظنبوبية وزر الرضفة.",
    tags: ["تسميات عربية", "مكونات", "أمام وجانب"]
  },
  {
    id: "australia-acl-decision",
    title: "رحلة قرار إصابة الرباط الصليبي",
    country: "أستراليا",
    category: "acl",
    categoryLabel: "الرباط الصليبي",
    style: "journey",
    styleLabel: "رحلة وخارطة",
    theme: "green",
    accent: "#4f8466",
    image: "https://www.orthovellum.com/_next/image?q=85&url=%2Fimages%2Ftopics%2Facl-reconstruction-technique%2Fai-generated%2Fmanagement-algorithm.png&w=1920",
    source: "https://bjsm.bmj.com/content/bjsports/55/12/697.full.pdf",
    sourceName: "المجلة البريطانية للطب الرياضي",
    sourceType: "مجلة علمية",
    description: "الفكرة الأقوى لاتخاذ القرار المشترك بين التأهيل والجراحة وتوضيح توقعات المريض.",
    tags: ["قرار مشترك", "تأهيل", "جراحة"]
  }
];

const galleryGrid = document.querySelector("#galleryGrid");
const resultCount = document.querySelector("#resultCount");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const countryFilter = document.querySelector("#countryFilter");
const styleFilter = document.querySelector("#styleFilter");
const topicFilters = document.querySelector("#topicFilters");
const themeButtons = [...document.querySelectorAll("[data-theme-filter]")];
const selectionBar = document.querySelector("#selectionBar");
const selectionCount = document.querySelector("#selectionCount");
const topSelectionCount = document.querySelector("#topSelectionCount");
const selectionThumbs = document.querySelector("#selectionThumbs");
const selectionModal = document.querySelector("#selectionModal");
const comparisonGrid = document.querySelector("#comparisonGrid");
const selectionSummary = document.querySelector("#selectionSummary");
const previewModal = document.querySelector("#previewModal");
const toast = document.querySelector("#toast");

let activeCategory = "all";
let activeTheme = "all";
let currentPreviewId = null;
let toastTimer = null;

const savedSelection = (() => {
  try {
    const parsed = JSON.parse(localStorage.getItem("knee-gallery-selection-v1") || "[]");
    return Array.isArray(parsed) ? parsed.filter(id => designs.some(item => item.id === id)).slice(0, 3) : [];
  } catch {
    return [];
  }
})();

const selectedIds = new Set(savedSelection);

function populateCountries() {
  const countries = [...new Set(designs.map(item => item.country))].sort((a, b) => a.localeCompare(b, "ar"));
  countries.forEach(country => {
    const option = document.createElement("option");
    option.value = country;
    option.textContent = country;
    countryFilter.append(option);
  });
  document.querySelector("#designStat").textContent = designs.length;
  document.querySelector("#countryStat").textContent = countries.length;
}

function getFilteredDesigns() {
  const query = searchInput.value.trim().toLocaleLowerCase("ar");
  return designs.filter(item => {
    const haystack = [item.title, item.country, item.categoryLabel, item.styleLabel, item.description, ...item.tags].join(" ").toLocaleLowerCase("ar");
    return (activeCategory === "all" || item.category === activeCategory)
      && (activeTheme === "all" || item.theme === activeTheme)
      && (countryFilter.value === "all" || item.country === countryFilter.value)
      && (styleFilter.value === "all" || item.style === styleFilter.value)
      && (!query || haystack.includes(query));
  });
}

function renderGallery() {
  const filtered = getFilteredDesigns();
  resultCount.textContent = filtered.length;
  galleryGrid.replaceChildren();
  emptyState.hidden = filtered.length !== 0;

  filtered.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = `design-card${selectedIds.has(item.id) ? " selected" : ""}`;
    card.dataset.id = item.id;
    card.style.setProperty("--accent", item.accent);
    card.innerHTML = `
      <div class="card-media">
        <img src="${item.image}" alt="${item.title}" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
        <span class="card-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="source-type">${item.sourceType}</span>
      </div>
      <div class="card-body">
        <div class="card-meta"><span>${item.country}</span><span class="category">${item.categoryLabel}</span></div>
        <h3>${item.title}</h3>
        <p>${item.description}</p>
        <div class="card-tags">${item.tags.map(tag => `<span>${tag}</span>`).join("")}</div>
        <div class="card-actions">
          <button class="select-design" type="button" aria-pressed="${selectedIds.has(item.id)}">
            ${selectedIds.has(item.id) ? "تم الاختيار · إلغاء" : "اختر هذا التصميم"}
          </button>
          <button class="preview-design" type="button" aria-label="معاينة ${item.title}">عرض</button>
        </div>
      </div>`;

    const imageWrap = card.querySelector(".card-media");
    const image = card.querySelector("img");
    image.addEventListener("error", () => imageWrap.classList.add("image-error"), { once: true });
    card.querySelector(".select-design").addEventListener("click", () => toggleSelection(item.id));
    card.querySelector(".preview-design").addEventListener("click", () => openPreview(item.id));
    galleryGrid.append(card);
  });

  updateSelectionUI();
}

function toggleSelection(id) {
  if (selectedIds.has(id)) {
    selectedIds.delete(id);
    showToast("أُلغي اختيار التصميم");
  } else if (selectedIds.size >= 3) {
    showToast("الحد الأقصى ثلاثة تصاميم؛ ألغِ واحداً أولاً");
    return;
  } else {
    selectedIds.add(id);
    showToast("أُضيف التصميم إلى مختاراتك");
  }
  persistSelection();
  renderGallery();
  if (previewModal.open && currentPreviewId === id) updatePreviewButton();
}

function persistSelection() {
  localStorage.setItem("knee-gallery-selection-v1", JSON.stringify([...selectedIds]));
}

function updateSelectionUI() {
  const count = selectedIds.size;
  selectionCount.textContent = count;
  topSelectionCount.textContent = count;
  selectionBar.hidden = count === 0;
  selectionThumbs.replaceChildren();
  [...selectedIds].forEach(id => {
    const item = designs.find(design => design.id === id);
    if (!item) return;
    const thumb = document.createElement("span");
    thumb.className = "selection-thumb";
    thumb.title = item.title;
    thumb.innerHTML = `<img src="${item.image}" alt="" referrerpolicy="no-referrer" />`;
    selectionThumbs.append(thumb);
  });
}

function openSelectionModal() {
  if (selectedIds.size === 0) {
    showToast("اختر تصميماً واحداً على الأقل للمقارنة");
    return;
  }
  renderComparison();
  selectionModal.showModal();
}

function renderComparison() {
  comparisonGrid.replaceChildren();
  const picked = [...selectedIds].map(id => designs.find(item => item.id === id)).filter(Boolean);
  picked.forEach(item => {
    const card = document.createElement("article");
    card.className = "comparison-card";
    card.innerHTML = `
      <img src="${item.image}" alt="${item.title}" referrerpolicy="no-referrer" />
      <div>
        <small>${item.country} · ${item.styleLabel}</small>
        <h3>${item.title}</h3>
        <button class="remove-choice" type="button">إزالة من المقارنة</button>
      </div>`;
    card.querySelector(".remove-choice").addEventListener("click", () => {
      selectedIds.delete(item.id);
      persistSelection();
      renderGallery();
      if (selectedIds.size === 0) selectionModal.close();
      else renderComparison();
    });
    comparisonGrid.append(card);
  });

  const categories = [...new Set(picked.map(item => item.categoryLabel))].join("، ");
  const styles = [...new Set(picked.map(item => item.styleLabel))].join("، ");
  const themes = [...new Set(picked.map(item => ({ burgundy: "عنابي وبيج", sky: "سماوي وبيج", green: "أخضر وبيج" })[item.theme]))].join("، ");
  selectionSummary.innerHTML = `<strong>النتيجة المقترحة:</strong> دمج موضوعات ${categories || "جراحة الركبة"} بأسلوب ${styles || "مرئي مبسّط"}، مع الاستفادة من ثيمات ${themes || "الهوية الطبية"}. سنحافظ على منطق العرض فقط وننتج رسوماً عربية أصلية.`;
}

function openPreview(id) {
  const item = designs.find(design => design.id === id);
  if (!item) return;
  currentPreviewId = id;
  const image = document.querySelector("#previewImage");
  image.src = item.image;
  image.alt = item.title;
  image.onerror = () => { image.removeAttribute("src"); image.alt = "تعذر تحميل صورة المرجع من المصدر الخارجي"; };
  document.querySelector("#previewMeta").textContent = `${item.country} · ${item.sourceType} · ${item.styleLabel}`;
  document.querySelector("#previewTitle").textContent = item.title;
  document.querySelector("#previewDescription").textContent = item.description;
  document.querySelector("#previewSource").href = item.source;
  updatePreviewButton();
  previewModal.showModal();
}

function updatePreviewButton() {
  const button = document.querySelector("#previewSelect");
  const isSelected = selectedIds.has(currentPreviewId);
  button.textContent = isSelected ? "إلغاء هذا الاختيار" : "اختر هذا التصميم";
  button.setAttribute("aria-pressed", String(isSelected));
}

function clearFilters() {
  activeCategory = "all";
  activeTheme = "all";
  searchInput.value = "";
  countryFilter.value = "all";
  styleFilter.value = "all";
  document.querySelectorAll(".filter-chip").forEach(button => button.classList.toggle("active", button.dataset.category === "all"));
  themeButtons.forEach(button => button.classList.remove("active"));
  renderGallery();
}

function smartPick() {
  selectedIds.clear();
  designs.filter(item => item.recommended).slice(0, 3).forEach(item => selectedIds.add(item.id));
  persistSelection();
  renderGallery();
  showToast("اخترت لك: خطوات العملية، الجراحة الروبوتية، وخارطة التعافي");
  setTimeout(openSelectionModal, 350);
}

async function copySelectionSummary() {
  const picked = [...selectedIds].map(id => designs.find(item => item.id === id)).filter(Boolean);
  const text = [
    "مختارات معرض تصاميم جراحة الركبة:",
    ...picked.map((item, index) => `${index + 1}. ${item.title} — ${item.country} — ${item.source}`),
    "",
    "المطلوب: تطوير اتجاه عربي أصلي يجمع نقاط القوة البصرية لهذه المراجع من دون نسخها."
  ].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    showToast("نُسخ ملخص الاختيار");
  } catch {
    showToast("تعذر النسخ التلقائي؛ افتح المصادر من بطاقات المقارنة");
  }
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

topicFilters.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  topicFilters.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("active", chip === button));
  renderGallery();
});

themeButtons.forEach(button => {
  button.addEventListener("click", () => {
    const nextTheme = button.dataset.themeFilter;
    activeTheme = activeTheme === nextTheme ? "all" : nextTheme;
    themeButtons.forEach(item => item.classList.toggle("active", item.dataset.themeFilter === activeTheme));
    renderGallery();
  });
});

searchInput.addEventListener("input", renderGallery);
countryFilter.addEventListener("change", renderGallery);
styleFilter.addEventListener("change", renderGallery);
document.querySelector("#clearFilters").addEventListener("click", clearFilters);
document.querySelector("#emptyClear").addEventListener("click", clearFilters);
document.querySelector("#smartPick").addEventListener("click", smartPick);
document.querySelector("#compareButton").addEventListener("click", openSelectionModal);
document.querySelector("#openSelectionTop").addEventListener("click", openSelectionModal);
document.querySelector("#copySelection").addEventListener("click", copySelectionSummary);
document.querySelector("#clearSelection").addEventListener("click", () => {
  selectedIds.clear();
  persistSelection();
  selectionModal.close();
  renderGallery();
  showToast("مُسحت جميع المختارات");
});
document.querySelector("#previewSelect").addEventListener("click", () => toggleSelection(currentPreviewId));

document.querySelectorAll("[data-close-modal]").forEach(button => button.addEventListener("click", () => selectionModal.close()));
document.querySelectorAll("[data-close-preview]").forEach(button => button.addEventListener("click", () => previewModal.close()));
[selectionModal, previewModal].forEach(dialog => {
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
});

populateCountries();
renderGallery();

export const memoWorkflowStages = ["init", "sources", "generate", "review", "save"] as const;
export type MemoWorkflowStage = typeof memoWorkflowStages[number];
export type PublicMemoWorkflowStage = MemoWorkflowStage | "unknown";

const stageSet = new Set<string>(memoWorkflowStages);

export function isMemoWorkflowStage(value: unknown): value is MemoWorkflowStage {
  return typeof value === "string" && stageSet.has(value);
}

export function publicMemoWorkflowStage(value: unknown): PublicMemoWorkflowStage {
  return isMemoWorkflowStage(value) ? value : "unknown";
}

export function memoWorkflowCopy(language: string) {
  const index = language === "en" ? 1 : language === "ur" ? 2 : 0;
  const labels: Record<MemoWorkflowStage, [string, string, string]> = {
    init: ["تثبيت الوقائع والطلبات", "Confirming facts and requested relief", "حقائق اور مطالبات کی تصدیق"],
    sources: ["جمع الأسانيد الموثقة", "Collecting verified legal sources", "تصدیق شدہ قانونی ماخذ جمع کرنا"],
    generate: ["صياغة المسودة", "Drafting the memorandum", "یادداشت کا مسودہ تیار کرنا"],
    review: ["مراجعة الدفوع والمصادر", "Reviewing arguments and sources", "دلائل اور ماخذ کا جائزہ"],
    save: ["حفظ المسودة للمراجعة", "Saving the draft for review", "مسودہ جائزے کے لیے محفوظ کرنا"],
  };
  return {
    labels: Object.fromEntries(memoWorkflowStages.map(stage => [stage, labels[stage][index]])) as Record<MemoWorkflowStage, string>,
    unknown: ["جارٍ التحقق من المرحلة", "Checking the current stage", "موجودہ مرحلے کی جانچ"][index],
    stageLabel: ["المرحلة الحالية", "Current stage", "موجودہ مرحلہ"][index],
    reference: ["رقم الطلب", "Request number", "درخواست نمبر"][index],
  };
}

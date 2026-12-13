'use strict';

function openAiError(_error) {
  return { status: 503, message: 'الخدمة غير متاحة مؤقتاً. يرجى عدم الدفع أو إعادة الدفع والمحاولة لاحقاً.' };
}

function openAiErrorDetails(error) {
  // Do not log provider messages, request bodies or headers: they can contain secrets.
  return {
    status: Number(error?.status || error?.response?.status || 0),
    code: String(error?.code || error?.error?.code || 'unknown'),
    requestId: error?.request_id || null,
  };
}

module.exports = { openAiError, openAiErrorDetails };

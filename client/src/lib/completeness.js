// Single source of truth for what makes a hypothesis "complete" and what makes
// the project ready to move forward. Every Excel component is represented here.

export const FIELD_LABELS = {
  priority: "Priority",
  status: "Status",
  clientQuestionIds: "Client question addressed",
  section: "Section",
  category: "Hypothesis Category",
  hypothesis: "Hypothesis",
  observations: "Observations / Reasons to believe",
  sources: "To be validated with",
  comments: "Comments",
};

// All required components (everything except Comments).
export const REQUIRED_KEYS = [
  "priority",
  "status",
  "clientQuestionIds",
  "section",
  "category",
  "hypothesis",
  "observations",
  "sources",
];

const isText = (v) => typeof v === "string" && v.trim() !== "";

// Is a single component filled in?
export function fieldFilled(h, key) {
  switch (key) {
    case "priority":
      return isText(h.priority);
    case "status":
      return isText(h.status);
    case "clientQuestionIds":
      return Array.isArray(h.clientQuestionIds) && h.clientQuestionIds.length > 0;
    case "section":
      return isText(h.section);
    case "category":
      return isText(h.category);
    case "hypothesis":
      return isText(h.hypothesis);
    case "observations":
      return isText(h.observations);
    case "sources":
      return Object.values(h.sources || {}).some(Boolean);
    case "comments":
      return isText(h.comments);
    default:
      return false;
  }
}

export function missingFields(h) {
  return REQUIRED_KEYS.filter((k) => !fieldFilled(h, k));
}

export function completedCount(h) {
  return REQUIRED_KEYS.length - missingFields(h).length;
}

export function isComplete(h) {
  return missingFields(h).length === 0;
}

// A client question is "addressed" once at least one COMPLETE hypothesis links to it.
export function isQuestionAddressed(question, hypotheses) {
  return hypotheses.some(
    (h) => isComplete(h) && (h.clientQuestionIds || []).includes(question.id)
  );
}

// Project-level gate.
export function gateStatus(questions, hypotheses) {
  const addressedIds = new Set(
    questions
      .filter((q) => isQuestionAddressed(q, hypotheses))
      .map((q) => q.id)
  );
  const unaddressed = questions.filter((q) => !addressedIds.has(q.id));
  return {
    total: questions.length,
    addressed: addressedIds.size,
    unaddressed,
    addressedIds,
    // Can only proceed once there is at least one question and all are addressed.
    canProceed: questions.length > 0 && unaddressed.length === 0,
  };
}

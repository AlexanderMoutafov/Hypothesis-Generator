// Shared domain constants for the hypothesis tracker.
export const PRIORITIES = ["High", "Medium", "Low"];

export const STATUSES = [
  "Not started",
  "In progress",
  "Validated",
  "Rejected",
  "On hold",
];

// The four "To be validated with" toggle columns.
export const SOURCE_KEYS = [
  "companyData",
  "marketBenchmarks",
  "internalInterviews",
  "qualInterviews",
];

export const SOURCE_LABELS = {
  companyData: "Company data",
  marketBenchmarks: "Market benchmarks",
  internalInterviews: "Internal interviews",
  qualInterviews: "Qual interviews",
};

export const COLUMNS = ["Applied", "Interview", "Offer", "Rejected"];

export const STATUS_LABELS = {
  Applied: "Applied",
  Interview: "Interview scheduled",
  Offer: "Technical round done",
  Rejected: "Rejected",
};

export const COLUMN_BORDERS = {
  Applied: "border-cyan-400",
  Interview: "border-amber-400",
  Offer: "border-blue-400",
  Rejected: "border-red-400",
};

export const STATUS_STYLES = {
  Applied: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-200",
  Interview: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  Offer: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
  Rejected: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200",
};

// What an empty column shows
export const EMPTY_COLUMN = {
  Applied: { icon: "📨", title: "Nothing applied yet", hint: "Add a job to start tracking." },
  Interview: { icon: "🗓️", title: "No interviews yet", hint: "Drag a card here when you get a call." },
  Offer: { icon: "🛠️", title: "No technical rounds yet", hint: "Drop a card here after a round." },
  Rejected: { icon: "📁", title: "Nothing here", hint: "Rejected applications land here." },
};

export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
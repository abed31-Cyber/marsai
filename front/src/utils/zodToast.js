import toast from "react-hot-toast";
import { t } from "@i18n";

export function toastZodError(zodError, options = {}) {
  const {
    title = t("Erreur de saisie"),
    limit = 3, // évite 15 toasts
  } = options;

  const issues = zodError?.issues || [];
  if (!issues.length) {
    toast.error(title);
    return;
  }

  // 1 toast global avec résumé (le plus lisible)
  const lines = issues.slice(0, limit).map((i) => `• ${i.message}`);
  const suffix = issues.length > limit ? `\n… +${issues.length - limit}` : "";
  toast.error(`${title}\n${lines.join("\n")}${suffix}`);
}

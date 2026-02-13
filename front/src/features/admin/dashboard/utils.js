import { t } from "@i18n";

export const safeNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const translateStatLabel = (label) => {
  const normalized = String(label || "")
    .trim()
    .toLowerCase();

  if (normalized === "homme" || normalized === "male") return t("Homme");
  if (normalized === "femme" || normalized === "female") return t("Femme");
  if (normalized === "non renseigné" || normalized === "non renseigne") return t("Non renseigné");
  return label;
};

export const getModerationLabel = (tab) => {
  if (tab === "films") return t("Films");
  if (tab === "comments") return t("Commentaires");
  return t("Notes");
};

export const renderModerationPrimary = (tab, row) => {
  if (tab === "films") return row.title || `Film #${row.id}`;
  if (tab === "comments") return row.content || t("(commentaire vide)");
  return `${t("Note")} ${row.score ?? "-"} / 10`;
};

export const renderModerationSecondary = (tab, row) => {
  if (tab === "films") {
    const status = row.selection_status || t("N/A");
    return `${t("Statut")}: ${status}`;
  }

  if (tab === "comments") {
    return `${t("Film")}: ${row?.film?.title || t("N/A")} | ${t("Jury")}: ${
      row.jury_user_id || t("N/A")
    }`;
  }

  return `${t("Film")}: ${row?.film?.title || t("N/A")} | ${t("Membre comité")}: ${
    row.comite_member_id || t("N/A")
  }`;
};

export const payloadPreview = (payload) => {
  if (!payload || typeof payload !== "object") return [];
  return Object.entries(payload)
    .filter(([key]) => key !== "collaborators")
    .slice(0, 4)
    .map(([key, value]) => {
      if (Array.isArray(value)) return `${key}: ${value.join(", ")}`;
      if (typeof value === "object" && value !== null) return `${key}: [objet]`;
      return `${key}: ${String(value)}`;
    });
};

export const getRequestType = (request) =>
  String(request?.request_type || request?.requested_payload?.request_type || "")
    .trim()
    .toUpperCase();

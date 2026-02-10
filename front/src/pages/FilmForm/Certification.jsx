import { t } from "@i18n";

function Certification({ register, errors }) {
  return (
    <>
      <p className="font-semibold tracking-wide text-[#FF5845] drop-shadow-sm -700 text-sm mb-2">
        {t("05. CERTIFICATIONS")}
      </p>
      
      <fieldset className="bg-white rounded-lg shadow-md p-8 space-y-4">
        <label className="flex items-start gap-3 text-xs text-gray-600 m-px">
          <input
            type="checkbox"
            {...register("rights_confirmed", { required: true })}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
          />
          <span>{t("Je certifie détenir les droits d'auteur de cette œuvre*.")}</span>
        </label>
        {errors.rights_confirmed && (
          <p className="text-red-300 text-xs">{errors.rights_confirmed.message}</p>
        )}

        <label className="flex items-start gap-3 text-xs text-gray-600 m-px">
          <input
            type="checkbox"
            {...register("rules_acceptation", { required: true })}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
          />
          <span>{t("J'accepte le règlement du festival*.")}</span>
        </label>
        {errors.rules_acceptation && (
          <p className="text-red-300 text-xs">{errors.rules_acceptation.message}</p>
        )}

        <label className="flex items-start gap-3 text-xs text-gray-600">
          <input
            type="checkbox"
            {...register("promo_consent")}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600"
          />
          <span>{t("J'autorise l'utilisation d'extraits à des fins de promotion.")}</span>
        </label>
      </fieldset>
    </>
  );
}

export default Certification;
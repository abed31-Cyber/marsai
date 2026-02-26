import { Users } from "lucide-react";
import AdminLayout from "../component/admin/AdminLayout";
import ComiteDistributionPanel from "../component/admin/ComiteDistributionPanel";
import { t } from "@i18n";

export default function AdminJuryDistribution() {
  return (
    <AdminLayout>
      <div className="min-h-screen selection:bg-cyan-500/30" style={{ backgroundColor: 'var(--theme-bg-deep)', color: 'var(--theme-text-primary)' }}>
        <div className="mx-auto max-w-[1600px] px-6 pb-10 pt-8 lg:px-8">
          <div className="mb-8 flex items-center gap-3">
            <div className="rounded bg-cyan-500/10 p-2 shadow-[0_0_15px_rgba(0,242,255,0.3)] border border-cyan-500/20">
              <Users className="h-6 w-6 text-t-primary" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-3xl font-black uppercase tracking-widest text-white lg:text-4xl">
                {t("Comite management")}
              </h1>
              <p className="font-mono text-xs text-t-muted">{t("Attribution des films")}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-t-surface/80 p-6">
            <ComiteDistributionPanel showHeader={false} />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

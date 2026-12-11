import { ArrowLeft, ShieldCheck } from "lucide-react";

import PageHeader from "../../../components/core/PageHeader";
import StatusPill from "../../../components/core/StatusPill";
import Surface from "../../../components/core/Surface";
import { useAuth } from "../../../context/useAuth";
import CredentialWallet from "../../credentials/components/CredentialWallet";


export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          backTo="/dashboard"
          backLabel={
            <>
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
            </>
          }
          eyebrow={
            <>
              <ShieldCheck className="h-4 w-4" />
              Account &amp; verification
            </>
          }
          title="Settings & Verification"
          description="Manage your public profile, mint credentials, and copy your GitHub README badge."
          actions={<StatusPill tone="violet">Tier 3–4 wallet</StatusPill>}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="space-y-4">
            <Surface variant="flat">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Account
              </p>
              <p className="mt-2 text-lg font-bold text-slate-900">
                {user?.full_name || "CareerOS user"}
              </p>
              <p className="mt-1 text-sm text-slate-600">{user?.email}</p>
              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                Your public badge uses your email as the stable profile handle.
                Toggle public visibility in the credential wallet to control who
                can see it.
              </div>
            </Surface>
          </aside>

          <CredentialWallet />
        </div>
      </div>
    </main>
  );
}
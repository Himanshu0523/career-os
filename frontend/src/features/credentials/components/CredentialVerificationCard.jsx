import { ExternalLink } from "lucide-react";

import CopyButton from "../../../components/core/CopyButton";
import StatusPill from "../../../components/core/StatusPill";
import Surface from "../../../components/core/Surface";


export default function CredentialVerificationCard({
  credential,
  verificationUrl,
}) {
  const valid = Boolean(credential.valid);
  const tierLabel =
    credential.evidence_tier === "defended"
      ? "Tier 4 • Architecture Defended"
      : "Tier 3 • Execution Verified";

  return (
    <Surface>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <span className="text-base font-extrabold text-violet-700">
          CareerOS Registry
        </span>
        <StatusPill tone={valid ? "emerald" : "rose"}>
          {valid ? "✓ Signature Valid" : "✕ Invalid or Revoked"}
        </StatusPill>
      </div>

      <div className="space-y-2 py-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">
          {tierLabel}
        </p>
        <h1 className="text-3xl font-extrabold text-slate-900">
          {credential.skill_name} — {credential.verified_score}%
        </h1>
        <p className="text-sm text-slate-600">
          Issued to{" "}
          <strong className="text-slate-900">{credential.holder_name}</strong>{" "}
          on {new Date(credential.issued_at).toLocaleDateString()}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 text-xs">
        <div>
          <p className="text-slate-400">Credential ID</p>
          <p className="mt-0.5 font-mono font-bold text-slate-800">
            {credential.credential_code}
          </p>
        </div>
        <div>
          <p className="text-slate-400">HMAC-SHA256 Fingerprint</p>
          <p className="mt-0.5 font-mono font-semibold text-slate-700">
            {credential.signature_fingerprint}...
          </p>
        </div>
        <div>
          <p className="text-slate-400">Proctoring Integrity</p>
          <p className="mt-0.5 font-semibold uppercase text-emerald-700">
            {credential.integrity_flag}
          </p>
        </div>
        <div>
          <p className="text-slate-400">Holder Handle</p>
          <p className="mt-0.5 font-semibold text-slate-800">
            @{credential.holder_username || "verified"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-5">
        <a
          href={credential.linkedin_add_url}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm"
        >
          Add to LinkedIn <ExternalLink className="ml-1 inline h-3.5 w-3.5" />
        </a>
        <CopyButton
          text={verificationUrl}
          label="Copy Verification Link"
          copiedLabel="✓ Link Copied"
          variant="button"
        />
      </div>

      {!valid && (
        <div className="mt-5 rounded-xl border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          This credential is revoked or its signature no longer matches the
          stored record. Do not treat it as proof of verification.
        </div>
      )}
    </Surface>
  );
}
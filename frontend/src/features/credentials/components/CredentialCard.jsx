import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";

import StatusPill from "../../../components/core/StatusPill";
import { CREDENTIAL_TIER_TONES } from "../constants";


export default function CredentialCard({ credential }) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-slate-900">
              {credential.skill_name} — {credential.verified_score}%
            </p>
            <p className="font-mono text-[11px] text-slate-400">
              {credential.credential_code}
            </p>
          </div>
          <StatusPill
            tone={CREDENTIAL_TIER_TONES[credential.evidence_tier] || "slate"}
            className="px-2 py-0.5 text-[10px]"
          >
            {credential.evidence_tier}
          </StatusPill>
        </div>
        <p className="text-[11px] text-slate-500">
          {new Date(credential.issued_at).toLocaleDateString()} •{" "}
          {credential.integrity_flag}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <a
          href={credential.linkedin_add_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800"
        >
          Add to LinkedIn <ExternalLink className="h-3 w-3" />
        </a>
        <Link
          to={credential.verify_path}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-violet-700 hover:bg-violet-50"
        >
          Verify
        </Link>
      </div>
    </article>
  );
}
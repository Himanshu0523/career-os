import { Loader2, ShieldCheck } from "lucide-react";

import StatePanel from "../../../components/core/StatePanel";
import Surface from "../../../components/core/Surface";
import useCredentialWallet from "../hooks/useCredentialWallet";
import BadgeSnippet from "./BadgeSnippet";
import CredentialCard from "./CredentialCard";
import PublicProfileToggle from "./PublicProfileToggle";


export default function CredentialWallet({ eligibleSkills = [] }) {
  const {
    credentials,
    skills,
    selectedSkill,
    setSelectedSkill,
    isPublic,
    issuing,
    loading,
    error,
    badgeMarkdown,
    badgeSrc,
    issue,
    togglePublic,
  } = useCredentialWallet(eligibleSkills);

  return (
    <Surface as="section">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-violet-600" />
            Verified Credentials &amp; GitHub Badge
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Mint tamper-proof HMAC-SHA256 credentials for Tier 3–4 skills and
            embed your live readiness badge on GitHub.
          </p>
        </div>

        <PublicProfileToggle isPublic={isPublic} onToggle={togglePublic} />
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                Issued credentials
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {credentials.length
                  ? `${credentials.length} active credential${
                      credentials.length !== 1 ? "s" : ""
                    }`
                  : "No credentials yet"}
              </p>
            </div>

            {skills.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedSkill}
                  onChange={(event) => setSelectedSkill(event.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
                >
                  {skills.map((skill) => (
                    <option key={skill} value={skill}>
                      {skill}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!selectedSkill || issuing}
                  onClick={issue}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm disabled:opacity-50"
                >
                  {issuing ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Signing...
                    </span>
                  ) : (
                    "Issue Credential"
                  )}
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <StatePanel
              state="loading"
              title="Loading credentials..."
              description="Fetching your signed credentials and eligible skills."
            />
          ) : credentials.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {credentials.map((credential) => (
                <CredentialCard
                  key={credential.credential_code}
                  credential={credential}
                />
              ))}
            </div>
          ) : (
            <StatePanel
              title="No credentials yet"
              description="Pass a PR review, SEV-1 incident, live coding, system design, or voice defense to mint your first signed credential."
            />
          )}
        </div>

        <BadgeSnippet src={badgeSrc} markdown={badgeMarkdown} />
      </div>
    </Surface>
  );
}
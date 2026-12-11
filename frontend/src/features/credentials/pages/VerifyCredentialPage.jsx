import { Link, useParams } from "react-router-dom";

import PageHeader from "../../../components/core/PageHeader";
import StatePanel from "../../../components/core/StatePanel";
import CredentialVerificationCard from "../components/CredentialVerificationCard";
import useCredentialVerification from "../hooks/useCredentialVerification";


export default function VerifyCredentialPage() {
  const { credentialCode } = useParams();
  const { credential, loading, error } = useCredentialVerification(
    credentialCode
  );

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
        <StatePanel
          state="loading"
          title="Verifying signature..."
          description="Checking the credential against its stored integrity record."
        />
      </main>
    );
  }

  if (error || !credential) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
        <div className="w-full max-w-lg">
          <StatePanel
            state="error"
            title="Credential not found"
            description={error}
            action={
              <Link
                to="/"
                className="inline-flex rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
              >
                Back to CareerOS
              </Link>
            }
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <PageHeader
          title="Credential Verification"
          description="A tamper-evident check of this CareerOS credential and its HMAC-SHA256 signature."
        />
        <div className="mt-6">
          <CredentialVerificationCard
            credential={credential}
            verificationUrl={window.location.href}
          />
        </div>
      </div>
    </main>
  );
}
import { useEffect, useState } from "react";

import { verifyCredential } from "../api/credentialApi";


export default function useCredentialVerification(credentialCode) {
  const [credential, setCredential] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        setCredential(await verifyCredential(credentialCode));
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.detail || "Unable to verify this credential."
          );
        }
        setCredential(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    if (credentialCode) load();
    return () => {
      active = false;
    };
  }, [credentialCode]);

  return { credential, loading, error };
}
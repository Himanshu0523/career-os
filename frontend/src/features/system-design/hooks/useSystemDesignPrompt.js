import { useCallback, useEffect, useState } from "react";

import { getSystemDesignPrompt } from "../api/systemDesignApi";


export default function useSystemDesignPrompt(promptId) {
  const [prompt, setPrompt] = useState(null);
  const [loading, setLoading] = useState(Boolean(promptId));
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!promptId) {
      setPrompt(null);
      setLoading(false);
      setError("");
      return;
    }

    setLoading(true);
    setError("");

    try {
      setPrompt(await getSystemDesignPrompt(promptId));
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load this system design prompt."
      );
      setPrompt(null);
    } finally {
      setLoading(false);
    }
  }, [promptId]);

  useEffect(() => {
    // Initial data fetch; loading/error are seeded by useState.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  return { prompt, loading, error, reload: load };
}
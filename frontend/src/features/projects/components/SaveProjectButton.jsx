
import { useState } from "react";
import { saveProject } from "../../../services/projectService";

export default function SaveProjectButton({
  projectId,
  initiallySaved = false,
}) {
  const [saved, setSaved] = useState(initiallySaved);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
      if (saved || loading) return;

      try {
        setLoading(true);
        setError("");

        await saveProject(projectId);
        setSaved(true);
      } catch (err) {
        // The backend returns the existing record for duplicate saves.
        // A failed request should remain retryable.
        setError(
          err.response?.data?.detail || "Unable to save project."
        );
      } finally {
        setLoading(false);
      }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSave}
        disabled={saved || loading}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading
          ? "Saving..."
          : saved
            ? "Saved"
            : "Save Project"}
      </button>

      {error && (
        <p className="mt-2 text-xs text-red-400">{error}</p>
      )}
    </div>
  );
}
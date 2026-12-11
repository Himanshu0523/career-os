import { useState } from "react";

import { submitSystemDesign } from "../api/systemDesignApi";
import { SYSTEM_DESIGN_LIMITS } from "../constants";


export default function useSystemDesignSubmission(
  promptId,
  initialMermaid = ""
) {
  const [mermaid, setMermaid] = useState(initialMermaid);
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    setError("");

    if (
      mermaid.trim().length < SYSTEM_DESIGN_LIMITS.diagramMin ||
      notes.trim().length < SYSTEM_DESIGN_LIMITS.notesMin
    ) {
      setError("Add a diagram and at least 50 characters of trade-off notes.");
      return false;
    }

    setSubmitting(true);

    try {
      setResult(
        await submitSystemDesign(promptId, {
          mermaid_diagram: mermaid,
          architecture_notes: notes,
        })
      );
      return true;
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to submit your architecture for review."
      );
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setMermaid(initialMermaid);
    setNotes("");
    setResult(null);
    setError("");
  }

  return {
    mermaid,
    setMermaid,
    notes,
    setNotes,
    result,
    submitting,
    error,
    submit,
    reset,
  };
}
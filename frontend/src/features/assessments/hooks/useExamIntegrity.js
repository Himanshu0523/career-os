import { useCallback, useEffect, useRef, useState } from "react";
import api from "../../../services/api";

const WARNING_MESSAGES = {
  tab_hidden: "Tab switch detected and logged for exam integrity.",
  window_blur: "Window focus left the exam screen.",
  paste_detected: "Clipboard paste detected and flagged.",
  fullscreen_exit: "Fullscreen mode exited during active exam.",
};

export function useExamIntegrity({
  attemptId,
  questionIndex = 0,
  enabled = true,
}) {
  const [violationCount, setViolationCount] = useState(0);
  const [lastWarning, setLastWarning] = useState("");
  const queueRef = useRef([]);
  const questionRef = useRef(questionIndex);

  useEffect(() => {
    questionRef.current = questionIndex;
  }, [questionIndex]);

  const flushQueue = useCallback(async () => {
    if (!attemptId || queueRef.current.length === 0) return;

    const batch = queueRef.current.splice(0, 25);
    try {
      await api.post(`/assessments/attempts/${attemptId}/telemetry`, {
        events: batch,
      });
    } catch {
      // Never block exam progression on a telemetry hiccup.
    }
  }, [attemptId]);

  useEffect(() => {
    if (!enabled || !attemptId) return;

    const record = (eventType, meta = {}) => {
      queueRef.current.push({
        event_type: eventType,
        question_index: questionRef.current,
        meta,
      });
      setViolationCount((count) => count + 1);
      setLastWarning(WARNING_MESSAGES[eventType] || "Integrity event logged.");
    };

    const onVisibilityChange = () => {
      if (document.hidden) record("tab_hidden");
    };

    const onBlur = () => record("window_blur");
    const onPaste = () => record("paste_detected");
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) record("fullscreen_exit");
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onBlur);
    document.addEventListener("paste", onPaste);
    document.addEventListener("fullscreenchange", onFullscreenChange);

    const intervalId = window.setInterval(flushQueue, 4000);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("paste", onPaste);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.clearInterval(intervalId);
      flushQueue();
    };
  }, [attemptId, enabled, flushQueue]);

  return { violationCount, lastWarning };
}
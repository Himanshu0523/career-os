import { useCallback, useEffect, useState } from "react";

import { useAuth } from "../../../context/useAuth";
import {
  getCredentials,
  getMySkills,
  issueCredential,
  setPublicProfile,
} from "../api/credentialApi";
import { CREDENTIAL_MIN_SCORE } from "../constants";


export default function useCredentialWallet(eligibleSkills = []) {
  const { user } = useAuth();

  const [credentials, setCredentials] = useState([]);
  const [skills, setSkills] = useState(eligibleSkills);
  const [selectedSkill, setSelectedSkill] = useState(
    eligibleSkills[0] || ""
  );
  const [isPublic, setIsPublic] = useState(Boolean(user?.is_public_profile));
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [error, setError] = useState("");

  const apiBase =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";
  const apiOrigin = apiBase.replace(/\/api\/v1\/?$/, "");
  const identifier = encodeURIComponent(user?.email || "");
  const badgeSrc = `${apiOrigin}/u/${identifier}/badge.svg?v=${
    isPublic ? "public" : "private"
  }`;
  const badgeMarkdown = user?.email
    ? `[![CareerOS Verified](${apiOrigin}/u/${identifier}/badge.svg)](${window.location.origin}/u/${identifier})`
    : "";

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [credentialResponse, skillsResponse] = await Promise.all([
        getCredentials(),
        eligibleSkills.length ? Promise.resolve(null) : getMySkills(),
      ]);

      setCredentials(credentialResponse);

      if (!eligibleSkills.length && skillsResponse) {
        const available = skillsResponse
          .filter(
            (skill) =>
              Number(skill.assessment_score || 0) >= CREDENTIAL_MIN_SCORE ||
              skill.proficiency_level === "advanced"
          )
          .map((skill) => skill.skill_name);

        setSkills(available);
        setSelectedSkill((current) => current || available[0] || "");
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load your credentials."
      );
    } finally {
      setLoading(false);
    }
  }, [eligibleSkills.length]);

  useEffect(() => {
    // Initial data fetch; loading/error are seeded by useState.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function issue() {
    if (!selectedSkill) return;

    setIssuing(true);
    setError("");

    try {
      await issueCredential(selectedSkill);
      setCredentials(await getCredentials());
    } catch (err) {
      setError(
        err.response?.data?.detail || "Could not issue this credential."
      );
    } finally {
      setIssuing(false);
    }
  }

  async function togglePublic() {
    setError("");

    try {
      const data = await setPublicProfile(!isPublic);
      setIsPublic(data.is_public_profile);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Could not update your public profile."
      );
    }
  }

  return {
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
    refresh: load,
  };
}
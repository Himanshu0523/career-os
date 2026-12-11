import api from "../../../services/api";


export function getCredentials() {
  return api.get("/credentials/me").then((response) => response.data);
}

export function issueCredential(skillName) {
  return api
    .post("/credentials/issue", { skill_name: skillName })
    .then((response) => response.data);
}

export function getMySkills() {
  return api.get("/my-skills").then((response) => response.data);
}

export function setPublicProfile(isPublic) {
  return api
    .patch("/profile/public", { is_public_profile: isPublic })
    .then((response) => response.data);
}

export function verifyCredential(credentialCode) {
  return api
    .get(`/verify/${credentialCode}`)
    .then((response) => response.data);
}
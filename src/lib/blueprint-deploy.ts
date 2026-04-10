export const BLUEPRINT_REPO_URL =
  "https://github.com/render-examples/render-tanstack-demo";

export function getBlueprintDeployUrl(): string {
  const u = new URL("https://render.com/deploy");
  u.searchParams.set("repo", BLUEPRINT_REPO_URL);
  return u.toString();
}

export function renderSignupUrlWithUtms(): string {
  const params = new URLSearchParams({
    utm_source: "github",
    utm_medium: "referral",
    utm_campaign: "ojus_demos",
    utm_content: "footer_link",
  });
  return `https://render.com/register?${params.toString()}`;
}

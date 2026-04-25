// Top bar: GitHub (favicon), Deploy to Render, Sign up (UTMs), theme toggle — right-aligned.

import { Link as DdsLink } from "render-dds";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BLUEPRINT_REPO_URL, getBlueprintDeployUrl, renderSignupUrlWithUtms } from "@/lib/blueprint-deploy";

const GITHUB_FAVICON = "https://github.githubassets.com/favicons/favicon.png";

export function AppHeader() {
  return (
    <header className="flex flex-wrap items-center justify-end gap-3 border-b border-border px-4 py-2">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <a
          href={BLUEPRINT_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-sm p-0.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="View on GitHub"
          aria-label="View on GitHub"
        >
          <img
            src={GITHUB_FAVICON}
            alt=""
            width={20}
            height={20}
            className="h-5 w-5 dark:invert"
          />
        </a>
        <a href={getBlueprintDeployUrl()} target="_blank" rel="noopener noreferrer">
          <img
            src="https://render.com/images/deploy-to-render-button.svg"
            alt="Deploy to Render"
            width={175}
            height={40}
            className="h-8 w-auto"
          />
        </a>
        <DdsLink href={renderSignupUrlWithUtms("navbar_button")} variant="default">
          Sign up on Render
        </DdsLink>
      </div>
      <ThemeToggle />
    </header>
  );
}

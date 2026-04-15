// Top bar: GitHub, Deploy to Render, Sign up (UTMs), theme toggle.

import { Link as DdsLink } from "render-dds";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BLUEPRINT_REPO_URL, getBlueprintDeployUrl, renderSignupUrlWithUtms } from "@/lib/blueprint-deploy";

export function AppHeader() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-2">
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={BLUEPRINT_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-primary underline underline-offset-2 hover:text-foreground"
        >
          GitHub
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

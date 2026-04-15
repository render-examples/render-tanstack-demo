// Footer: GitHub and stack line with Sign up on Render.

import { Link as DdsLink } from "render-dds";
import { BLUEPRINT_REPO_URL, renderSignupUrlWithUtms } from "@/lib/blueprint-deploy";

export function AppFooter() {
  return (
    <footer className="border-t border-border py-6">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4">
        <p className="text-center text-xs text-muted-foreground">
          <a
            href={BLUEPRINT_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground"
          >
            GitHub
          </a>
          {" · "}
          Built with TanStack Query · TanStack Table ·{" "}
          <DdsLink href={renderSignupUrlWithUtms("footer_link")} variant="default">
            Sign up on Render
          </DdsLink>
        </p>
      </div>
    </footer>
  );
}

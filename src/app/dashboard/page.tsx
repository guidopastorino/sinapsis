import { OverviewView } from "./overview-view";

// Until a new user creates a company, the layout shows the onboarding instead of
// this page, so Next.js cannot check that it opens instantly.
export const instant = false;

export default function DashboardPage() {
  return <OverviewView />;
}

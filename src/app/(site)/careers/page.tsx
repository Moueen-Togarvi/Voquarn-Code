import { PageStructuredData } from "@/components/seo/page-structured-data";
import { getJobOpenings, localPreview } from "@/lib/data";
import { CareersClient } from "./careers-client";

// Regenerated hourly so admin edits to job openings reach the live site
// without a redeploy.
export const revalidate = 3600;

export default async function CareersPage() {
  const jobs = await getJobOpenings();
  return (
    <>
      <PageStructuredData path="/careers" name="Careers" description="Open roles at Voquarn Code" type="CollectionPage" />
      <CareersClient jobs={jobs} preview={localPreview} />
    </>
  );
}

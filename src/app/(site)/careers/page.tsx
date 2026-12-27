import { PageStructuredData } from "@/components/seo/page-structured-data";
import { getJobOpenings, localPreview } from "@/lib/data";
import { CareersClient } from "./careers-client";

export default async function CareersPage() {
  const jobs = await getJobOpenings();
  return (
    <>
      <PageStructuredData path="/careers" name="Careers" description="Open roles at Voquarn Code" type="CollectionPage" />
      <CareersClient jobs={jobs} preview={localPreview} />
    </>
  );
}

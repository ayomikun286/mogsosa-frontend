
import { useEffect, useState } from "react";

import SiteHeader from "../../components/public/layout/SiteHeader.jsx";
import SiteFooter from "../../components/public/layout/SiteFooter.jsx";
import HeroReuse from "../../components/public/layout/heroReuse.jsx";

import VerifiedRecordsSection from "../../sections/public/VerifiedRecordsSection.jsx";
import ArchiveCollectionsSection from "../../sections/public/ArchiveCollectionsSection.jsx";
import ArchivePreviewSection from "../../sections/public/ArchivePreviewSection.jsx";
import ShareArchiveBannerSection from "../../sections/public/ShareArchiveBannerSection.jsx";

import PageTitle from "../../components/public/ui/PageTittle.jsx";

import { getPublishedHeritage } from "../../services/admin/heritageService.js";

const Heritage = () => {
  const [records, setRecords] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHeritage = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPublishedHeritage({
          page: 1,
          limit: 100,
          collectionType: "all",
        });

        setRecords(response.records || []);
      } catch (error) {
        console.error("Public Heritage fetch error:", error);
        setError(error.message || "Unable to load the Heritage archive.");
      } finally {
        setLoading(false);
      }
    };

    fetchHeritage();
  }, []);

  return (
    <div>
      <PageTitle title="Heritage | MOGSOSA" />

      <SiteHeader />

      <HeroReuse
        pageTitle="Heritage"
        eyeBrow="PRESERVING OUR STORY"
        description="Photographs, stories and memories from every generation."
        breadcrumbLabel="Our Heritage"
      />

      <VerifiedRecordsSection />

      <ArchiveCollectionsSection
        records={records}
        loading={loading}
        selectedCollection={selectedCollection}
        onSelectCollection={setSelectedCollection}
      />

      {error && (
        <div className="bg-ivory-50 px-6 py-8 text-center">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <ArchivePreviewSection
        records={records}
        loading={loading}
        selectedCollection={selectedCollection}
      />

      <ShareArchiveBannerSection />

      <SiteFooter />
    </div>
  );
};

export default Heritage;

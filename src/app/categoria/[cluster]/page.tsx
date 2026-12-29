import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export async function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster } = await params;
  const def = getClusterById(cluster);
  if (!def) return { title: "Categoría no encontrada", robots: { index: false, follow: false } };

  const canonical = `${SITE_URL}/categoria/${def.id}/`;
  return {
    title: `${def.name} — Comparativas y Guías`,
    description: def.description,
    alternates: { canonical },
  };
}

export default async function ClusterPage({
  params,
  searchParams,
}: {
  params: Promise<{ cluster: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { cluster } = await params;
  const { page } = await searchParams;
  const def = getClusterById(cluster);
  if (!def) notFound();

  const articles = getPublishedArticlesByCluster(def.id);
  const currentPage = Math.max(1, Number(page || "1") || 1);

  return (
    <ClusterHubView
      cluster={def}
      title={`${def.name}.`}
      description={def.description}
      articles={articles}
      basePath={`/categoria/${def.id}/`}
      currentPage={currentPage}
      pageSize={24}
    />
  );
}

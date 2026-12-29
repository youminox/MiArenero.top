import type { Metadata } from "next";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import ClusterHubView from "@/components/ClusterHubView";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Areneros — ${SITE_DOMAIN}`,
  description: `Explora todas las comparativas de areneros infantiles, mesas sensoriales, sacos de arena, fundas protectoras y guías de mantenimiento activas en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default async function GuiasPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = Math.max(1, Number(page || "1") || 1);
  const articles = getPublishedArticleIndex().sort((a, b) => {
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  return (
    <ClusterHubView
      title="Guías y comparativas."
      description="Archivo completo de análisis de productos reales en Amazon, comparativas cara a cara y guías prácticas sobre mantenimiento, higiene antigatos y juegos Montessori en arena."
      articles={articles}
      basePath="/guias/"
      currentPage={currentPage}
      pageSize={24}
    />
  );
}

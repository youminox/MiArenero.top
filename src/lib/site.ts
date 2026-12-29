export const SITE_DOMAIN = "MiArenero.top";
export const SITE_NAME = "MiArenero.top";
export const SITE_URL = "https://miarenero.top";
export const SITE_TAGLINE =
  "Guía de Areneros Infantiles, Mesas Sensoriales y Calculadora de Arena en Español";
export const LAUNCH_DATE_ISO = "2026-12-29";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialSite: "https://charlielingan.com",
} as const;

export interface ClusterDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  icon: string;
}

export const CLUSTERS: ClusterDefinition[] = [
  {
    id: "areneros-madera-jardin",
    name: "Areneros de Madera para Jardín y Patio",
    shortName: "Areneros de Madera",
    description:
      "Análisis y rankings de areneros infantiles de madera de abeto, pino FSC y cedro con toldo UV ajustable, bancos abatibles convertibles en tapa y diseño barco pirata en Amazon: Outsunny, Gaspo, KidKraft, Plum, EXIT y Wickey.",
    accent: "#c8101a",
    icon: "🪵",
  },
  {
    id: "areneros-plastico-conchas",
    name: "Areneros de Plástico, Conchas y Portátiles",
    shortName: "Plástico y Conchas",
    description:
      "Comparativas de areneros infantiles con tapa rígida, conchas dobles 2 en 1 agua y arena y modelos ligeros para terrazas y balcones: Little Tikes Turtle, Step2, Smoby, BIG Sandy y Simplay3.",
    accent: "#0a2a9c",
    icon: "🐚",
  },
  {
    id: "mesas-sensoriales-agua-arena",
    name: "Mesas Sensoriales y de Agua y Arena",
    shortName: "Mesas Sensoriales",
    description:
      "Mesas de actividades de agua y arena, mesas Montessori de madera con cubetas extraíbles y circuitos hidráulicos de canales: Step2 Cascading Cove, Little Tikes Spiralin' Seas, AquaPlay, BIG Waterplay, Smoby y Costway.",
    accent: "#0a2a9c",
    icon: "💧",
  },
  {
    id: "cocinitas-barro-zonas-juego",
    name: "Cocinitas de Barro Exterior y Zonas de Juego",
    shortName: "Cocinitas y Zonas",
    description:
      "Cocinitas de barro exterior (mud kitchens) con grifo funcional, mesas de picnic infantiles con arenero oculto, losetas drenantes y velas de sombra UV para jardines y patios: Plum, TP Toys, Outsunny, EXIT y KidKraft.",
    accent: "#7a4a00",
    icon: "🏡",
  },
  {
    id: "arena-infantil-silice-cinetica",
    name: "Arena Infantil, Sílice Lavada y Arena Cinética",
    shortName: "Arena y Sílice",
    description:
      "Guías de sacos de arena de sílice lavada certificada EN 71, arena blanca fina libre de polvo, Quikrete Play Sand, Crayola y kits de arena cinética moldeable Kinetic Sand y Super Sand para interior.",
    accent: "#7a4a00",
    icon: "⏳",
  },
  {
    id: "cubiertas-fundas-proteccion-arenero",
    name: "Cubiertas Impermeables, Geotextiles y Limpieza",
    shortName: "Fundas y Protección",
    description:
      "Fundas impermeables Oxford 420D/600D a medida, mallas geotextiles drenantes antihierbas, lasur ecológico EN 71-3, cribas limpiadoras y soluciones eficaces contra gatos, lluvia, moho e insectos.",
    accent: "#100d0c",
    icon: "🛡️",
  },
  {
    id: "juguetes-excavadoras-accesorios-arena",
    name: "Excavadoras, Camiones y Juguetes de Arena",
    shortName: "Juguetes y Excavadoras",
    description:
      "Excavadoras de asiento 360° Rolly Toys, camiones volquete Bruder, Lena y Tonka, juguetes reciclados sin BPA Green Toys, herramientas ergonómicas Hape, Quut, Spielstabil y sets creativos Melissa & Doug.",
    accent: "#c8101a",
    icon: "🚜",
  },
];

export function getClusterById(id: string): ClusterDefinition | undefined {
  return CLUSTERS.find((c) => c.id === id);
}

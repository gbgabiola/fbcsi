export const church = {
  name: "Fundamental Baptist Church",
  title: "Fundamental Baptist Church | San Isidro, San Fernando",
  description:
    "Plan a visit to Fundamental Baptist Church in San Isidro, San Fernando, Pampanga. Find Sunday worship times, directions, and Baptist beliefs.",
  url:
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://fbcsi.vercel.app"),
  logo: "/fbcsi-logo.jpg",
  facebook: "https://www.facebook.com/fbcsi4Christ",
  map: "https://maps.app.goo.gl/7hfevm2YGM75h9829",
  village: "San Isidro Village",
  street: "3M35+RHW, Sampaguita Main Road",
  locality: "San Fernando",
  region: "Pampanga",
} as const;

export const churchContact: {
  phone?: { label: string; dial: string };
  email?: string;
  youtube?: string;
  instagram?: string;
} = {
  phone: { label: "+63 992 620 2638", dial: "+639926202638" },
  email: "fbcsi1982@gmail.com",
};

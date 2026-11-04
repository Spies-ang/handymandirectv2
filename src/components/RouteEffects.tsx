import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trades, cities } from "@/data/seoData";

const SITE = "Handyman Direct";
const DEFAULT_TITLE = "Handyman Direct | Verified Contractors in South Africa";

const STATIC_TITLES: Record<string, string> = {
  "/": DEFAULT_TITLE,
  "/faq": `Frequently Asked Questions | ${SITE}`,
  "/contractors": `Join as a Contractor | ${SITE}`,
  "/book": `Post a Job | ${SITE}`,
  "/login": `Sign In | ${SITE}`,
  "/signup": `Create an Account | ${SITE}`,
  "/contractor/signup": `Contractor Sign Up | ${SITE}`,
  "/forgot-password": `Forgot Password | ${SITE}`,
  "/reset-password": `Reset Password | ${SITE}`,
  "/dashboard": `My Dashboard | ${SITE}`,
  "/dashboard/requests": `My Requests | ${SITE}`,
  "/dashboard/invoices": `My Invoices | ${SITE}`,
  "/dashboard/profile": `My Account | ${SITE}`,
  "/dashboard/post-job": `Post a Job | ${SITE}`,
};

const titleFor = (path: string): string => {
  if (STATIC_TITLES[path]) return STATIC_TITLES[path];
  const parts = path.split("/").filter(Boolean);
  const trade = (slug?: string) => trades.find((t) => t.slug === slug);
  const city = (slug?: string) => cities.find((c) => c.slug === slug);
  if (parts[0] === "trade" && trade(parts[1])) return `${trade(parts[1])!.name} Services Near You | ${SITE}`;
  if (parts[0] === "area" && city(parts[1])) {
    if (parts[2] && trade(parts[2])) return `${trade(parts[2])!.name} Services in ${city(parts[1])!.name} | ${SITE}`;
    return `Trusted Contractors in ${city(parts[1])!.name} | ${SITE}`;
  }
  if (parts[0] === "contractor") return `Contractor Dashboard | ${SITE}`;
  if (parts[0] === "admin") return `Admin | ${SITE}`;
  return DEFAULT_TITLE;
};

/** Scrolls to the top on every page change (keeps in-page #anchors working) and sets the browser tab title. */
const RouteEffects = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    document.title = titleFor(pathname);
  }, [pathname]);

  return null;
};

export default RouteEffects;

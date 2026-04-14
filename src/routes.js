export const ROUTES = {
  home: "/",
  pdfStudio: "/pdf-studio",
  resumeGenerator: "/resume-generator",
  quickNotes: "/quick-notes",
  quickFiles: "/quick-files"
};

export function getRouteHref(route) {
  return `#${route}`;
}

function normalizeRouteCandidate(candidate) {
  const text = (candidate || "").trim();
  if (!text) {
    return "";
  }

  if (text.startsWith("/")) {
    return text.toLowerCase();
  }

  return `/${text.toLowerCase()}`;
}

export function getRouteFromHash(hash) {
  const normalizedHash = hash?.startsWith("#") ? hash.slice(1) : hash || "";
  const normalizedCandidate = normalizeRouteCandidate(
    decodeURIComponent(normalizedHash || "")
  );

  if (
    normalizedCandidate === ROUTES.pdfStudio ||
    normalizedCandidate === ROUTES.resumeGenerator ||
    normalizedCandidate === ROUTES.quickNotes ||
    normalizedCandidate === ROUTES.quickFiles ||
    normalizedCandidate === ROUTES.home ||
    normalizedCandidate === ""
  ) {
    return normalizedCandidate || ROUTES.home;
  }

  return ROUTES.home;
}

export function navigateToRoute(route) {
  if (typeof window === "undefined") {
    return;
  }

  const nextRoute = normalizeRouteCandidate(route) || ROUTES.home;
  const nextHash = `#${nextRoute}`;

  if (window.location.hash === nextHash) {
    window.dispatchEvent(new Event("hashchange"));
    return;
  }

  window.location.hash = nextRoute;
}

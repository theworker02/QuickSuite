import { useEffect, useState } from "react";
import HomePage from "./pages/HomePage";
import PdfStudioPage from "./pages/PdfStudioPage";
import ResumeGeneratorPage from "./pages/ResumeGeneratorPage";
import QuickNotesPage from "./pages/QuickNotesPage";
import QuickFilesPage from "./pages/QuickFilesPage";
import { ROUTES, getRouteFromHash } from "./routes";

function renderRoute(route) {
  if (route === ROUTES.pdfStudio) {
    return <PdfStudioPage />;
  }

  if (route === ROUTES.resumeGenerator) {
    return <ResumeGeneratorPage />;
  }

  if (route === ROUTES.quickNotes) {
    return <QuickNotesPage />;
  }

  if (route === ROUTES.quickFiles) {
    return <QuickFilesPage />;
  }

  return <HomePage />;
}

export default function App() {
  const [route, setRoute] = useState(() => getRouteFromHash(window.location.hash));

  useEffect(() => {
    function handleHashChange() {
      setRoute(getRouteFromHash(window.location.hash));
    }

    window.addEventListener("hashchange", handleHashChange);

    if (!window.location.hash) {
      window.history.replaceState(null, "", "#/");
      setRoute(ROUTES.home);
    }

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return (
    <div key={route} className="route-transition-shell">
      {renderRoute(route)}
    </div>
  );
}

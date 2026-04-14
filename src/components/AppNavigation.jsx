import { Button, Card, Flex } from "@radix-ui/themes";
import { ROUTES, navigateToRoute } from "../routes";
import quicksuiteLogo from "../assets/quicksuite-logo.png";

const NAV_ITEMS = [
  { route: ROUTES.pdfStudio, label: "QuickPDF" },
  { route: ROUTES.resumeGenerator, label: "QuickResume" },
  { route: ROUTES.quickNotes, label: "QuickNotes" },
  { route: ROUTES.quickFiles, label: "QuickFiles" }
];

export default function AppNavigation({ currentRoute }) {
  return (
    <Card size="2" className="app-nav-card">
      <Flex
        direction={{ initial: "column", sm: "row" }}
        justify="between"
        align={{ initial: "start", sm: "center" }}
        gap="3"
      >
        <button
          type="button"
          className="app-brand"
          onClick={() => navigateToRoute(ROUTES.home)}
          aria-label="Go to home"
        >
          <img src={quicksuiteLogo} alt="QuickSuite logo" className="app-brand-logo" />
        </button>

        <Flex gap="2" wrap="wrap">
          {NAV_ITEMS.map((item) => (
            <Button
              key={item.route}
              size="2"
              variant={currentRoute === item.route ? "solid" : "surface"}
              color={currentRoute === item.route ? "sky" : "gray"}
              className="action-button nav-button"
              onClick={() => navigateToRoute(item.route)}
            >
              {item.label}
            </Button>
          ))}
        </Flex>
      </Flex>
    </Card>
  );
}

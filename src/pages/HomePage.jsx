import { Badge, Box, Button, Card, Container, Flex, Grid, Heading, Text } from "@radix-ui/themes";
import AppNavigation from "../components/AppNavigation";
import { ROUTES, navigateToRoute } from "../routes";

const TOOLS = [
  {
    route: ROUTES.pdfStudio,
    title: "QuickPDF",
    description:
      "Generate documents, read uploaded PDFs, place signatures, and draft the send-off email."
  },
  {
    route: ROUTES.resumeGenerator,
    title: "QuickResume",
    description:
      "Fill out your resume details, generate a polished PDF, preview it, and download it in one place."
  },
  {
    route: ROUTES.quickNotes,
    title: "QuickNotes",
    description:
      "Organize messy notes into a clean executive summary and export a polished PDF brief."
  },
  {
    route: ROUTES.quickFiles,
    title: "QuickFiles",
    description:
      "Convert common formats fast: PDF to Word, PNG to JPG, and plain text into a polished PDF."
  }
];

export default function HomePage() {
  return (
    <Box className="app-shell">
      <Container size="4">
        <Flex direction="column" gap="6">
          <AppNavigation currentRoute={ROUTES.home} />

          <Box className="page-header page-header-home">
              <Flex direction="column" gap="3" className="home-page-header-copy">
                <Badge size="2" variant="soft" color="sky">
                  Workspace hub
                </Badge>
              <Heading size="8" className="page-header-title">
                Document Toolkit
              </Heading>
              <Text size="3" color="gray" className="page-header-text">
                Jump into QuickPDF, QuickResume, QuickNotes, or QuickFiles. Every tool
                lives in the same project and connects back through this home page.
              </Text>
            </Flex>
          </Box>

          <Grid
            columns={{ initial: "1", md: "2", xl: "3" }}
            gap="4"
            className="home-tools-grid"
          >
            {TOOLS.map((tool) => (
              <Card key={tool.route} size="3" className="workspace-card home-tool-card">
                <Flex direction="column" gap="4" height="100%" className="home-tool-card-content">
                  <div className="home-tool-copy">
                    <Heading size="6" className="home-tool-heading">
                      {tool.title}
                    </Heading>
                    <Text size="2" color="gray" className="home-tool-description">
                      {tool.description}
                    </Text>
                  </div>

                  <Flex mt="auto">
                    <Button
                      size="3"
                      color="sky"
                      className="action-button"
                      onClick={() => navigateToRoute(tool.route)}
                    >
                      Open {tool.title}
                    </Button>
                  </Flex>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Flex>
      </Container>
    </Box>
  );
}

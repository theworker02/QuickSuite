import { useEffect, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  Container,
  Flex,
  Grid,
  Heading,
  Slider,
  Text,
  TextArea,
  TextField
} from "@radix-ui/themes";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import AppNavigation from "../components/AppNavigation";
import { buildQuickNotesPdf } from "../pdf-utils";
import { CATEGORY_LABELS, ENGINE_OPTIONS, summarizeMessyNotes } from "../quick-notes";
import { ROUTES } from "../routes";
import loadingAnimationUrl from "../assets/loading-animation-blue.lottie?url";

const INITIAL_NOTES = [
  "product sync monday: onboarding drop-off still high on step 3, probably caused by confusing copy + missing guidance",
  "todo - rewrite step 3 instructions and test with 5 new users this week",
  "engineering blocked by analytics event mismatch for signup_completed",
  "decision: ship the lightweight onboarding fix first, full redesign in next sprint",
  "follow up with legal on new consent text by Thursday",
  "question: do we need a dedicated help tooltip before launch?",
  "risk: campaign traffic starts in 2 weeks and onboarding friction may hurt conversion",
  "assign: maya owns copy update, devon owns event tracking cleanup"
].join("\n");

function statusColor(status) {
  if (status === "Error") {
    return "red";
  }

  if (status === "Ready") {
    return "green";
  }

  return "sky";
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function buildPdfFileName(title) {
  const safe = (title || "quick-notes-summary")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${safe || "quick-notes-summary"}.pdf`;
}

export default function QuickNotesPage() {
  const [draft, setDraft] = useState({
    title: "Weekly Project Notes",
    owner: "Ops Team",
    date: todayIsoDate(),
    rawNotes: INITIAL_NOTES
  });
  const [engineMode, setEngineMode] = useState("rust");
  const [compressionPercent, setCompressionPercent] = useState(45);
  const [summaryResult, setSummaryResult] = useState(() =>
    summarizeMessyNotes(INITIAL_NOTES, {
      engineMode: "rust",
      compressionRatio: 0.45
    })
  );
  const [status, setStatus] = useState("Ready");
  const [errorMessage, setErrorMessage] = useState("");
  const [pdfBytes, setPdfBytes] = useState(null);
  const [pdfName, setPdfName] = useState("quick-notes-summary.pdf");
  const [downloadUrl, setDownloadUrl] = useState(null);

  const isBusy = status === "Processing";

  useEffect(() => {
    if (!pdfBytes) {
      setDownloadUrl(null);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(
      new Blob([pdfBytes], { type: "application/pdf" })
    );
    setDownloadUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [pdfBytes]);

  function updateDraft(key, value) {
    setDraft((current) => ({
      ...current,
      [key]: value
    }));
  }

  async function handleGenerate(event) {
    event.preventDefault();
    setStatus("Processing");
    setErrorMessage("");

    try {
      const summary = summarizeMessyNotes(draft.rawNotes, {
        engineMode,
        compressionRatio: compressionPercent / 100
      });
      const bytes = await buildQuickNotesPdf({
        title: draft.title,
        owner: draft.owner,
        date: draft.date,
        summary
      });

      setSummaryResult(summary);
      setPdfBytes(bytes);
      setPdfName(buildPdfFileName(draft.title));
      setStatus("Ready");
    } catch (error) {
      console.error(error);
      setStatus("Error");
      setErrorMessage(
        "QuickNotes could not generate a PDF right now. Please try again."
      );
    }
  }

  function handleDownload() {
    if (!downloadUrl) {
      return;
    }

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = pdfName;
    link.click();
  }

  return (
    <Box className="app-shell">
      {isBusy ? (
        <div className="loading-overlay" aria-live="polite" aria-busy="true">
          <div className="loading-panel">
            <DotLottieReact
              src={loadingAnimationUrl}
              autoplay
              loop
              className="loading-animation"
            />
            <Text size="4" weight="medium">
              Organizing notes...
            </Text>
            <Text size="2" color="gray">
              Building a professional summary and formatting the PDF.
            </Text>
          </div>
        </div>
      ) : null}

      <Container size="4">
        <Flex direction="column" gap="6">
          <AppNavigation currentRoute={ROUTES.quickNotes} />

          <Box className="page-header">
            <Flex
              direction={{ initial: "column", md: "row" }}
              justify="between"
              align={{ initial: "start", md: "center" }}
              gap="5"
            >
              <Flex direction="column" gap="3" className="page-header-copy">
                <Heading size="8" className="page-header-title">
                  QuickNotes
                </Heading>
                <Text size="3" color="gray" className="page-header-text">
                  Drop messy notes, run a structured summarization pipeline, and
                  export a polished PDF brief for sharing.
                </Text>
              </Flex>

              <Flex
                direction="column"
                align={{ initial: "start", md: "end" }}
                gap="3"
                className="page-header-actions"
              >
                <Badge size="2" variant="surface" color={statusColor(status)}>
                  {status}
                </Badge>
                <Button
                  className="action-button"
                  size="3"
                  color="sky"
                  onClick={handleDownload}
                  disabled={!downloadUrl}
                >
                  Download summary PDF
                </Button>
              </Flex>
            </Flex>
          </Box>

          <Grid columns={{ initial: "1", lg: "2" }} gap="4" align="start">
            <Card size="3" className="workspace-card">
              <form onSubmit={handleGenerate}>
                <Flex direction="column" gap="4">
                  <Heading size="5">Messy notes input</Heading>

                  <Grid columns={{ initial: "1", sm: "2" }} gap="4">
                    <Box>
                      <Text as="label" size="2" weight="medium">
                        Summary title
                      </Text>
                      <TextField.Root
                        mt="2"
                        size="3"
                        radius="large"
                        value={draft.title}
                        onChange={(event) => updateDraft("title", event.target.value)}
                        placeholder="Project Sync - Weekly Summary"
                      />
                    </Box>

                    <Box>
                      <Text as="label" size="2" weight="medium">
                        Prepared by
                      </Text>
                      <TextField.Root
                        mt="2"
                        size="3"
                        radius="large"
                        value={draft.owner}
                        onChange={(event) => updateDraft("owner", event.target.value)}
                        placeholder="Operations Team"
                      />
                    </Box>
                  </Grid>

                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Date
                    </Text>
                    <TextField.Root
                      mt="2"
                      size="3"
                      radius="large"
                      type="date"
                      value={draft.date}
                      onChange={(event) => updateDraft("date", event.target.value)}
                    />
                  </Box>

                  <Flex direction="column" gap="2">
                    <Text size="2" weight="medium">
                      Analysis engine
                    </Text>

                    <Grid columns={{ initial: "1", sm: "2" }} gap="2">
                      {ENGINE_OPTIONS.map((engine) => (
                        <button
                          key={engine.id}
                          type="button"
                          className="notes-engine-button"
                          data-active={String(engineMode === engine.id)}
                          onClick={() => setEngineMode(engine.id)}
                        >
                          <Text size="2" weight="medium">
                            {engine.label}
                          </Text>
                          <Text size="1" color="gray">
                            {engine.description}
                          </Text>
                        </button>
                      ))}
                    </Grid>
                  </Flex>

                  <Flex direction="column" gap="3">
                    <Flex justify="between" align="center">
                      <Text size="2" weight="medium">
                        Compression
                      </Text>
                      <Badge size="1" variant="surface" color="sky">
                        {compressionPercent}%
                      </Badge>
                    </Flex>

                    <Slider
                      size="3"
                      min={30}
                      max={75}
                      step={1}
                      color="sky"
                      value={[compressionPercent]}
                      onValueChange={([value]) => setCompressionPercent(value)}
                    />
                  </Flex>

                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Notes
                    </Text>
                    <TextArea
                      mt="2"
                      size="3"
                      radius="large"
                      resize="vertical"
                      value={draft.rawNotes}
                      onChange={(event) => updateDraft("rawNotes", event.target.value)}
                      className="quicknotes-input"
                    />
                  </Box>

                  {errorMessage ? (
                    <Box className="viewer-notice viewer-notice-error">
                      <Text size="2">{errorMessage}</Text>
                    </Box>
                  ) : null}

                  <Button
                    className="action-button"
                    type="submit"
                    size="3"
                    color="sky"
                    loading={isBusy}
                  >
                    Summarize and generate PDF
                  </Button>
                </Flex>
              </form>
            </Card>

            <Card size="3" className="viewer-card">
              <Flex direction="column" gap="4">
                <div>
                  <Heading size="5">Preview</Heading>
                  <Text size="2" color="gray">
                    Generate the PDF to preview your cleaned notes brief.
                  </Text>
                </div>

                {downloadUrl ? (
                  <iframe
                    title="QuickNotes PDF preview"
                    src={downloadUrl}
                    className="resume-preview-frame"
                  />
                ) : (
                  <Box className="viewer-empty-state">
                    <Text size="3" color="gray">
                      Your generated QuickNotes summary will appear here.
                    </Text>
                  </Box>
                )}
              </Flex>
            </Card>
          </Grid>

          <Card size="3" className="workspace-card">
            <Flex direction="column" gap="4">
              <Flex
                direction={{ initial: "column", sm: "row" }}
                justify="between"
                align={{ initial: "start", sm: "center" }}
                gap="3"
              >
                <div>
                  <Heading size="5">Structured summary</Heading>
                  <Text size="2" color="gray">
                    Organized output from the summarization pipeline.
                  </Text>
                </div>

                <Flex gap="2" wrap="wrap">
                  <Badge size="1" variant="soft" color="sky">
                    {summaryResult.engineMode === "python"
                      ? "Python clustering"
                      : "Rust ranking"}
                  </Badge>
                  <Badge size="1" variant="surface" color="gray">
                    {summaryResult.selectedCount}/{summaryResult.sourceCount} lines
                  </Badge>
                </Flex>
              </Flex>

              <Box className="notes-headline-block">
                <Text size="3" weight="medium">
                  {summaryResult.headline}
                </Text>
                <Text size="2" color="gray" mt="1">
                  {summaryResult.executiveSummary}
                </Text>
              </Box>

              <Grid columns={{ initial: "1", md: "2" }} gap="3">
                {summaryResult.sectionOrder.map((sectionKey) => (
                  <Box key={sectionKey} className="notes-section-card">
                    <Text size="2" weight="bold">
                      {CATEGORY_LABELS[sectionKey]}
                    </Text>

                    {summaryResult.sections[sectionKey].length ? (
                      <ul className="notes-summary-list">
                        {summaryResult.sections[sectionKey].map((line, index) => (
                          <li key={`${sectionKey}-${index}`}>
                            <Text size="2">{line}</Text>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Text size="2" color="gray" mt="2">
                        No items detected in this section.
                      </Text>
                    )}
                  </Box>
                ))}
              </Grid>

              <Flex gap="2" wrap="wrap">
                {summaryResult.keywords.slice(0, 10).map((keyword) => (
                  <Badge key={keyword} size="1" variant="soft" color="sky">
                    {keyword}
                  </Badge>
                ))}
              </Flex>
            </Flex>
          </Card>
        </Flex>
      </Container>
    </Box>
  );
}

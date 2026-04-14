import { useEffect, useRef, useState } from "react";
import {
  Badge,
  Box,
  Button,
  Card,
  Container,
  Flex,
  Heading,
  Separator,
  Slider,
  Tabs,
  Text,
  TextArea,
  TextField
} from "@radix-ui/themes";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import SignaturePad, { clearSignatureCanvas } from "../SignaturePad";
import {
  buildPdfFromDraft,
  signPdfDocument,
  withSignedSuffix
} from "../pdf-utils";
import { loadPdfJs } from "../load-pdfjs";
import loadingAnimationUrl from "../assets/loading-animation-blue.lottie?url";
import AppNavigation from "../components/AppNavigation";
import { ROUTES } from "../routes";

function todayDateValue() {
  return new Date().toISOString().slice(0, 10);
}

function formatDraftDate(dateValue) {
  if (!dateValue) {
    return "";
  }

  const parsedDate = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return dateValue;
  }

  return parsedDate.toLocaleDateString();
}

function buildEmailSubject({ title }) {
  return `${title || "Your document"} is ready`;
}

function buildEmailMessage({ title, author, date }) {
  const documentLabel = title || "document";
  const formattedDate = formatDraftDate(date);
  const senderName = author || "Your team";

  return `Hi,

Attached is the ${documentLabel}${formattedDate ? ` dated ${formattedDate}` : ""} for your review. Please let me know if you have any questions.

Best,
${senderName}`;
}

const INITIAL_DRAFT = {
  title: "Simple Agreement",
  author: "Acme Co.",
  date: todayDateValue(),
  body:
    "This PDF was generated locally in the browser. Replace this text with an invoice, agreement, quote, or any short document you want to share and sign."
};

function statusColor(status) {
  if (status === "Error") {
    return "red";
  }

  if (status === "Ready") {
    return "green";
  }

  return "sky";
}

function placementText(selectedPlacement) {
  if (!selectedPlacement) {
    return "Click a rendered page to choose where the signature should land.";
  }

  return `Page ${selectedPlacement.pageNumber} at ${Math.round(
    selectedPlacement.xRatio * 100
  )}% from the left and ${Math.round(
    selectedPlacement.yRatio * 100
  )}% from the bottom.`;
}

function emptyViewerText(currentPdfBytes, viewerError) {
  if (viewerError) {
    return viewerError;
  }

  if (!currentPdfBytes) {
    return "Generate a new document or upload a PDF to preview it here.";
  }

  return "Rendering pages…";
}

const SIGNATURE_COLORS = [
  { key: "red", label: "Red", value: "#ef4444" },
  { key: "blue", label: "Blue", value: "#60a5fa" },
  { key: "white", label: "White", value: "#f8fafc" },
  { key: "black", label: "Black", value: "#020617" }
];

export default function PdfStudioPage() {
  const [draft, setDraft] = useState(INITIAL_DRAFT);
  const [emailDraft, setEmailDraft] = useState(() => ({
    subject: buildEmailSubject(INITIAL_DRAFT),
    message: buildEmailMessage(INITIAL_DRAFT)
  }));
  const [emailTouched, setEmailTouched] = useState({
    subject: false,
    message: false
  });
  const [currentPdfBytes, setCurrentPdfBytes] = useState(null);
  const [currentPdfName, setCurrentPdfName] = useState("document.pdf");
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [selectedPlacement, setSelectedPlacement] = useState(null);
  const [signatureWidth, setSignatureWidth] = useState(160);
  const [signatureColor, setSignatureColor] = useState("#f8fafc");
  const [hasSignatureInk, setHasSignatureInk] = useState(false);
  const [status, setStatus] = useState("Ready");
  const [viewerError, setViewerError] = useState("");
  const [isSigning, setIsSigning] = useState(false);
  const [viewerZoom, setViewerZoom] = useState(1);
  const [isViewerFullscreen, setIsViewerFullscreen] = useState(false);

  const signatureCanvasRef = useRef(null);
  const viewerRef = useRef(null);
  const viewerPanelRef = useRef(null);
  const renderRunRef = useRef(0);
  const isBusy = ["Generating", "Loading", "Rendering", "Signing"].includes(status);

  useEffect(() => {
    if (!currentPdfBytes) {
      setDownloadUrl(null);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(
      new Blob([currentPdfBytes], { type: "application/pdf" })
    );
    setDownloadUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [currentPdfBytes]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return undefined;
    }

    viewer.innerHTML = "";

    if (!currentPdfBytes) {
      return undefined;
    }

    let isCancelled = false;
    let loadingTask = null;
    const renderRun = renderRunRef.current + 1;
    renderRunRef.current = renderRun;

    async function renderPdfPages() {
      setViewerError("");
      setStatus("Rendering");

      try {
        const { getDocument } = await loadPdfJs();
        loadingTask = getDocument({ data: currentPdfBytes });
        const pdf = await loadingTask.promise;

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          if (isCancelled || renderRun !== renderRunRef.current) {
            return;
          }

          const page = await pdf.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1 });
          const baseScale = Math.min(1.45, 760 / viewport.width);
          const scale = baseScale * viewerZoom;
          const scaledViewport = page.getViewport({ scale });

          const article = document.createElement("article");
          article.className = "viewer-page";
          article.style.width = `${Math.round(viewerZoom * 100)}%`;
          article.style.maxWidth = "none";

          const meta = document.createElement("div");
          meta.className = "viewer-page-meta";
          meta.textContent = `Page ${pageNumber}`;

          const frame = document.createElement("button");
          frame.type = "button";
          frame.className = "viewer-page-frame";
          frame.dataset.pageNumber = String(pageNumber);

          const canvas = document.createElement("canvas");
          canvas.className = "viewer-page-canvas";
          canvas.width = Math.floor(scaledViewport.width);
          canvas.height = Math.floor(scaledViewport.height);

          const marker = document.createElement("span");
          marker.className = "viewer-marker";
          marker.hidden = true;

          frame.addEventListener("click", (event) => {
            const rect = canvas.getBoundingClientRect();
            const xRatio = Math.min(
              Math.max((event.clientX - rect.left) / rect.width, 0),
              1
            );
            const yRatioTop = Math.min(
              Math.max((event.clientY - rect.top) / rect.height, 0),
              1
            );

            setSelectedPlacement({
              pageNumber,
              xRatio,
              yRatio: 1 - yRatioTop
            });
          });

          frame.append(canvas, marker);
          article.append(meta, frame);
          viewer.append(article);

          const context = canvas.getContext("2d");
          await page.render({
            canvasContext: context,
            viewport: scaledViewport
          }).promise;
        }

        setStatus("Ready");
      } catch (error) {
        console.error(error);
        setViewerError(
          "This PDF could not be rendered in the browser. Try a different file."
        );
        setStatus("Error");
      }
    }

    renderPdfPages();

    return () => {
      isCancelled = true;
      if (loadingTask) {
        loadingTask.destroy();
      }
    };
  }, [currentPdfBytes, viewerZoom]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer) {
      return;
    }

    const frames = viewer.querySelectorAll(".viewer-page-frame");
    for (const frame of frames) {
      const marker = frame.querySelector(".viewer-marker");
      const pageNumber = Number(frame.dataset.pageNumber);
      const isActive = selectedPlacement?.pageNumber === pageNumber;

      frame.dataset.active = String(Boolean(isActive));

      if (!marker) {
        continue;
      }

      if (isActive) {
        marker.hidden = false;
        marker.style.left = `${selectedPlacement.xRatio * 100}%`;
        marker.style.top = `${(1 - selectedPlacement.yRatio) * 100}%`;
      } else {
        marker.hidden = true;
      }
    }
  }, [selectedPlacement]);

  useEffect(() => {
    setEmailDraft((current) => ({
      subject: emailTouched.subject ? current.subject : buildEmailSubject(draft),
      message: emailTouched.message ? current.message : buildEmailMessage(draft)
    }));
  }, [draft, emailTouched.message, emailTouched.subject]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsViewerFullscreen(document.fullscreenElement === viewerPanelRef.current);
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  function assignCurrentPdf(bytes, name) {
    setCurrentPdfBytes(bytes);
    setCurrentPdfName(name);
    setSelectedPlacement(null);
    setViewerError("");
  }

  function updateDraft(key, value) {
    setDraft((current) => ({
      ...current,
      [key]: value
    }));
  }

  function updateEmailDraft(key, value) {
    setEmailTouched((current) => ({
      ...current,
      [key]: true
    }));
    setEmailDraft((current) => ({
      ...current,
      [key]: value
    }));
  }

  function updateSignatureColor(nextColor) {
    setSignatureColor(nextColor);
  }

  async function handleGenerateSubmit(event) {
    event.preventDefault();
    setStatus("Generating");
    setViewerError("");

    try {
      const pdfBytes = await buildPdfFromDraft(draft);
      const safeTitle = draft.title.trim() || "document";
      assignCurrentPdf(pdfBytes, `${safeTitle}.pdf`);
    } catch (error) {
      console.error(error);
      setStatus("Error");
      setViewerError("The PDF could not be generated.");
    }
  }

  async function handleUploadChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setStatus("Loading");
    setViewerError("");

    try {
      const arrayBuffer = await file.arrayBuffer();
      assignCurrentPdf(new Uint8Array(arrayBuffer), file.name);
    } catch (error) {
      console.error(error);
      setStatus("Error");
      setViewerError("The uploaded file could not be opened as a PDF.");
    } finally {
      event.target.value = "";
    }
  }

  async function handleSignDocument() {
    if (!currentPdfBytes || !selectedPlacement || !hasSignatureInk || isSigning) {
      return;
    }

    const signatureDataUrl = signatureCanvasRef.current?.toDataURL("image/png");
    if (!signatureDataUrl) {
      return;
    }

    setIsSigning(true);
    setStatus("Signing");
    setViewerError("");

    try {
      const signedBytes = await signPdfDocument({
        pdfBytes: currentPdfBytes,
        pageNumber: selectedPlacement.pageNumber,
        placement: selectedPlacement,
        signatureDataUrl,
        signatureWidth
      });

      assignCurrentPdf(signedBytes, withSignedSuffix(currentPdfName));
    } catch (error) {
      console.error(error);
      setStatus("Error");
      setViewerError("The PDF could not be signed. Please try a different document.");
    } finally {
      setIsSigning(false);
    }
  }

  function handleClearSignature() {
    clearSignatureCanvas(signatureCanvasRef.current, signatureColor);
    setHasSignatureInk(false);
  }

  function handleZoomIn() {
    setViewerZoom((current) => Math.min(current + 0.25, 2));
  }

  function handleZoomOut() {
    setViewerZoom((current) => Math.max(current - 0.25, 1));
  }

  function handleZoomReset() {
    setViewerZoom(1);
  }

  async function handleToggleFullscreen() {
    const viewerPanel = viewerPanelRef.current;

    if (!viewerPanel) {
      return;
    }

    if (document.fullscreenElement === viewerPanel) {
      await document.exitFullscreen();
      return;
    }

    if (!document.fullscreenElement) {
      await viewerPanel.requestFullscreen();
    }
  }

  function handleDownloadCurrentPdf() {
    if (!downloadUrl) {
      return;
    }

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = currentPdfName;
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
              {status}...
            </Text>
            <Text size="2" color="gray">
              Preparing your PDF workspace.
            </Text>
          </div>
        </div>
      ) : null}

      <Container size="4">
        <Flex direction="column" gap="6">
          <AppNavigation currentRoute={ROUTES.pdfStudio} />

          <Box className="page-header">
            <Flex
              direction={{ initial: "column", md: "row" }}
              justify="between"
              align={{ initial: "start", md: "center" }}
              gap="5"
            >
              <Flex direction="column" gap="3" className="page-header-copy">
                <Heading size="8" className="page-header-title">
                  QuickPDF
                </Heading>
                <Text size="3" color="gray" className="page-header-text">
                  Generate a fresh PDF, open an existing one, review every page,
                  and stamp a hand-drawn signature where you click.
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
                  variant="solid"
                  color="sky"
                  onClick={handleDownloadCurrentPdf}
                  disabled={!downloadUrl}
                >
                  Download current PDF
                </Button>
              </Flex>
            </Flex>
          </Box>

          <div className="workspace-grid">
            <Card size="3" className="workspace-card">
              <Flex direction="column" gap="4">
                <Flex direction="column" gap="1">
                  <Text size="2" weight="bold" color="gray">
                    1. Draft or open
                  </Text>
                  <Heading size="5">Start a document</Heading>
                  <Text size="2" color="gray">
                    Use the generator for quick agreements and upload for existing
                    files.
                  </Text>
                </Flex>

                <Tabs.Root defaultValue="generate">
                  <Tabs.List color="gray" highContrast>
                    <Tabs.Trigger value="generate">Generate</Tabs.Trigger>
                    <Tabs.Trigger value="upload">Open PDF</Tabs.Trigger>
                  </Tabs.List>

                  <Box pt="4">
                    <Tabs.Content value="generate">
                      <form onSubmit={handleGenerateSubmit}>
                        <Flex direction="column" gap="4">
                          <Box>
                            <Text as="label" size="2" weight="medium">
                              Document title
                            </Text>
                            <TextField.Root
                              mt="2"
                              size="3"
                              radius="large"
                              value={draft.title}
                              onChange={(event) =>
                                updateDraft("title", event.target.value)
                              }
                              placeholder="Simple Agreement"
                            />
                          </Box>

                          <Box>
                            <Text as="label" size="2" weight="medium">
                              Author or company
                            </Text>
                            <TextField.Root
                              mt="2"
                              size="3"
                              radius="large"
                              value={draft.author}
                              onChange={(event) =>
                                updateDraft("author", event.target.value)
                              }
                              placeholder="Acme Co."
                            />
                          </Box>

                          <Box>
                            <Text as="label" size="2" weight="medium">
                              Document date
                            </Text>
                            <TextField.Root
                              mt="2"
                              size="3"
                              radius="large"
                              type="date"
                              value={draft.date}
                              onChange={(event) =>
                                updateDraft("date", event.target.value)
                              }
                            />
                          </Box>

                          <Box>
                            <Text as="label" size="2" weight="medium">
                              Body text
                            </Text>
                            <TextArea
                              mt="2"
                              size="3"
                              radius="large"
                              resize="vertical"
                              value={draft.body}
                              onChange={(event) =>
                                updateDraft("body", event.target.value)
                              }
                              className="draft-area"
                            />
                          </Box>

                          <Button
                            className="action-button generate-button"
                            type="submit"
                            size="3"
                            color="sky"
                            loading={status === "Generating"}
                          >
                            Generate PDF
                          </Button>
                        </Flex>
                      </form>
                    </Tabs.Content>

                    <Tabs.Content value="upload">
                      <Flex direction="column" gap="4">
                        <Text size="2" color="gray">
                          Choose a PDF from your computer and it will render in the
                          viewer on the right.
                        </Text>

                        <Button
                          asChild
                          className="action-button"
                          size="3"
                          variant="soft"
                          color="sky"
                        >
                          <label className="upload-trigger">
                            Upload PDF
                            <input
                              type="file"
                              accept="application/pdf"
                              onChange={handleUploadChange}
                              hidden
                            />
                          </label>
                        </Button>

                        <Text size="1" color="gray">
                          Best for standard PDFs without password protection.
                        </Text>
                      </Flex>
                    </Tabs.Content>
                  </Box>
                </Tabs.Root>
              </Flex>
            </Card>

            <Card size="3" className="workspace-card">
              <Flex direction="column" gap="4">
                <Flex direction="column" gap="1">
                  <Text size="2" weight="bold" color="gray">
                    2. Sign
                  </Text>
                  <Heading size="5">Draw and place</Heading>
                  <Text size="2" color="gray">
                    Draw your signature, then click a page preview to choose the
                    stamp location.
                  </Text>
                </Flex>

                <SignaturePad
                  canvasRef={signatureCanvasRef}
                  onInkChange={setHasSignatureInk}
                  strokeColor={signatureColor}
                />

                <Flex direction="column" gap="2">
                  <Text size="2" weight="medium">
                    Signature color
                  </Text>
                  <Flex gap="2" wrap="wrap">
                    {SIGNATURE_COLORS.map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        className="signature-color-button"
                        data-active={String(signatureColor === option.value)}
                        aria-label={`Set signature color to ${option.label}`}
                        title={option.label}
                        onClick={() => updateSignatureColor(option.value)}
                      >
                        <span
                          className="signature-color-swatch"
                          style={{ backgroundColor: option.value }}
                        />
                      </button>
                    ))}
                  </Flex>
                </Flex>

                <Flex gap="3" wrap="wrap">
                  <Button
                    className="action-button"
                    size="3"
                    variant="surface"
                    color="gray"
                    onClick={handleClearSignature}
                  >
                    Clear signature
                  </Button>
                  <Button
                    className="action-button"
                    size="3"
                    color="sky"
                    onClick={handleSignDocument}
                    disabled={!currentPdfBytes || !selectedPlacement || !hasSignatureInk}
                    loading={isSigning}
                  >
                    Sign current PDF
                  </Button>
                </Flex>

                <Separator size="4" />

                <Flex direction="column" gap="3">
                  <Flex justify="between" align="center">
                    <Text size="2" weight="medium">
                      Signature width
                    </Text>
                    <Badge variant="surface" color="sky">
                      {signatureWidth} pt
                    </Badge>
                  </Flex>

                  <Slider
                    className="signature-slider"
                    size="3"
                    min={80}
                    max={260}
                    step={1}
                    color="sky"
                    value={[signatureWidth]}
                    onValueChange={([nextValue]) => setSignatureWidth(nextValue)}
                  />

                  <Box className="placement-panel">
                    <Text size="2" color="gray">
                      {placementText(selectedPlacement)}
                    </Text>
                  </Box>
                </Flex>
              </Flex>
            </Card>

            <Card size="3" className="viewer-card">
              <div ref={viewerPanelRef} className="viewer-panel-shell">
                <Flex direction="column" gap="4" height="100%">
                <Flex direction="column" gap="1">
                  <Flex
                    direction={{ initial: "column", sm: "row" }}
                    justify="between"
                    align={{ initial: "start", sm: "center" }}
                    gap="3"
                  >
                    <div>
                      <Text size="2" weight="bold" color="gray">
                        3. Review
                      </Text>
                      <Heading size="5">Preview pages</Heading>
                      <Text size="2" color="gray">
                        Each page is clickable. The marker shows the exact signature
                        target before you apply it.
                      </Text>
                    </div>

                    <Flex gap="2" wrap="wrap" align="center">
                      <Badge variant="surface" color="gray">
                        {Math.round(viewerZoom * 100)}%
                      </Badge>
                      <Button
                        className="action-button viewer-control-button"
                        size="2"
                        variant="surface"
                        color="gray"
                        onClick={handleZoomOut}
                        disabled={viewerZoom <= 1}
                      >
                        Zoom out
                      </Button>
                      <Button
                        className="action-button viewer-control-button"
                        size="2"
                        variant="surface"
                        color="gray"
                        onClick={handleZoomReset}
                        disabled={viewerZoom === 1}
                      >
                        Reset
                      </Button>
                      <Button
                        className="action-button viewer-control-button"
                        size="2"
                        variant="surface"
                        color="gray"
                        onClick={handleZoomIn}
                        disabled={viewerZoom >= 2}
                      >
                        Zoom in
                      </Button>
                      <Button
                        className="action-button viewer-control-button"
                        size="2"
                        variant="soft"
                        color="sky"
                        onClick={handleToggleFullscreen}
                      >
                        {isViewerFullscreen ? "Exit fullscreen" : "Fullscreen"}
                      </Button>
                    </Flex>
                  </Flex>
                </Flex>

                {viewerError ? (
                  <Box className="viewer-notice viewer-notice-error">
                    <Text size="2">{viewerError}</Text>
                  </Box>
                ) : null}

                {!currentPdfBytes ? (
                  <Box className="viewer-empty-state">
                    <Text size="3" color="gray">
                      {emptyViewerText(currentPdfBytes, viewerError)}
                    </Text>
                  </Box>
                ) : null}

                <Box
                  ref={viewerRef}
                  className="viewer-stack"
                  style={{ display: currentPdfBytes ? "grid" : "none" }}
                />
              </Flex>
              </div>
            </Card>

            <Card size="3" className="workspace-card email-card">
              <Flex direction="column" gap="4">
                <Flex direction="column" gap="1">
                  <Text size="2" weight="bold" color="gray">
                    4. Draft an Email
                  </Text>
                  <Heading size="5">Write the handoff</Heading>
                  <Text size="2" color="gray">
                    Tweak the message you want to send alongside the generated or
                    signed PDF.
                  </Text>
                </Flex>

                <Box>
                  <Text as="label" size="2" weight="medium">
                    Subject
                  </Text>
                  <TextField.Root
                    mt="2"
                    size="3"
                    radius="large"
                    value={emailDraft.subject}
                    onChange={(event) =>
                      updateEmailDraft("subject", event.target.value)
                    }
                    placeholder="Your document is ready"
                  />
                </Box>

                <Box>
                  <Text as="label" size="2" weight="medium">
                    Message
                  </Text>
                  <TextArea
                    mt="2"
                    size="3"
                    radius="large"
                    resize="vertical"
                    value={emailDraft.message}
                    onChange={(event) =>
                      updateEmailDraft("message", event.target.value)
                    }
                    className="email-message"
                  />
                </Box>
              </Flex>
            </Card>
          </div>
        </Flex>
      </Container>
    </Box>
  );
}

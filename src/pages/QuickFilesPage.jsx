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
import { loadPdfJs } from "../load-pdfjs";
import { buildPdfFromDraft } from "../pdf-utils";
import { ROUTES } from "../routes";
import loadingAnimationUrl from "../assets/loading-animation-blue.lottie?url";

const INITIAL_TEXT_DRAFT = {
  title: "Project Brief",
  author: "QuickFiles",
  date: new Date().toISOString().slice(0, 10),
  body:
    "Paste your text here to generate a clean PDF version.\n\nYou can use this for notes, memos, drafts, or handoff docs."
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

function sanitizeFileBase(name) {
  const safeName = (name || "converted-file")
    .trim()
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return safeName || "converted-file";
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function createWordBlobFromText(title, text) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const htmlParagraphs = paragraphs.length
    ? paragraphs
        .map((paragraph) => `<p>${escapeHtml(paragraph).replaceAll("\n", "<br/>")}</p>`)
        .join("\n")
    : "<p>(No extractable text found in this PDF.)</p>";
  const htmlDocument = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      body {
        font-family: Calibri, Arial, sans-serif;
        color: #1f2937;
        font-size: 11pt;
        line-height: 1.45;
        margin: 1in;
      }
      h1 {
        font-size: 18pt;
        margin: 0 0 14pt 0;
      }
      p {
        margin: 0 0 10pt 0;
      }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    ${htmlParagraphs}
  </body>
</html>`;

  return new Blob(["\ufeff", htmlDocument], {
    type: "application/msword"
  });
}

async function extractPdfText(pdfBytes) {
  const { getDocument } = await loadPdfJs();
  const loadingTask = getDocument({ data: pdfBytes });

  try {
    const pdf = await loadingTask.promise;
    const pageTexts = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const textContent = await page.getTextContent();
      const linesByY = new Map();

      for (const item of textContent.items) {
        if (!("str" in item) || typeof item.str !== "string") {
          continue;
        }

        const raw = item.str.replace(/\s+/g, " ").trim();
        if (!raw) {
          continue;
        }

        const y = Math.round(item.transform?.[5] ?? 0);
        const x = item.transform?.[4] ?? 0;

        if (!linesByY.has(y)) {
          linesByY.set(y, []);
        }

        linesByY.get(y).push({ x, raw });
      }

      const orderedLines = Array.from(linesByY.entries())
        .sort((first, second) => second[0] - first[0])
        .map(([, items]) =>
          items
            .sort((first, second) => first.x - second.x)
            .map((item) => item.raw)
            .join(" ")
            .replace(/\s+/g, " ")
            .trim()
        )
        .filter(Boolean);

      const pageText = orderedLines.join("\n").trim();
      if (pageText) {
        pageTexts.push(`Page ${pageNumber}\n${pageText}`);
      } else {
        pageTexts.push(`Page ${pageNumber}\n(No extractable text found.)`);
      }
    }

    return pageTexts.join("\n\n");
  } finally {
    loadingTask.destroy();
  }
}

async function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("The selected PNG could not be loaded."));
    };

    image.src = objectUrl;
  });
}

function downloadFile(url, fileName) {
  if (!url) {
    return;
  }

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
}

export default function QuickFilesPage() {
  const [status, setStatus] = useState("Ready");
  const [busyLabel, setBusyLabel] = useState("Working...");
  const [errorMessage, setErrorMessage] = useState("");

  const [sourcePdfFile, setSourcePdfFile] = useState(null);
  const [wordBlob, setWordBlob] = useState(null);
  const [wordDownloadUrl, setWordDownloadUrl] = useState(null);
  const [wordFileName, setWordFileName] = useState("converted-file.doc");
  const [wordPreviewText, setWordPreviewText] = useState("");

  const [sourcePngFile, setSourcePngFile] = useState(null);
  const [sourcePngPreviewUrl, setSourcePngPreviewUrl] = useState(null);
  const [jpgQuality, setJpgQuality] = useState(92);
  const [jpgBlob, setJpgBlob] = useState(null);
  const [jpgDownloadUrl, setJpgDownloadUrl] = useState(null);
  const [jpgFileName, setJpgFileName] = useState("converted-image.jpg");

  const [textDraft, setTextDraft] = useState(INITIAL_TEXT_DRAFT);
  const [generatedPdfBytes, setGeneratedPdfBytes] = useState(null);
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState(null);
  const [generatedPdfName, setGeneratedPdfName] = useState("text-export.pdf");

  const isBusy = status === "Processing";

  useEffect(() => {
    if (!wordBlob) {
      setWordDownloadUrl(null);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(wordBlob);
    setWordDownloadUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [wordBlob]);

  useEffect(() => {
    if (!sourcePngFile) {
      setSourcePngPreviewUrl(null);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(sourcePngFile);
    setSourcePngPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [sourcePngFile]);

  useEffect(() => {
    if (!jpgBlob) {
      setJpgDownloadUrl(null);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(jpgBlob);
    setJpgDownloadUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [jpgBlob]);

  useEffect(() => {
    if (!generatedPdfBytes) {
      setGeneratedPdfUrl(null);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(
      new Blob([generatedPdfBytes], { type: "application/pdf" })
    );
    setGeneratedPdfUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [generatedPdfBytes]);

  function setWorking(nextLabel) {
    setStatus("Processing");
    setBusyLabel(nextLabel);
    setErrorMessage("");
  }

  function setReady() {
    setStatus("Ready");
  }

  function setFailed(message) {
    setStatus("Error");
    setErrorMessage(message);
  }

  function updateTextDraft(key, value) {
    setTextDraft((current) => ({
      ...current,
      [key]: value
    }));
  }

  function handlePdfUploadChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setSourcePdfFile(file);
    setWordBlob(null);
    setWordPreviewText("");
    setWordFileName(`${sanitizeFileBase(file.name)}.doc`);
    setErrorMessage("");
    event.target.value = "";
  }

  async function handleConvertPdfToWord() {
    if (!sourcePdfFile || isBusy) {
      return;
    }

    setWorking("Converting PDF to Word...");

    try {
      const pdfBytes = new Uint8Array(await sourcePdfFile.arrayBuffer());
      const extractedText = await extractPdfText(pdfBytes);
      const convertedTitle = `Converted from ${sourcePdfFile.name}`;
      const nextWordBlob = createWordBlobFromText(convertedTitle, extractedText);
      setWordBlob(nextWordBlob);
      setWordPreviewText(extractedText);
      setReady();
    } catch (error) {
      console.error(error);
      setFailed("PDF to Word conversion failed. Try a different PDF file.");
    }
  }

  function handlePngUploadChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setSourcePngFile(file);
    setJpgBlob(null);
    setJpgFileName(`${sanitizeFileBase(file.name)}.jpg`);
    setErrorMessage("");
    event.target.value = "";
  }

  async function handleConvertPngToJpg() {
    if (!sourcePngFile || isBusy) {
      return;
    }

    setWorking("Converting PNG to JPG...");

    try {
      const image = await loadImageFromFile(sourcePngFile);
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Canvas 2D context is unavailable.");
      }

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0);

      const convertedBlob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Image conversion returned an empty result."));
              return;
            }

            resolve(blob);
          },
          "image/jpeg",
          jpgQuality / 100
        );
      });

      setJpgBlob(convertedBlob);
      setReady();
    } catch (error) {
      console.error(error);
      setFailed("PNG to JPG conversion failed. Please try another PNG image.");
    }
  }

  async function handleConvertTextToPdf(event) {
    event.preventDefault();

    if (!textDraft.body.trim() || isBusy) {
      return;
    }

    setWorking("Converting text to PDF...");

    try {
      const pdfBytes = await buildPdfFromDraft(textDraft);
      setGeneratedPdfBytes(pdfBytes);
      setGeneratedPdfName(`${sanitizeFileBase(textDraft.title || "text-export")}.pdf`);
      setReady();
    } catch (error) {
      console.error(error);
      setFailed("Text to PDF conversion failed. Please try again.");
    }
  }

  return (
    <Box className="app-shell quickfiles-shell">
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
              {busyLabel}
            </Text>
            <Text size="2" color="gray">
              QuickFiles is processing your conversion.
            </Text>
          </div>
        </div>
      ) : null}

      <Container size="4">
        <Flex direction="column" gap="6">
          <AppNavigation currentRoute={ROUTES.quickFiles} />

          <Box className="page-header quickfiles-page-header">
            <Flex
              direction={{ initial: "column", md: "row" }}
              justify="between"
              align={{ initial: "start", md: "center" }}
              gap="5"
            >
              <Flex direction="column" gap="3" className="page-header-copy">
                <Heading size="8" className="page-header-title">
                  QuickFiles
                </Heading>
                <Text size="3" color="gray" className="page-header-text quickfiles-header-text">
                  Convert files in one place: PDF to Word, PNG to JPG, and text to
                  PDF.
                </Text>
              </Flex>

              <Badge size="2" variant="surface" color={statusColor(status)}>
                {status}
              </Badge>
            </Flex>
          </Box>

          {errorMessage ? (
            <Box className="viewer-notice viewer-notice-error">
              <Text size="2">{errorMessage}</Text>
            </Box>
          ) : null}

          <Grid columns={{ initial: "1", lg: "2" }} gap="4" align="start">
            <Card size="3" className="workspace-card">
              <Flex direction="column" gap="5" className="quickfiles-card-stack">
                <Flex direction="column" gap="2" className="quickfiles-section-intro">
                  <Text size="2" weight="bold" color="gray" className="quickfiles-kicker">
                    PDF to Word
                  </Text>
                  <Heading size="5">Extract and convert</Heading>
                  <Text size="2" color="gray" className="quickfiles-section-copy">
                    Upload a PDF and export the extracted text as a Word-compatible
                    `.doc` file.
                  </Text>
                </Flex>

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
                      hidden
                      onChange={handlePdfUploadChange}
                    />
                  </label>
                </Button>

                <Text size="1" color="gray" className="quickfiles-file-meta">
                  {sourcePdfFile ? `Selected: ${sourcePdfFile.name}` : "No PDF selected yet."}
                </Text>

                <Flex gap="2" wrap="wrap">
                  <Button
                    className="action-button"
                    size="3"
                    color="sky"
                    onClick={handleConvertPdfToWord}
                    disabled={!sourcePdfFile || isBusy}
                  >
                    Convert to Word
                  </Button>
                  <Button
                    className="action-button"
                    size="3"
                    variant="surface"
                    color="gray"
                    onClick={() => downloadFile(wordDownloadUrl, wordFileName)}
                    disabled={!wordDownloadUrl}
                  >
                    Download .doc
                  </Button>
                </Flex>

                <Box className="quickfiles-preview-pane">
                  <Text size="2" weight="medium" className="quickfiles-preview-title">
                    Extracted text preview
                  </Text>
                  <Text size="1" color="gray" className="quickfiles-word-preview-text" mt="2">
                    {wordPreviewText || "The extracted PDF text will appear here after conversion."}
                  </Text>
                </Box>
              </Flex>
            </Card>

            <Card size="3" className="workspace-card">
              <Flex direction="column" gap="5" className="quickfiles-card-stack">
                <Flex direction="column" gap="2" className="quickfiles-section-intro">
                  <Text size="2" weight="bold" color="gray" className="quickfiles-kicker">
                    PNG to JPG
                  </Text>
                  <Heading size="5">Compress and convert</Heading>
                  <Text size="2" color="gray" className="quickfiles-section-copy">
                    Upload a PNG image and export a JPG with adjustable quality.
                  </Text>
                </Flex>

                <Button
                  asChild
                  className="action-button"
                  size="3"
                  variant="soft"
                  color="sky"
                >
                  <label className="upload-trigger">
                    Upload PNG
                    <input
                      type="file"
                      accept="image/png"
                      hidden
                      onChange={handlePngUploadChange}
                    />
                  </label>
                </Button>

                <Text size="1" color="gray" className="quickfiles-file-meta">
                  {sourcePngFile ? `Selected: ${sourcePngFile.name}` : "No PNG selected yet."}
                </Text>

                <Flex direction="column" gap="3">
                  <Flex justify="between" align="center">
                    <Text size="2" weight="medium" className="quickfiles-control-label">
                      JPG quality
                    </Text>
                    <Badge size="1" variant="surface" color="sky">
                      {jpgQuality}%
                    </Badge>
                  </Flex>

                  <Slider
                    size="3"
                    min={60}
                    max={100}
                    step={1}
                    color="sky"
                    value={[jpgQuality]}
                    onValueChange={([value]) => setJpgQuality(value)}
                  />
                </Flex>

                <Flex gap="2" wrap="wrap">
                  <Button
                    className="action-button"
                    size="3"
                    color="sky"
                    onClick={handleConvertPngToJpg}
                    disabled={!sourcePngFile || isBusy}
                  >
                    Convert to JPG
                  </Button>
                  <Button
                    className="action-button"
                    size="3"
                    variant="surface"
                    color="gray"
                    onClick={() => downloadFile(jpgDownloadUrl, jpgFileName)}
                    disabled={!jpgDownloadUrl}
                  >
                    Download .jpg
                  </Button>
                </Flex>

                <Grid columns={{ initial: "1", sm: "2" }} gap="3">
                  <Box className="quickfiles-image-preview-pane">
                    <Text size="1" weight="medium" className="quickfiles-preview-title">
                      Source PNG
                    </Text>
                    {sourcePngPreviewUrl ? (
                      <img
                        src={sourcePngPreviewUrl}
                        alt="Source PNG preview"
                        className="quickfiles-image-preview"
                      />
                    ) : (
                      <Text size="1" color="gray" mt="2">
                        Upload an image to preview it.
                      </Text>
                    )}
                  </Box>

                  <Box className="quickfiles-image-preview-pane">
                    <Text size="1" weight="medium" className="quickfiles-preview-title">
                      Converted JPG
                    </Text>
                    {jpgDownloadUrl ? (
                      <img
                        src={jpgDownloadUrl}
                        alt="Converted JPG preview"
                        className="quickfiles-image-preview"
                      />
                    ) : (
                      <Text size="1" color="gray" mt="2">
                        Converted image preview appears here.
                      </Text>
                    )}
                  </Box>
                </Grid>
              </Flex>
            </Card>
          </Grid>

          <Card size="3" className="workspace-card">
            <form onSubmit={handleConvertTextToPdf}>
              <Flex direction="column" gap="5" className="quickfiles-card-stack">
                <Flex direction="column" gap="2" className="quickfiles-section-intro">
                  <Text size="2" weight="bold" color="gray" className="quickfiles-kicker">
                    Text to PDF
                  </Text>
                  <Heading size="5">Format text professionally</Heading>
                  <Text size="2" color="gray" className="quickfiles-section-copy">
                    Paste raw text and generate a polished, dark-themed PDF.
                  </Text>
                </Flex>

                <Grid columns={{ initial: "1", md: "3" }} gap="4">
                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Title
                    </Text>
                    <TextField.Root
                      mt="2"
                      size="3"
                      radius="large"
                      value={textDraft.title}
                      onChange={(event) => updateTextDraft("title", event.target.value)}
                    />
                  </Box>

                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Author
                    </Text>
                    <TextField.Root
                      mt="2"
                      size="3"
                      radius="large"
                      value={textDraft.author}
                      onChange={(event) => updateTextDraft("author", event.target.value)}
                    />
                  </Box>

                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Date
                    </Text>
                    <TextField.Root
                      mt="2"
                      size="3"
                      radius="large"
                      type="date"
                      value={textDraft.date}
                      onChange={(event) => updateTextDraft("date", event.target.value)}
                    />
                  </Box>
                </Grid>

                <Box>
                  <Text as="label" size="2" weight="medium">
                    Body text
                  </Text>
                  <TextArea
                    mt="2"
                    size="3"
                    radius="large"
                    resize="vertical"
                    className="quickfiles-text-input"
                    value={textDraft.body}
                    onChange={(event) => updateTextDraft("body", event.target.value)}
                  />
                </Box>

                <Flex gap="2" wrap="wrap">
                  <Button
                    className="action-button"
                    type="submit"
                    size="3"
                    color="sky"
                    disabled={!textDraft.body.trim() || isBusy}
                  >
                    Convert to PDF
                  </Button>
                  <Button
                    className="action-button"
                    type="button"
                    size="3"
                    variant="surface"
                    color="gray"
                    onClick={() => downloadFile(generatedPdfUrl, generatedPdfName)}
                    disabled={!generatedPdfUrl}
                  >
                    Download .pdf
                  </Button>
                </Flex>

                {generatedPdfUrl ? (
                  <iframe
                    title="QuickFiles text to PDF preview"
                    src={generatedPdfUrl}
                    className="quickfiles-pdf-preview-frame"
                  />
                ) : (
                  <Box className="viewer-empty-state">
                    <Text size="3" color="gray">
                      Your converted PDF preview will appear here.
                    </Text>
                  </Box>
                )}
              </Flex>
            </form>
          </Card>
        </Flex>
      </Container>
    </Box>
  );
}

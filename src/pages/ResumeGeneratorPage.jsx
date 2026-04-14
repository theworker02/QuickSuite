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
  Text,
  TextArea,
  TextField
} from "@radix-ui/themes";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import AppNavigation from "../components/AppNavigation";
import { buildResumePdfFromDraft } from "../pdf-utils";
import { ROUTES } from "../routes";
import loadingAnimationUrl from "../assets/loading-animation-blue.lottie?url";

const INITIAL_RESUME = {
  fullName: "Jordan Lee",
  professionalTitle: "Product Designer",
  email: "jordan@example.com",
  phone: "(555) 123-4567",
  location: "New York, NY",
  summary:
    "Versatile product designer with experience shaping user flows, design systems, and polished launch-ready interfaces across web products.",
  experience:
    "Senior Product Designer — Northstar Labs (2022-Present)\nLed end-to-end design for onboarding, billing, and analytics experiences while partnering closely with product and engineering.\n\nProduct Designer — Maple Creative (2019-2022)\nDesigned responsive marketing sites, internal dashboards, and reusable components for fast-moving client teams.",
  skills: "Figma, Design Systems, UX Research, Prototyping, Accessibility, Collaboration"
};

const RESUME_STYLE_OPTIONS = [
  {
    id: "studio",
    label: "Studio",
    description: "Soft panels, accent tags, and a polished modern header."
  },
  {
    id: "classic",
    label: "Classic",
    description: "Clean dividers and restrained details for a timeless look."
  },
  {
    id: "executive",
    label: "Executive",
    description: "Stronger hierarchy with premium rails and warmer paper tones."
  },
  {
    id: "minimal",
    label: "Minimal",
    description: "Ultra-clean spacing with subtle lines and neutral balance."
  },
  {
    id: "refined",
    label: "Refined",
    description: "Muted editorial styling with softer neutral paper tones."
  }
];

const RESUME_ACCENT_OPTIONS = [
  { id: "sky", label: "Sky", swatch: "#6db9ff" },
  { id: "teal", label: "Teal", swatch: "#43c7c1" },
  { id: "emerald", label: "Emerald", swatch: "#49c58f" },
  { id: "coral", label: "Coral", swatch: "#ff8f73" },
  { id: "rose", label: "Rose", swatch: "#f18cab" },
  { id: "gold", label: "Gold", swatch: "#d5aa5a" },
  { id: "indigo", label: "Indigo", swatch: "#8392ff" },
  { id: "slate", label: "Slate", swatch: "#95a6bf" },
  { id: "graphite", label: "Graphite", swatch: "#7f8898" },
  { id: "stone", label: "Stone", swatch: "#b29f89" },
  { id: "charcoal", label: "Charcoal", swatch: "#697382" },
  { id: "sage", label: "Sage", swatch: "#8da494" }
];

function buildCoverLetterMessage(resumeDraft, companyName, hiringManager) {
  const greetingName = hiringManager?.trim() || "Hiring Team";
  const companyLabel = companyName?.trim() || "your team";
  const summaryText =
    resumeDraft.summary?.trim() ||
    "I bring a thoughtful, collaborative approach and a strong focus on quality.";
  const firstExperienceLine = resumeDraft.experience
    ?.split("\n")
    .map((line) => line.trim())
    .find(Boolean);
  const highlightedSkills = resumeDraft.skills
    ?.split(",")
    .map((skill) => skill.trim())
    .filter(Boolean)
    .slice(0, 4)
    .join(", ");

  return `Dear ${greetingName},

I'm excited to apply for the ${resumeDraft.professionalTitle || "open"} role at ${companyLabel}. ${summaryText}

${
  firstExperienceLine
    ? `Most recently, I built experience through ${firstExperienceLine}.`
    : "I have built my experience across fast-moving teams and collaborative projects."
} ${
    highlightedSkills
      ? `My work is grounded in ${highlightedSkills}.`
      : "My work is grounded in clear communication, strong execution, and a user-centered mindset."
  }

I'd welcome the opportunity to contribute to ${companyLabel} and share more about how I can support the team. Thank you for your time and consideration.

Sincerely,
${resumeDraft.fullName || "Your Name"}`;
}

function buildInitialCoverLetterDraft(resumeDraft) {
  const companyName = "Northstar Labs";
  const hiringManager = "Hiring Team";

  return {
    companyName,
    hiringManager,
    message: buildCoverLetterMessage(resumeDraft, companyName, hiringManager)
  };
}

function statusColor(status) {
  if (status === "Error") {
    return "red";
  }

  if (status === "Ready") {
    return "green";
  }

  return "sky";
}

function buildResumeFileName(fullName) {
  const baseName = (fullName || "resume")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${baseName || "resume"}.pdf`;
}

export default function ResumeGeneratorPage() {
  const [resumeDraft, setResumeDraft] = useState(INITIAL_RESUME);
  const [resumeStylePreset, setResumeStylePreset] = useState("studio");
  const [resumeAccentKey, setResumeAccentKey] = useState("sky");
  const [coverLetterDraft, setCoverLetterDraft] = useState(() =>
    buildInitialCoverLetterDraft(INITIAL_RESUME)
  );
  const [resumePdfBytes, setResumePdfBytes] = useState(null);
  const [resumePdfName, setResumePdfName] = useState("resume.pdf");
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [status, setStatus] = useState("Ready");
  const [errorMessage, setErrorMessage] = useState("");
  const [isCoverLetterCustomized, setIsCoverLetterCustomized] = useState(false);

  const isBusy = status === "Generating";
  const selectedStyleOption =
    RESUME_STYLE_OPTIONS.find((option) => option.id === resumeStylePreset) ||
    RESUME_STYLE_OPTIONS[0];
  const selectedAccentOption =
    RESUME_ACCENT_OPTIONS.find((option) => option.id === resumeAccentKey) ||
    RESUME_ACCENT_OPTIONS[0];

  useEffect(() => {
    if (!resumePdfBytes) {
      setDownloadUrl(null);
      return undefined;
    }

    const objectUrl = URL.createObjectURL(
      new Blob([resumePdfBytes], { type: "application/pdf" })
    );
    setDownloadUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [resumePdfBytes]);

  useEffect(() => {
    if (isCoverLetterCustomized) {
      return;
    }

    setCoverLetterDraft((current) => ({
      ...current,
      message: buildCoverLetterMessage(
        resumeDraft,
        current.companyName,
        current.hiringManager
      )
    }));
  }, [isCoverLetterCustomized, resumeDraft]);

  function updateResumeDraft(key, value) {
    setResumeDraft((current) => ({
      ...current,
      [key]: value
    }));
  }

  function updateCoverLetterDraft(key, value) {
    setCoverLetterDraft((current) => {
      const next = {
        ...current,
        [key]: value
      };

      if (key !== "message" && !isCoverLetterCustomized) {
        next.message = buildCoverLetterMessage(
          resumeDraft,
          next.companyName,
          next.hiringManager
        );
      }

      return next;
    });

    if (key === "message") {
      setIsCoverLetterCustomized(true);
    }
  }

  function handleRefreshCoverLetter() {
    setIsCoverLetterCustomized(false);
    setCoverLetterDraft((current) => ({
      ...current,
      message: buildCoverLetterMessage(
        resumeDraft,
        current.companyName,
        current.hiringManager
      )
    }));
  }

  async function handleGenerateResume(event) {
    event.preventDefault();
    setStatus("Generating");
    setErrorMessage("");

    try {
      const pdfBytes = await buildResumePdfFromDraft({
        ...resumeDraft,
        stylePreset: resumeStylePreset,
        accentKey: resumeAccentKey
      });
      setResumePdfBytes(pdfBytes);
      setResumePdfName(buildResumeFileName(resumeDraft.fullName));
      setStatus("Ready");
    } catch (error) {
      console.error(error);
      setStatus("Error");
      setErrorMessage("The resume PDF could not be generated.");
    }
  }

  function handleDownloadResume() {
    if (!downloadUrl) {
      return;
    }

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = resumePdfName;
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
              Building resume...
            </Text>
            <Text size="2" color="gray">
              Formatting your resume into a clean PDF.
            </Text>
          </div>
        </div>
      ) : null}

      <Container size="4">
        <Flex direction="column" gap="6">
          <AppNavigation currentRoute={ROUTES.resumeGenerator} />

          <Box className="page-header">
            <Flex
              direction={{ initial: "column", md: "row" }}
              justify="between"
              align={{ initial: "start", md: "center" }}
              gap="5"
            >
              <Flex direction="column" gap="3" className="page-header-copy">
                <Heading size="8" className="page-header-title">
                  QuickResume
                </Heading>
                <Text size="3" color="gray" className="page-header-text">
                  Fill in the essentials, generate a polished resume PDF, preview
                  it, and download it when it feels right.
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
                  onClick={handleDownloadResume}
                  disabled={!downloadUrl}
                >
                  Download resume
                </Button>
              </Flex>
            </Flex>
          </Box>

          <Card size="3" className="workspace-card">
            <Flex direction="column" gap="4">
              <Flex direction="column" gap="1">
                <Heading size="5">Visual styling</Heading>
                <Text size="2" color="gray">
                  Pick a design preset and accent color. The layout stays readable,
                  but the generated PDF gets a stronger visual finish.
                </Text>
              </Flex>

              <Grid columns={{ initial: "1", md: "2", xl: "3" }} gap="3">
                {RESUME_STYLE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className="resume-style-option"
                    data-active={resumeStylePreset === option.id}
                    onClick={() => setResumeStylePreset(option.id)}
                  >
                    <div
                      className={`resume-style-preview resume-style-preview-${option.id}`}
                      aria-hidden="true"
                    >
                      <span className="resume-style-preview-title" />
                      <span className="resume-style-preview-line resume-style-preview-line-wide" />
                      <span className="resume-style-preview-line" />
                      <span className="resume-style-preview-line" />
                    </div>
                    <Flex direction="column" gap="1" align="start">
                      <Text size="3" weight="medium">
                        {option.label}
                      </Text>
                      <Text size="1" color="gray" className="resume-style-description">
                        {option.description}
                      </Text>
                    </Flex>
                  </button>
                ))}
              </Grid>

              <Flex direction="column" gap="2">
                <Text size="2" weight="medium">
                  Accent color
                </Text>

                <Flex gap="2" wrap="wrap">
                  {RESUME_ACCENT_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className="resume-accent-option"
                      data-active={resumeAccentKey === option.id}
                      onClick={() => setResumeAccentKey(option.id)}
                    >
                      <span
                        className="resume-accent-swatch"
                        style={{ backgroundColor: option.swatch }}
                        aria-hidden="true"
                      />
                      <Text size="1" weight="medium">
                        {option.label}
                      </Text>
                    </button>
                  ))}
                </Flex>
              </Flex>

              <Text size="1" color="gray">
                Style changes apply the next time you generate the resume.
              </Text>
            </Flex>
          </Card>

          <Grid columns={{ initial: "1", lg: "2" }} gap="4" align="start">
            <Card size="3" className="workspace-card">
              <form onSubmit={handleGenerateResume}>
                <Flex direction="column" gap="4">
                  <Heading size="5">Resume details</Heading>

                  <Grid columns={{ initial: "1", sm: "2" }} gap="4">
                    <Box>
                      <Text as="label" size="2" weight="medium">
                        Full name
                      </Text>
                      <TextField.Root
                        mt="2"
                        size="3"
                        radius="large"
                        value={resumeDraft.fullName}
                        onChange={(event) =>
                          updateResumeDraft("fullName", event.target.value)
                        }
                      />
                    </Box>

                    <Box>
                      <Text as="label" size="2" weight="medium">
                        Professional title
                      </Text>
                      <TextField.Root
                        mt="2"
                        size="3"
                        radius="large"
                        value={resumeDraft.professionalTitle}
                        onChange={(event) =>
                          updateResumeDraft("professionalTitle", event.target.value)
                        }
                      />
                    </Box>

                    <Box>
                      <Text as="label" size="2" weight="medium">
                        Email
                      </Text>
                      <TextField.Root
                        mt="2"
                        size="3"
                        radius="large"
                        value={resumeDraft.email}
                        onChange={(event) =>
                          updateResumeDraft("email", event.target.value)
                        }
                      />
                    </Box>

                    <Box>
                      <Text as="label" size="2" weight="medium">
                        Phone
                      </Text>
                      <TextField.Root
                        mt="2"
                        size="3"
                        radius="large"
                        value={resumeDraft.phone}
                        onChange={(event) =>
                          updateResumeDraft("phone", event.target.value)
                        }
                      />
                    </Box>
                  </Grid>

                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Location
                    </Text>
                    <TextField.Root
                      mt="2"
                      size="3"
                      radius="large"
                      value={resumeDraft.location}
                      onChange={(event) =>
                        updateResumeDraft("location", event.target.value)
                      }
                    />
                  </Box>

                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Summary
                    </Text>
                    <TextArea
                      mt="2"
                      size="3"
                      radius="large"
                      resize="vertical"
                      value={resumeDraft.summary}
                      onChange={(event) =>
                        updateResumeDraft("summary", event.target.value)
                      }
                      className="resume-summary"
                    />
                  </Box>

                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Experience
                    </Text>
                    <Text size="1" color="gray">
                      Use a blank line between roles or projects.
                    </Text>
                    <TextArea
                      mt="2"
                      size="3"
                      radius="large"
                      resize="vertical"
                      value={resumeDraft.experience}
                      onChange={(event) =>
                        updateResumeDraft("experience", event.target.value)
                      }
                      className="resume-experience"
                    />
                  </Box>

                  <Box>
                    <Text as="label" size="2" weight="medium">
                      Skills
                    </Text>
                    <TextField.Root
                      mt="2"
                      size="3"
                      radius="large"
                      value={resumeDraft.skills}
                      onChange={(event) =>
                        updateResumeDraft("skills", event.target.value)
                      }
                      placeholder="Figma, UX Research, Accessibility"
                    />
                  </Box>

                  {errorMessage ? (
                    <Box className="viewer-notice viewer-notice-error">
                      <Text size="2">{errorMessage}</Text>
                    </Box>
                  ) : null}

                  <Button
                    type="submit"
                    size="3"
                    color="sky"
                    className="action-button"
                    loading={isBusy}
                  >
                    Generate resume PDF
                  </Button>
                </Flex>
              </form>
            </Card>

            <Card size="3" className="viewer-card">
              <Flex direction="column" gap="4">
                <div>
                  <Heading size="5">Preview</Heading>
                  <Text size="2" color="gray">
                    Generate the PDF to preview your selected style here.
                  </Text>
                  <Flex gap="2" wrap="wrap" mt="3">
                    <Badge size="1" variant="soft" color="sky">
                      {selectedStyleOption.label}
                    </Badge>
                    <Badge size="1" variant="surface" color="gray">
                      {selectedAccentOption.label} accent
                    </Badge>
                  </Flex>
                </div>

                {downloadUrl ? (
                  <iframe
                    title="Resume PDF preview"
                    src={downloadUrl}
                    className="resume-preview-frame"
                  />
                ) : (
                  <Box className="viewer-empty-state">
                    <Text size="3" color="gray">
                      Your generated resume will appear here once you click the
                      button.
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
                  <Heading size="5">Draft a cover letter</Heading>
                  <Text size="2" color="gray">
                    Start with a reusable draft, then tailor it for the role you
                    want.
                  </Text>
                </div>

                <Button
                  type="button"
                  size="2"
                  variant="surface"
                  color="sky"
                  className="action-button"
                  onClick={handleRefreshCoverLetter}
                >
                  Refresh draft
                </Button>
              </Flex>

              <Grid columns={{ initial: "1", sm: "2" }} gap="4">
                <Box>
                  <Text as="label" size="2" weight="medium">
                    Company
                  </Text>
                  <TextField.Root
                    mt="2"
                    size="3"
                    radius="large"
                    value={coverLetterDraft.companyName}
                    onChange={(event) =>
                      updateCoverLetterDraft("companyName", event.target.value)
                    }
                  />
                </Box>

                <Box>
                  <Text as="label" size="2" weight="medium">
                    Hiring manager
                  </Text>
                  <TextField.Root
                    mt="2"
                    size="3"
                    radius="large"
                    value={coverLetterDraft.hiringManager}
                    onChange={(event) =>
                      updateCoverLetterDraft("hiringManager", event.target.value)
                    }
                  />
                </Box>
              </Grid>

              <Box>
                <Text as="label" size="2" weight="medium">
                  Cover letter
                </Text>
                <TextArea
                  mt="2"
                  size="3"
                  radius="large"
                  resize="vertical"
                  value={coverLetterDraft.message}
                  onChange={(event) =>
                    updateCoverLetterDraft("message", event.target.value)
                  }
                  className="cover-letter-message"
                />
              </Box>
            </Flex>
          </Card>
        </Flex>
      </Container>
    </Box>
  );
}

function splitParagraphs(text) {
  return text
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function wrapText(text, font, fontSize, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;

    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      currentLine = candidate;
      continue;
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    currentLine = word;
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function splitResumeBlocks(text) {
  return text
    .trim()
    .split(/\n\s*\n/)
    .map((block) => block.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function applyDarkPageTheme(page, rgb) {
  page.drawRectangle({
    x: 0,
    y: 0,
    width: page.getWidth(),
    height: page.getHeight(),
    color: rgb(0.12, 0.14, 0.18)
  });
}

const RESUME_ACCENTS = {
  sky: {
    primary: [0.38, 0.64, 0.98],
    soft: [0.9, 0.95, 1],
    deep: [0.19, 0.33, 0.55]
  },
  teal: {
    primary: [0.26, 0.78, 0.76],
    soft: [0.89, 0.98, 0.97],
    deep: [0.12, 0.38, 0.39]
  },
  emerald: {
    primary: [0.29, 0.76, 0.56],
    soft: [0.9, 0.98, 0.94],
    deep: [0.13, 0.4, 0.29]
  },
  coral: {
    primary: [0.99, 0.56, 0.45],
    soft: [1, 0.94, 0.91],
    deep: [0.56, 0.28, 0.22]
  },
  rose: {
    primary: [0.95, 0.55, 0.68],
    soft: [0.99, 0.92, 0.95],
    deep: [0.54, 0.22, 0.31]
  },
  gold: {
    primary: [0.84, 0.67, 0.35],
    soft: [0.99, 0.96, 0.88],
    deep: [0.48, 0.34, 0.15]
  },
  indigo: {
    primary: [0.51, 0.57, 1],
    soft: [0.93, 0.94, 1],
    deep: [0.26, 0.29, 0.58]
  },
  slate: {
    primary: [0.58, 0.65, 0.75],
    soft: [0.94, 0.96, 0.98],
    deep: [0.3, 0.35, 0.44]
  },
  graphite: {
    primary: [0.48, 0.52, 0.59],
    soft: [0.93, 0.95, 0.97],
    deep: [0.24, 0.27, 0.33]
  },
  stone: {
    primary: [0.66, 0.6, 0.53],
    soft: [0.97, 0.95, 0.92],
    deep: [0.38, 0.33, 0.28]
  },
  charcoal: {
    primary: [0.4, 0.45, 0.51],
    soft: [0.92, 0.94, 0.96],
    deep: [0.2, 0.23, 0.28]
  },
  sage: {
    primary: [0.55, 0.64, 0.57],
    soft: [0.93, 0.97, 0.94],
    deep: [0.29, 0.37, 0.32]
  }
};

const RESUME_STYLE_PRESETS = {
  classic: {
    headerVariant: "classic",
    sectionVariant: "classic",
    markerVariant: "dot",
    skillVariant: "inline",
    pageTone: [1, 1, 1],
    bodyTone: [0.18, 0.21, 0.27],
    mutedTone: [0.37, 0.43, 0.51],
    dividerTone: [0.84, 0.88, 0.93],
    firstPageCursorY: 638,
    nextPageCursorY: 724
  },
  studio: {
    headerVariant: "studio",
    sectionVariant: "studio",
    markerVariant: "square",
    skillVariant: "chips",
    pageTone: [0.98, 0.99, 1],
    bodyTone: [0.16, 0.2, 0.26],
    mutedTone: [0.34, 0.4, 0.48],
    dividerTone: [0.82, 0.89, 0.96],
    firstPageCursorY: 616,
    nextPageCursorY: 716
  },
  executive: {
    headerVariant: "executive",
    sectionVariant: "executive",
    markerVariant: "bar",
    skillVariant: "inline",
    pageTone: [0.992, 0.988, 0.98],
    bodyTone: [0.17, 0.18, 0.2],
    mutedTone: [0.39, 0.39, 0.42],
    dividerTone: [0.83, 0.82, 0.78],
    firstPageCursorY: 634,
    nextPageCursorY: 720
  },
  minimal: {
    headerVariant: "classic",
    sectionVariant: "classic",
    markerVariant: "dot",
    skillVariant: "inline",
    pageTone: [0.995, 0.996, 0.998],
    bodyTone: [0.14, 0.16, 0.2],
    mutedTone: [0.35, 0.39, 0.45],
    dividerTone: [0.86, 0.89, 0.93],
    firstPageCursorY: 638,
    nextPageCursorY: 724
  },
  refined: {
    headerVariant: "studio",
    sectionVariant: "studio",
    markerVariant: "square",
    skillVariant: "chips",
    pageTone: [0.992, 0.992, 0.988],
    bodyTone: [0.16, 0.17, 0.19],
    mutedTone: [0.39, 0.38, 0.36],
    dividerTone: [0.84, 0.83, 0.8],
    firstPageCursorY: 616,
    nextPageCursorY: 716
  }
};

function toRgb(rgb, values) {
  return rgb(values[0], values[1], values[2]);
}

function resolveResumeAccent(accentKey) {
  return RESUME_ACCENTS[accentKey] || RESUME_ACCENTS.sky;
}

function resolveResumeStylePreset(stylePreset) {
  return RESUME_STYLE_PRESETS[stylePreset] || RESUME_STYLE_PRESETS.studio;
}

function formatDocumentDate(dateValue) {
  if (!dateValue) {
    return new Date().toLocaleDateString();
  }

  const parsedDate = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return dateValue;
  }

  return parsedDate.toLocaleDateString();
}

export async function buildPdfFromDraft({ title, author, date, body }) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  let page = pdfDoc.addPage([612, 792]);
  applyDarkPageTheme(page, rgb);
  let cursorY = 730;
  const margin = 56;
  const lineGap = 8;
  const contentWidth = page.getWidth() - margin * 2;

  function addNewPage() {
    page = pdfDoc.addPage([612, 792]);
    applyDarkPageTheme(page, rgb);
    cursorY = 730;
  }

  page.drawText(title.trim() || "Untitled Document", {
    x: margin,
    y: cursorY,
    font: boldFont,
    size: 24,
    color: rgb(0.97, 0.98, 0.99)
  });
  cursorY -= 30;

  const metaLine = `Prepared ${formatDocumentDate(date)}${author ? ` • ${author}` : ""}`;
  page.drawText(metaLine, {
    x: margin,
    y: cursorY,
    font: regularFont,
    size: 10,
    color: rgb(0.72, 0.77, 0.82)
  });
  cursorY -= 34;

  for (const paragraph of splitParagraphs(body)) {
    const lines = wrapText(paragraph, regularFont, 12, contentWidth);
    const paragraphHeight = lines.length * 18 + lineGap;

    if (cursorY - paragraphHeight < 120) {
      addNewPage();
    }

    for (const line of lines) {
      page.drawText(line, {
        x: margin,
        y: cursorY,
        font: regularFont,
        size: 12,
        color: rgb(0.92, 0.95, 0.97)
      });
      cursorY -= 18;
    }

    cursorY -= lineGap;
  }

  if (cursorY < 150) {
    addNewPage();
  }

  page.drawLine({
    start: { x: margin, y: 92 },
    end: { x: margin + 180, y: 92 },
    thickness: 1,
    color: rgb(0.74, 0.8, 0.86)
  });
  page.drawText("Signature", {
    x: margin,
    y: 74,
    font: regularFont,
    size: 10,
    color: rgb(0.74, 0.8, 0.86)
  });

  return new Uint8Array(await pdfDoc.save());
}

export async function buildResumePdfFromDraft({
  fullName,
  professionalTitle,
  email,
  phone,
  location,
  summary,
  experience,
  skills,
  stylePreset = "studio",
  accentKey = "sky"
}) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const style = resolveResumeStylePreset(stylePreset);
  const accent = resolveResumeAccent(accentKey);
  const bodyColor = toRgb(rgb, style.bodyTone);
  const mutedColor = toRgb(rgb, style.mutedTone);
  const dividerColor = toRgb(rgb, style.dividerTone);
  const pageColor = toRgb(rgb, style.pageTone);
  const accentPrimary = toRgb(rgb, accent.primary);
  const accentSoft = toRgb(rgb, accent.soft);
  const accentDeep = toRgb(rgb, accent.deep);
  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  const nameText = (fullName || "").trim() || "Your Name";
  const titleText = (professionalTitle || "").trim() || "Professional Title";
  const contactLine = [email, phone, location].filter(Boolean).join("  •  ");
  const summaryText = (summary || "").trim();
  const experienceText = (experience || "").trim();
  const skillsList = (skills || "")
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
  let page;
  let cursorY = style.firstPageCursorY;

  function decoratePage(isFirstPage) {
    page.drawRectangle({
      x: 0,
      y: 0,
      width: pageWidth,
      height: pageHeight,
      color: pageColor
    });

    if (style.headerVariant === "classic") {
      page.drawLine({
        start: { x: margin, y: 760 },
        end: { x: pageWidth - margin, y: 760 },
        thickness: 2.4,
        color: accentPrimary
      });
    }

    if (style.headerVariant === "studio") {
      page.drawRectangle({
        x: 26,
        y: 26,
        width: pageWidth - 52,
        height: pageHeight - 52,
        borderColor: dividerColor,
        borderWidth: 1
      });

      if (!isFirstPage) {
        page.drawRectangle({
          x: margin - 8,
          y: 742,
          width: contentWidth + 16,
          height: 6,
          color: accentPrimary
        });
      }
    }

    if (style.headerVariant === "executive") {
      page.drawRectangle({
        x: 28,
        y: 34,
        width: 10,
        height: pageHeight - 68,
        color: accentDeep
      });
      page.drawLine({
        start: { x: 50, y: 758 },
        end: { x: pageWidth - 36, y: 758 },
        thickness: 1,
        color: dividerColor
      });

      if (!isFirstPage) {
        page.drawText("CONTINUED", {
          x: pageWidth - margin - 62,
          y: 736,
          font: boldFont,
          size: 8,
          color: accentDeep
        });
      }
    }
  }

  function drawHeader() {
    if (style.headerVariant === "studio") {
      page.drawRectangle({
        x: margin - 12,
        y: 644,
        width: contentWidth + 24,
        height: 108,
        color: accentSoft
      });
      page.drawRectangle({
        x: margin - 12,
        y: 744,
        width: contentWidth + 24,
        height: 8,
        color: accentPrimary
      });
      page.drawRectangle({
        x: margin - 12,
        y: 644,
        width: 10,
        height: 108,
        color: accentPrimary
      });

      page.drawText(nameText, {
        x: margin + 14,
        y: 712,
        font: boldFont,
        size: 30,
        color: bodyColor
      });
      page.drawText(titleText, {
        x: margin + 14,
        y: 684,
        font: regularFont,
        size: 13,
        color: accentDeep
      });

      if (contactLine) {
        page.drawText(contactLine, {
          x: margin + 14,
          y: 662,
          font: regularFont,
          size: 10,
          color: mutedColor
        });
      }

      cursorY = style.firstPageCursorY;
      return;
    }

    if (style.headerVariant === "executive") {
      page.drawText("RESUME", {
        x: pageWidth - margin - 44,
        y: 736,
        font: boldFont,
        size: 9,
        color: accentDeep
      });
      page.drawText(nameText, {
        x: margin,
        y: 716,
        font: boldFont,
        size: 29,
        color: bodyColor
      });
      page.drawText(titleText, {
        x: margin,
        y: 690,
        font: regularFont,
        size: 12,
        color: accentDeep
      });

      if (contactLine) {
        page.drawText(contactLine, {
          x: margin,
          y: 668,
          font: regularFont,
          size: 10,
          color: mutedColor
        });
      }

      page.drawLine({
        start: { x: margin, y: 650 },
        end: { x: margin + contentWidth, y: 650 },
        thickness: 0.9,
        color: dividerColor
      });
      cursorY = style.firstPageCursorY;
      return;
    }

    page.drawText(nameText, {
      x: margin,
      y: 720,
      font: boldFont,
      size: 28,
      color: bodyColor
    });
    page.drawText(titleText, {
      x: margin,
      y: 690,
      font: regularFont,
      size: 13,
      color: accentPrimary
    });

    if (contactLine) {
      page.drawText(contactLine, {
        x: margin,
        y: 668,
        font: regularFont,
        size: 10,
        color: mutedColor
      });
    }

    page.drawLine({
      start: { x: margin, y: 650 },
      end: { x: margin + contentWidth, y: 650 },
      thickness: 1.4,
      color: dividerColor
    });
    cursorY = style.firstPageCursorY;
  }

  function addNewPage() {
    page = pdfDoc.addPage([pageWidth, pageHeight]);
    decoratePage(false);
    cursorY = style.nextPageCursorY;
  }

  function ensureSpace(heightNeeded) {
    if (cursorY - heightNeeded < 56) {
      addNewPage();
    }
  }

  function drawSectionHeading(label) {
    const headingText = label.toUpperCase();

    if (style.sectionVariant === "studio") {
      const tagWidth = boldFont.widthOfTextAtSize(headingText, 9) + 20;
      ensureSpace(30);
      page.drawRectangle({
        x: margin,
        y: cursorY - 4,
        width: tagWidth,
        height: 18,
        color: accentSoft
      });
      page.drawText(headingText, {
        x: margin + 10,
        y: cursorY,
        font: boldFont,
        size: 9,
        color: accentDeep
      });
      cursorY -= 24;
      return;
    }

    if (style.sectionVariant === "executive") {
      const labelWidth = boldFont.widthOfTextAtSize(headingText, 10);
      ensureSpace(34);
      page.drawRectangle({
        x: margin,
        y: cursorY + 1,
        width: 5,
        height: 12,
        color: accentPrimary
      });
      page.drawText(headingText, {
        x: margin + 14,
        y: cursorY,
        font: boldFont,
        size: 10,
        color: bodyColor
      });
      page.drawLine({
        start: { x: margin + 20 + labelWidth, y: cursorY + 5 },
        end: { x: margin + contentWidth, y: cursorY + 5 },
        thickness: 0.8,
        color: dividerColor
      });
      cursorY -= 20;
      return;
    }

    ensureSpace(34);
    page.drawText(headingText, {
      x: margin,
      y: cursorY,
      font: boldFont,
      size: 10,
      color: accentPrimary
    });
    cursorY -= 12;
    page.drawLine({
      start: { x: margin, y: cursorY },
      end: { x: margin + contentWidth, y: cursorY },
      thickness: 1,
      color: dividerColor
    });
    cursorY -= 18;
  }

  function drawWrappedParagraph(text, options = {}) {
    const {
      color = bodyColor,
      font = regularFont,
      fontSize = 11,
      indent = 0,
      paragraphGap = 10
    } = options;

    const lines = wrapText(text, font, fontSize, contentWidth - indent);
    ensureSpace(lines.length * 16 + paragraphGap);

    for (const line of lines) {
      page.drawText(line, {
        x: margin + indent,
        y: cursorY,
        font,
        size: fontSize,
        color
      });
      cursorY -= 16;
    }

    cursorY -= paragraphGap;
  }

  function drawExperienceMarker() {
    if (style.markerVariant === "square") {
      page.drawRectangle({
        x: margin,
        y: cursorY + 4,
        width: 6,
        height: 6,
        color: accentPrimary
      });
      return;
    }

    if (style.markerVariant === "bar") {
      page.drawRectangle({
        x: margin,
        y: cursorY + 5,
        width: 9,
        height: 2.5,
        color: accentPrimary
      });
      return;
    }

    page.drawCircle({
      x: margin + 5,
      y: cursorY + 8,
      size: 2.5,
      color: accentPrimary
    });
  }

  function drawSkillChips(items) {
    const chipFontSize = 9;
    const chipHeight = 18;
    const chipGapX = 8;
    const chipGapY = 10;
    const chipPaddingX = 10;
    const rows = [];
    let currentRow = [];
    let currentWidth = 0;

    for (const item of items) {
      const width =
        regularFont.widthOfTextAtSize(item, chipFontSize) + chipPaddingX * 2;
      const nextWidth = currentRow.length
        ? currentWidth + chipGapX + width
        : currentWidth + width;

      if (currentRow.length && nextWidth > contentWidth) {
        rows.push(currentRow);
        currentRow = [{ item, width }];
        currentWidth = width;
        continue;
      }

      currentRow.push({ item, width });
      currentWidth = nextWidth;
    }

    if (currentRow.length) {
      rows.push(currentRow);
    }

    const totalHeight =
      rows.length * chipHeight + Math.max(0, rows.length - 1) * chipGapY + 4;
    ensureSpace(totalHeight);

    for (const row of rows) {
      let rowX = margin;

      for (const chip of row) {
        page.drawRectangle({
          x: rowX,
          y: cursorY - 4,
          width: chip.width,
          height: chipHeight,
          color: accentSoft
        });
        page.drawText(chip.item, {
          x: rowX + chipPaddingX,
          y: cursorY + 2,
          font: regularFont,
          size: chipFontSize,
          color: accentDeep
        });
        rowX += chip.width + chipGapX;
      }

      cursorY -= chipHeight + chipGapY;
    }

    cursorY += 6;
  }

  page = pdfDoc.addPage([pageWidth, pageHeight]);
  decoratePage(true);
  drawHeader();

  if (summaryText) {
    drawSectionHeading("Summary");
    drawWrappedParagraph(summaryText);
  }

  if (experienceText) {
    drawSectionHeading("Experience");

    for (const block of splitResumeBlocks(experienceText)) {
      ensureSpace(40);
      drawExperienceMarker();
      drawWrappedParagraph(block, {
        indent: 16,
        paragraphGap: 8
      });
    }
  }

  if (skillsList.length) {
    drawSectionHeading("Skills");

    if (style.skillVariant === "chips") {
      drawSkillChips(skillsList);
    } else {
      const skillsLine = skillsList.join("  •  ");
      drawWrappedParagraph(skillsLine, {
        color: bodyColor,
        paragraphGap: 0
      });
    }
  }

  return new Uint8Array(await pdfDoc.save());
}

export async function buildQuickNotesPdf({ title, owner, date, summary }) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const pageSize = [612, 792];
  const margin = 52;
  const contentWidth = pageSize[0] - margin * 2;
  const sectionLabels = {
    keyPoints: "Key points",
    actionItems: "Action items",
    decisions: "Decisions",
    risks: "Risks and blockers",
    openQuestions: "Open questions"
  };
  const safeSummary = summary || {
    headline: "Professional notes summary",
    executiveSummary: "No notes were provided.",
    sectionOrder: Object.keys(sectionLabels),
    sections: {
      keyPoints: [],
      actionItems: [],
      decisions: [],
      risks: [],
      openQuestions: []
    },
    keywords: [],
    sourceCount: 0,
    selectedCount: 0,
    engineMode: "rust"
  };
  let page = pdfDoc.addPage(pageSize);
  let cursorY = 662;

  function addPage() {
    page = pdfDoc.addPage(pageSize);
    cursorY = 740;
  }

  function ensureSpace(heightNeeded) {
    if (cursorY - heightNeeded < 58) {
      addPage();
    }
  }

  function drawHeading(label) {
    ensureSpace(30);
    page.drawText(label.toUpperCase(), {
      x: margin,
      y: cursorY,
      font: boldFont,
      size: 10,
      color: rgb(0.2, 0.36, 0.62)
    });
    cursorY -= 12;
    page.drawLine({
      start: { x: margin, y: cursorY },
      end: { x: margin + contentWidth, y: cursorY },
      thickness: 1,
      color: rgb(0.84, 0.89, 0.95)
    });
    cursorY -= 16;
  }

  function drawParagraph(text, fontSize = 11, color = rgb(0.18, 0.21, 0.27)) {
    const lines = wrapText(text, regularFont, fontSize, contentWidth);
    ensureSpace(lines.length * 16 + 8);

    for (const line of lines) {
      page.drawText(line, {
        x: margin,
        y: cursorY,
        font: regularFont,
        size: fontSize,
        color
      });
      cursorY -= 16;
    }

    cursorY -= 8;
  }

  function drawBullets(lines) {
    for (const line of lines) {
      const wrapped = wrapText(line, regularFont, 10.7, contentWidth - 16);
      ensureSpace(wrapped.length * 15 + 6);
      page.drawCircle({
        x: margin + 4,
        y: cursorY + 5,
        size: 2.2,
        color: rgb(0.24, 0.46, 0.74)
      });

      for (const wrappedLine of wrapped) {
        page.drawText(wrappedLine, {
          x: margin + 14,
          y: cursorY,
          font: regularFont,
          size: 10.7,
          color: rgb(0.18, 0.21, 0.27)
        });
        cursorY -= 15;
      }

      cursorY -= 4;
    }
  }

  page.drawRectangle({
    x: 0,
    y: 700,
    width: pageSize[0],
    height: 92,
    color: rgb(0.92, 0.96, 1)
  });
  page.drawRectangle({
    x: 0,
    y: 780,
    width: pageSize[0],
    height: 12,
    color: rgb(0.42, 0.66, 0.95)
  });
  page.drawText((title || "").trim() || "QuickNotes Summary", {
    x: margin,
    y: 742,
    font: boldFont,
    size: 26,
    color: rgb(0.1, 0.17, 0.28)
  });
  page.drawText(safeSummary.headline, {
    x: margin,
    y: 718,
    font: regularFont,
    size: 11,
    color: rgb(0.24, 0.36, 0.54)
  });

  const meta = [
    `Prepared ${formatDocumentDate(date)}`,
    owner ? `By ${owner}` : "",
    safeSummary.engineMode === "python" ? "Python clustering" : "Rust ranking"
  ]
    .filter(Boolean)
    .join("  •  ");
  page.drawText(meta, {
    x: margin,
    y: 696,
    font: regularFont,
    size: 9.5,
    color: rgb(0.34, 0.43, 0.55)
  });

  drawHeading("Executive summary");
  drawParagraph(safeSummary.executiveSummary || "No summary was generated.");

  if (safeSummary.keywords?.length) {
    drawHeading("Top keywords");
    drawParagraph(safeSummary.keywords.slice(0, 14).join("  •  "), 10.5, rgb(0.22, 0.34, 0.53));
  }

  for (const key of safeSummary.sectionOrder || Object.keys(sectionLabels)) {
    const lines = safeSummary.sections?.[key] || [];

    if (!lines.length) {
      continue;
    }

    drawHeading(sectionLabels[key] || key);
    drawBullets(lines);
    cursorY -= 4;
  }

  ensureSpace(28);
  page.drawLine({
    start: { x: margin, y: cursorY },
    end: { x: margin + contentWidth, y: cursorY },
    thickness: 1,
    color: rgb(0.84, 0.89, 0.95)
  });
  cursorY -= 16;
  page.drawText(
    `Coverage: ${safeSummary.selectedCount || 0} prioritized lines from ${
      safeSummary.sourceCount || 0
    } captured notes`,
    {
      x: margin,
      y: cursorY,
      font: regularFont,
      size: 9.2,
      color: rgb(0.4, 0.46, 0.55)
    }
  );

  return new Uint8Array(await pdfDoc.save());
}

export async function signPdfDocument({
  pdfBytes,
  pageNumber,
  placement,
  signatureDataUrl,
  signatureWidth
}) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const signatureImage = await pdfDoc.embedPng(signatureDataUrl);
  const targetPage = pdfDoc.getPage(pageNumber - 1);
  const pageWidth = targetPage.getWidth();
  const pageHeight = targetPage.getHeight();
  const scaled = signatureImage.scale(signatureWidth / signatureImage.width);
  const x = clamp(
    placement.xRatio * pageWidth - scaled.width / 2,
    12,
    pageWidth - scaled.width - 12
  );
  const y = clamp(
    placement.yRatio * pageHeight - scaled.height / 2,
    12,
    pageHeight - scaled.height - 28
  );

  targetPage.drawImage(signatureImage, {
    x,
    y,
    width: scaled.width,
    height: scaled.height,
    opacity: 0.98
  });

  const labelFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  targetPage.drawText(`Signed ${new Date().toLocaleString()}`, {
    x,
    y: Math.max(10, y - 14),
    font: labelFont,
    size: 9,
    color: rgb(0.4, 0.34, 0.28)
  });

  return new Uint8Array(await pdfDoc.save());
}

export function withSignedSuffix(fileName) {
  if (!fileName.toLowerCase().endsWith(".pdf")) {
    return `${fileName}-signed.pdf`;
  }

  return fileName.replace(/\.pdf$/i, "-signed.pdf");
}

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import churchLogo from "../assets/church-logo.png";
import { splitIntoPages } from "./pageBreaks";

const CHURCH_NAME = "Jesus Saves Ministries - Madapdap Outreach";
// Half the size of the image file, which keeps it sharp in the PDF.
const LOGO_SIZE = 72;

const REPORT_WIDTH = 900;
const PAGE_MARGIN = 48;
// How far around the top of a row to look for the blank space above its text.
const SEARCH_ABOVE = 6;
const SEARCH_BELOW = 18;

// The logo and church name at the top of every PDF.
const createLetterhead = () => {
  const logo = document.createElement("img");
  logo.src = churchLogo;
  logo.width = LOGO_SIZE;
  logo.height = LOGO_SIZE;
  logo.style.margin = "0 auto";

  const name = document.createElement("p");
  name.textContent = CHURCH_NAME;
  Object.assign(name.style, {
    margin: "2px 0 14px",
    fontSize: "15px",
    fontWeight: "600",
    textAlign: "center",
  });

  const letterhead = document.createElement("div");
  letterhead.append(logo, name);
  return letterhead;
};

// Copies the report off screen in plain black on white, whatever the theme. Only
// chart parts marked with data-print-color keep a colour.
const createPrintCopy = (element) => {
  const copy = element.cloneNode(true);
  copy.prepend(createLetterhead());
  Object.assign(copy.style, {
    backgroundColor: "#ffffff",
    color: "#000000",
    border: "none",
    padding: "32px",
    width: `${REPORT_WIDTH}px`,
  });
  copy.querySelectorAll("*").forEach((el) => {
    Object.assign(el.style, {
      color: "#000000",
      // Text is drawn slightly low, so a white row would hide the one above it.
      backgroundColor: el.dataset.printColor || "transparent",
      borderColor: "#000000",
      boxShadow: "none",
    });
  });

  const container = document.createElement("div");
  Object.assign(container.style, {
    position: "fixed",
    left: "-9999px",
    top: "0",
    backgroundColor: "#ffffff",
  });
  container.appendChild(copy);
  document.body.appendChild(container);
  return { container, copy };
};

// html2canvas draws text slightly lower than the browser does, so the top of a
// row can still hold the tails of letters from the row above. Returns the middle
// of the tallest blank strip near `y`, in canvas pixels.
const findBlankLine = (context, y, scale) => {
  const { width, height } = context.canvas;
  const from = Math.max(0, Math.round(y - SEARCH_ABOVE * scale));
  const to = Math.min(height, Math.round(y + SEARCH_BELOW * scale));
  const { data } = context.getImageData(0, from, width, to - from);

  let best = { start: Math.round(y) - from, length: 0 };
  let length = 0;
  for (let row = 0; row < to - from; row++) {
    const pixels = data.subarray(row * width * 4, (row + 1) * width * 4);
    length = pixels.every((value) => value > 250) ? length + 1 : 0;
    if (length > best.length) best = { start: row - length + 1, length };
  }
  return from + best.start + Math.floor(best.length / 2);
};

// A new page may start at any element marked with data-page-break.
export async function downloadReportPdf(element, fileName) {
  const { container, copy } = createPrintCopy(element);

  try {
    const top = copy.getBoundingClientRect().top;
    const rowTops = [...copy.querySelectorAll("[data-page-break]")].map(
      (el) => el.getBoundingClientRect().top - top,
    );
    const canvas = await html2canvas(copy, {
      scale: 2,
      backgroundColor: "#ffffff",
    });

    const pdf = new jsPDF("portrait", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const mmPerPx = pageWidth / REPORT_WIDTH;
    const pageHeight = pdf.internal.pageSize.getHeight() / mmPerPx;
    const canvasScale = canvas.width / REPORT_WIDTH;
    const context = canvas.getContext("2d");
    const breaks = rowTops.map(
      (y) => findBlankLine(context, y * canvasScale, canvasScale) / canvasScale,
    );

    const pages = splitIntoPages({
      height: canvas.height / canvasScale,
      breaks,
      firstPage: pageHeight - PAGE_MARGIN,
      nextPage: pageHeight - PAGE_MARGIN * 2,
    });

    pages.forEach(({ start, end }, index) => {
      const from = Math.round(start * canvasScale);
      const slice = document.createElement("canvas");
      slice.width = canvas.width;
      slice.height = Math.round(end * canvasScale) - from;
      slice.getContext("2d").drawImage(canvas, 0, -from);

      if (index > 0) pdf.addPage();
      // "FAST" is lossless compression; without it the file is about 20 MB.
      pdf.addImage(
        slice.toDataURL("image/png"),
        "PNG",
        0,
        index > 0 ? PAGE_MARGIN * mmPerPx : 0,
        pageWidth,
        (slice.height / canvasScale) * mmPerPx,
        `page-${index + 1}`,
        "FAST",
      );
    });

    pdf.save(fileName);
  } finally {
    container.remove();
  }
}

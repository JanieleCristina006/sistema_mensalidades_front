type PdfFont = "regular" | "bold";

export type PdfBlock =
  | {
      font?: PdfFont;
      size?: number;
      spacing?: number;
      text: string;
      type: "text";
      x?: number;
    }
  | {
      spacing?: number;
      type: "separator";
    };

const encoder = new TextEncoder();
const pageWidth = 595;
const pageHeight = 842;
const marginX = 50;
const topY = 796;
const bottomY = 56;

const cp1252Special: Record<number, number> = {
  0x0152: 0x8c,
  0x0153: 0x9c,
  0x0160: 0x8a,
  0x0161: 0x9a,
  0x0178: 0x9f,
  0x017d: 0x8e,
  0x017e: 0x9e,
  0x0192: 0x83,
  0x02c6: 0x88,
  0x02dc: 0x98,
  0x2013: 0x96,
  0x2014: 0x97,
  0x2018: 0x91,
  0x2019: 0x92,
  0x201a: 0x82,
  0x201c: 0x93,
  0x201d: 0x94,
  0x201e: 0x84,
  0x2020: 0x86,
  0x2021: 0x87,
  0x2022: 0x95,
  0x2026: 0x85,
  0x2030: 0x89,
  0x2039: 0x8b,
  0x203a: 0x9b,
  0x20ac: 0x80,
  0x2122: 0x99,
};

const bytes = (value: string) => encoder.encode(value);

const concatBytes = (chunks: Uint8Array[]) => {
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const output = new Uint8Array(totalLength);
  let offset = 0;

  chunks.forEach((chunk) => {
    output.set(chunk, offset);
    offset += chunk.length;
  });

  return output;
};

const encodeWinAnsi = (value: string) => {
  const encoded: number[] = [];

  for (const character of value.replace(/\s+/g, " ").trim()) {
    const code = character.codePointAt(0) ?? 63;

    if (code <= 0x7f || (code >= 0xa0 && code <= 0xff)) {
      encoded.push(code);
      continue;
    }

    encoded.push(cp1252Special[code] ?? 63);
  }

  return encoded;
};

const pdfLiteral = (value: string) => {
  const encoded = encodeWinAnsi(value);
  const output: number[] = [40];

  encoded.forEach((byte) => {
    if (byte === 40 || byte === 41 || byte === 92) {
      output.push(92, byte);
      return;
    }

    output.push(byte);
  });

  output.push(41);

  return new Uint8Array(output);
};

const drawTextCommand = (
  text: string,
  x: number,
  y: number,
  size: number,
  font: PdfFont,
) =>
  concatBytes([
    bytes(`BT\n/${font === "bold" ? "F2" : "F1"} ${size} Tf\n${x} ${y} Td\n`),
    pdfLiteral(text),
    bytes(" Tj\nET\n"),
  ]);

const drawLineCommand = (y: number) =>
  bytes(
    `0.78 0.82 0.88 RG\n0.5 w\n${marginX} ${y} m ${
      pageWidth - marginX
    } ${y} l S\n0 0 0 RG\n`,
  );

const wrapText = (text: string, maxChars: number) => {
  const normalizedText = text.trim() || "-";
  const words = normalizedText.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  words.forEach((word) => {
    if (!currentLine) {
      currentLine = word;
      return;
    }

    if (`${currentLine} ${word}`.length <= maxChars) {
      currentLine = `${currentLine} ${word}`;
      return;
    }

    lines.push(currentLine);
    currentLine = word;
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
};

export const criarPdfTexto = (blocks: PdfBlock[]) => {
  const pages: Uint8Array[][] = [[]];
  let pageIndex = 0;
  let y = topY;

  const newPage = () => {
    pages.push([]);
    pageIndex += 1;
    y = topY;
  };

  const addText = (
    text: string,
    options: {
      font?: PdfFont;
      size?: number;
      spacing?: number;
      x?: number;
    } = {},
  ) => {
    const font = options.font ?? "regular";
    const size = options.size ?? 9;
    const x = options.x ?? marginX;
    const spacing = options.spacing ?? size + 5;
    const maxChars = Math.max(
      18,
      Math.floor((pageWidth - marginX - x) / (size * 0.48)),
    );

    wrapText(text, maxChars).forEach((line) => {
      if (y < bottomY) {
        newPage();
      }

      pages[pageIndex].push(drawTextCommand(line, x, y, size, font));
      y -= spacing;
    });
  };

  const addSeparator = (spacing = 14) => {
    if (y < bottomY + 16) {
      newPage();
    }

    pages[pageIndex].push(drawLineCommand(y));
    y -= spacing;
  };

  blocks.forEach((block) => {
    if (block.type === "separator") {
      addSeparator(block.spacing);
      return;
    }

    addText(block.text, block);
  });

  pages.forEach((page, index) => {
    page.push(
      drawTextCommand(
        `Pagina ${index + 1} de ${pages.length}`,
        pageWidth - 116,
        30,
        8,
        "regular",
      ),
    );
  });

  const maxObjectId = 4 + pages.length * 2;
  const pageObjectIds = pages.map((_, index) => 5 + index * 2);
  const contentObjectIds = pages.map((_, index) => 6 + index * 2);
  const objects: { id: number; content: Uint8Array }[] = [
    {
      id: 1,
      content: bytes("<< /Type /Catalog /Pages 2 0 R >>"),
    },
    {
      id: 2,
      content: bytes(
        `<< /Type /Pages /Kids [${pageObjectIds
          .map((id) => `${id} 0 R`)
          .join(" ")}] /Count ${pages.length} >>`,
      ),
    },
    {
      id: 3,
      content: bytes(
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
      ),
    },
    {
      id: 4,
      content: bytes(
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      ),
    },
  ];

  pages.forEach((page, index) => {
    const pageObjectId = pageObjectIds[index];
    const contentObjectId = contentObjectIds[index];
    const stream = concatBytes(page);

    objects.push({
      id: pageObjectId,
      content: bytes(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjectId} 0 R >>`,
      ),
    });
    objects.push({
      id: contentObjectId,
      content: concatBytes([
        bytes(`<< /Length ${stream.length} >>\nstream\n`),
        stream,
        bytes("\nendstream"),
      ]),
    });
  });

  const chunks: Uint8Array[] = [bytes("%PDF-1.4\n")];
  const offsets = new Array<number>(maxObjectId + 1).fill(0);
  let currentOffset = chunks[0].length;

  objects
    .sort((objectA, objectB) => objectA.id - objectB.id)
    .forEach((object) => {
      const header = bytes(`${object.id} 0 obj\n`);
      const footer = bytes("\nendobj\n");

      offsets[object.id] = currentOffset;
      chunks.push(header, object.content, footer);
      currentOffset += header.length + object.content.length + footer.length;
    });

  const xrefOffset = currentOffset;
  const xrefEntries = offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("");

  chunks.push(
    bytes(
      `xref\n0 ${maxObjectId + 1}\n0000000000 65535 f \n${xrefEntries}trailer\n<< /Size ${
        maxObjectId + 1
      } /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`,
    ),
  );

  const pdfBytes = concatBytes(chunks);
  const pdfBuffer = new ArrayBuffer(pdfBytes.byteLength);

  new Uint8Array(pdfBuffer).set(pdfBytes);

  return new Blob([pdfBuffer], {
    type: "application/pdf",
  });
};

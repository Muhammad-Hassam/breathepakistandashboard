import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";

export async function generateInvitePDF(imageDataUrl, name, uniqueId, PDFLib) {
  const { PDFDocument, rgb } = PDFLib;

  const img = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = imageDataUrl;
  });

  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");

  ctx.drawImage(img, 0, 0);

  const pad = 48;
  const fSize = Math.round(canvas.width * 0.034);

  const idText = `ID: ${uniqueId}`;
  const nameText = name;

  ctx.font = `bold ${fSize}px 'Arial', sans-serif`;
  ctx.textBaseline = "bottom";

  ctx.fillStyle = "#000";
  ctx.fillText(idText, pad, canvas.height - pad);

  const nameW = ctx.measureText(nameText).width;
  const nameX = canvas.width - pad - nameW;

  ctx.fillStyle = "#000";
  ctx.fillText(nameText, nameX, canvas.height - pad);
  const pngDataUrl = canvas.toDataURL("image/png");
  const pngBase64 = pngDataUrl.split(",")[1];
  const pngBytes = Uint8Array.from(atob(pngBase64), (c) => c.charCodeAt(0));
  const pdfDoc = await PDFDocument.create();
  const pngImg = await pdfDoc.embedPng(pngBytes);
  const page = pdfDoc.addPage([595, 842]);
  page.drawImage(pngImg, { x: 0, y: 0, width: 595, height: 842 });

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

const CARD_WIDTH = 250;
const CARD_HEIGHT = 350;
const GREEN_HEIGHT = 55;

const fetchImage = async (url) => {
  const res = await fetch(`/api/image-proxy?url=${encodeURIComponent(url)}`);

  if (!res.ok) throw new Error("Image fetch failed");

  const buffer = await res.arrayBuffer();
  const contentType = res.headers.get("content-type");

  return { buffer, contentType };
};

const embedImageSafe = async (pdfDoc, buffer, contentType) => {
  try {
    if (contentType?.includes("png")) {
      return await pdfDoc.embedPng(buffer);
    }

    if (contentType?.includes("jpg") || contentType?.includes("jpeg")) {
      return await pdfDoc.embedJpg(buffer);
    }

    try {
      return await pdfDoc.embedJpg(buffer);
    } catch {
      return await pdfDoc.embedPng(buffer);
    }
  } catch (err) {
    console.log("Embed failed:", err);
    return null;
  }
};

const drawUserCard = async ({ pdfDoc, page, user, assets, fonts, options }) => {
  const { width, height } = page.getSize();
  const { logo, bpLogo, defaultProfileImg } = assets;
  const { font, fontBold } = fonts;

  const CATEGORY_COLORS = {
    VIP: rgb(1, 0.84, 0),
    SPEAKER: rgb(0, 0.6, 1),
    GUEST: rgb(0.2, 0.7, 0.3),
    MEDIA: rgb(1, 0.4, 0),
    GENERAL: rgb(0.1, 0.5, 0.2)
  };

  const category = (options?.category || user.category || "GENERAL")
    .toUpperCase()
    .trim();

  const bottomColor = CATEGORY_COLORS[category] || CATEGORY_COLORS["GENERAL"];

  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height: GREEN_HEIGHT,
    color: bottomColor
  });

  const catSize = 16;
  const catWidth = fontBold.widthOfTextAtSize(category, catSize);

  page.drawText(category, {
    x: (width - catWidth) / 2,
    y: 35,
    size: catSize,
    font: fontBold,
    color: rgb(1, 1, 1)
  });

  let currentY = height - 5;

  const logoWidth = 50;
  const logoHeight = 50;

  page.drawImage(logo, {
    x: 190,
    y: currentY - logoHeight,
    width: logoWidth,
    height: logoHeight
  });

  currentY -= logoHeight + 12;

  const imgSize = 70;
  let profileImgToDraw = defaultProfileImg;

  if (!options?.withoutImage) {
    try {
      if (user.profilePicture) {
        const { buffer, contentType } = await fetchImage(user.profilePicture);
        const fetchedImg = await embedImageSafe(pdfDoc, buffer, contentType);
        if (fetchedImg) profileImgToDraw = fetchedImg;
      }
    } catch {}
  }
  page.drawImage(profileImgToDraw, {
    x: (width - imgSize) / 2,
    y: currentY - imgSize,
    width: imgSize,
    height: imgSize
  });

  currentY -= imgSize + 10;

  const name = user.fullName || "No Name";
  const nameSize = 12;
  const nameWidth = fontBold.widthOfTextAtSize(name, nameSize);

  page.drawText(name, {
    x: (width - nameWidth) / 2,
    y: currentY - 10,
    size: nameSize,
    font: fontBold
  });

  currentY -= 18;

  const idText = `ID: ${user.id || "N/A"}`;
  const idSize = 10;
  const idWidth = font.widthOfTextAtSize(idText, idSize);

  page.drawText(idText, {
    x: (width - idWidth) / 2,
    y: currentY - 5,
    size: idSize,
    font,
    color: rgb(0.2, 0.2, 0.2)
  });

  currentY -= 10;

  const qrDataUrl = await QRCode.toDataURL(user.id || "no-id");
  const qrBytes = await fetch(qrDataUrl).then((res) => res.arrayBuffer());
  const qrImage = await pdfDoc.embedPng(qrBytes);

  const qrSize = 60;

  page.drawImage(qrImage, {
    x: (width - qrSize) / 2,
    y: currentY - qrSize,
    width: qrSize,
    height: qrSize
  });

  currentY -= qrSize + 20;

  const bpWidth = 145;
  const bpHeight = 75;
  const gap = -10;

  page.drawImage(bpLogo, {
    x: (width - bpWidth) / 2,
    y: GREEN_HEIGHT + gap,
    width: bpWidth,
    height: bpHeight
  });

  page.drawRectangle({
    x: 1,
    y: 1,
    width: width - 2,
    height: height - 2,
    borderColor: rgb(0, 0, 0),
    borderWidth: 0.5
  });
};

export const generateAllUsersPDF = async (usersInput, options = {}) => {
  try {
    const users = Array.isArray(usersInput) ? usersInput : [usersInput];
    const pdfDoc = await PDFDocument.create();
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const logo = await pdfDoc.embedJpg(
      await fetch("/dm-logo.jpeg").then((r) => r.arrayBuffer())
    );

    const bpLogo = await pdfDoc.embedPng(
      await fetch("/bpcard-logo.png").then((r) => r.arrayBuffer())
    );

    const defaultProfileImg = await pdfDoc.embedJpg(
      await fetch("/bpLogo.jpeg").then((r) => r.arrayBuffer())
    );

    const assets = { logo, bpLogo, defaultProfileImg };
    const fonts = { font, fontBold };

    for (const user of users) {
      const page = pdfDoc.addPage([CARD_WIDTH, CARD_HEIGHT]);

      await drawUserCard({
        pdfDoc,
        page,
        user,
        assets,
        fonts,
        options
      });
    }

    const pdfBytes = await pdfDoc.save();

    const blob = new Blob([pdfBytes], {
      type: "application/pdf"
    });

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download =
      users.length === 1
        ? `${users[0].fullName || "User"}_Card.pdf`
        : "Breathe_Cards.pdf";

    link.click();
  } catch (err) {
    console.error("PDF generation error:", err);
  }
};

export function flattenObject(obj, prefix = "") {
  return Object.entries(obj).reduce((acc, [key, val]) => {
    const fullKey = prefix ? `${prefix}_${key}` : key;
    if (val && typeof val === "object" && !Array.isArray(val)) {
      Object.assign(acc, flattenObject(val, fullKey));
    } else {
      acc[fullKey] = Array.isArray(val) ? val.join(", ") : val ?? "";
    }
    return acc;
  }, {});
}

export async function downloadCSV(
  rows,
  filename = "conference_registrations.xlsx"
) {
  const xlsxModule = await import("xlsx");
  const XLSX = xlsxModule.default ?? xlsxModule;
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const headers = Object.keys(rows[0] || {});
  worksheet["!cols"] = headers.map((key) => {
    const maxLength = Math.max(
      key.length,
      ...rows.map((row) => String(row[key] ?? "").length)
    );
    return { wch: Math.min(maxLength + 4, 60) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Registrations");
  XLSX.writeFile(workbook, filename);
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/data";

// Vista previa al compartir el sitio (LinkedIn, WhatsApp, X…). Replica el hero:
// fondo claro, nombre grande en Host Grotesk con la foto en blanco y negro en medio.

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const headline = "Agentes de IA, automatización y desarrollo de producto";
const location = "Bogotá, Colombia";
const domain = "santiago.hancel.xyz";

const colors = {
  background: "#f9f9f9",
  foreground: "#171717",
  muted: "#6b6b6b",
  rule: "#dcdcdc",
  accent: "#1b68f5",
};

/** Descarga de Google Fonts solo los glifos que usa la imagen, en TTF. */
async function loadGoogleFont(family: string, weight: number, text: string) {
  const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
  if (!src) throw new Error(`No se pudo cargar la fuente ${family} ${weight}`);
  return (await fetch(src)).arrayBuffer();
}

async function toDataUrl(path: string, mime: string) {
  const file = await readFile(join(process.cwd(), path));
  return `data:${mime};base64,${file.toString("base64")}`;
}

export default async function Image() {
  const displayText = `${site.firstName}${site.lastName}${site.role}`;
  const bodyText = `${headline}${location}${domain}`;

  const [displaySemi, displayMedium, inter, photo, logo] = await Promise.all([
    loadGoogleFont("Host Grotesk", 600, displayText),
    loadGoogleFont("Host Grotesk", 500, displayText),
    loadGoogleFont("Inter", 500, bodyText),
    toDataUrl("public/images/me/santiago.jpg", "image/jpeg"),
    toDataUrl("public/logo.png", "image/png"),
  ]);

  const nameSize = 150;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "44px 56px",
          background: colors.background,
          color: colors.foreground,
          fontFamily: "Inter",
        }}
      >
        {/* Barra superior: logo y ubicación, como el header del sitio */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={59} height={44} alt="" />
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 22, color: colors.muted }}>
            <div style={{ width: 10, height: 10, borderRadius: 10, background: colors.accent }} />
            {location}
          </div>
        </div>

        {/* Nombre con la foto en medio */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Host Grotesk",
            fontWeight: 600,
            fontSize: nameSize,
            letterSpacing: "-0.045em",
            lineHeight: 1,
          }}
        >
          <span>{site.firstName}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo}
            alt=""
            width={Math.round(nameSize * 1.07)}
            height={Math.round(nameSize * 0.7)}
            style={{
              margin: `0 ${Math.round(nameSize * 0.08)}px`,
              objectFit: "cover",
              filter: "grayscale(100%)",
            }}
          />
          <span>{site.lastName}</span>
        </div>

        {/* Rol y titular, alineados abajo como la intro del hero */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            borderTop: `1px solid ${colors.rule}`,
            paddingTop: 28,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div
              style={{
                fontFamily: "Host Grotesk",
                fontWeight: 500,
                fontSize: 44,
                letterSpacing: "-0.02em",
                lineHeight: 1.1,
              }}
            >
              {site.role}
            </div>
            <div style={{ fontSize: 26, color: colors.muted }}>{headline}</div>
          </div>
          <div style={{ fontSize: 22, color: colors.muted }}>{domain}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Host Grotesk", data: displaySemi, weight: 600, style: "normal" },
        { name: "Host Grotesk", data: displayMedium, weight: 500, style: "normal" },
        { name: "Inter", data: inter, weight: 500, style: "normal" },
      ],
    },
  );
}

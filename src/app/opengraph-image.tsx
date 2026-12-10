import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name} — Flutter Developer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#0b0d10",
        color: "#ecefea",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            background: "#13b9fd",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          PR
        </div>
        <div style={{ fontSize: 28, color: "#9ba39e" }}>{profile.location}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: 132,
            fontWeight: 700,
            letterSpacing: -5,
            lineHeight: 1,
          }}
        >
          {profile.name}
        </div>
        <div
          style={{
            fontSize: 60,
            color: "#13b9fd",
            marginTop: 12,
            fontWeight: 600,
          }}
        >
          Flutter Developer
        </div>
      </div>

      <div style={{ display: "flex", fontSize: 30, color: "#9ba39e" }}>
        Cross-platform apps for patients, recruiters and 2000+ real users.
      </div>
    </div>,
    size,
  );
}

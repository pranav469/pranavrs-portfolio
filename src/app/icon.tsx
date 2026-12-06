import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#13b9fd",
        borderRadius: 32,
        color: "#fff",
        fontSize: 34,
        fontWeight: 700,
      }}
    >
      PR
    </div>,
    size,
  );
}

import { ImageResponse } from "next/og";

export const alt = "A made-up order email turned into a checked order, with one line flagged for a person.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const row = (code: string, name: string, total: string) => (
  <div style={{ display: "flex", justifyContent: "space-between", borderTop: "2px solid #d8d5ca", padding: "14px 0", fontSize: 28 }}>
    <div style={{ display: "flex" }}>{code} {name}</div>
    <div style={{ display: "flex" }}>{total}</div>
  </div>
);

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f8f7f2", color: "#19231e", padding: 56, gap: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 520, justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>BetterDesk</div>
          <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2 }}>Stop retyping emailed orders.</div>
          <div style={{ display: "flex", fontSize: 26, color: "#4a564f" }}>A new service for small wholesalers.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, background: "#fff", border: "2px solid #d8d5ca", borderRadius: 12, padding: 32 }}>
          <div style={{ display: "flex", fontSize: 22, color: "#4a564f" }}>Demo with made-up orders.</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 18 }}>
            {row("LAV-01", "English Lavender", "$78.00")}
            {row("BOX-05", "Green Boxwood", "$108.00")}
            {row("FES-01", "Blue Fescue", "$115.00")}
          </div>
          <div style={{ display: "flex", marginTop: 12, background: "#fff3d1", borderLeft: "8px solid #a66300", padding: "18px 20px", fontSize: 28, color: "#6b3f00", fontWeight: 700 }}>
            Flag: two sizes could match
          </div>
        </div>
      </div>
    ),
    size,
  );
}

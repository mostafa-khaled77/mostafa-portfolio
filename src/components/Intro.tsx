// Opening screen: one API round trip (client -> API -> database -> 200 OK).
// Pure CSS, rendered on the server, no JavaScript. The values shown are decorative.
const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default function Intro() {
  return (
    <div id="intro" aria-hidden="true">
      <div className="net">
        <div className="ln" />
        <div className="nd" style={{ left: "0%", ...d(0.2) }}>CLIENT</div>
        <div className="nd" style={{ left: "50%", ...d(0.95) }}>API</div>
        <div className="nd" style={{ left: "100%", ...d(1.55) }}>DB</div>
        <div className="pk" />
      </div>
      <div className="lg">
        <p style={d(0.2)}><b>GET</b> /api/mostafa</p>
        <p style={d(0.95)}>&rarr; auth, routes, validation</p>
        <p style={d(1.55)}>&rarr; db.profile.<b>findOne</b>()</p>
        <p style={d(2.15)}><em>200 OK</em></p>
      </div>
    </div>
  );
}

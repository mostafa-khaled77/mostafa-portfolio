import Effects from "@/components/Effects";
import "./site.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="aur" aria-hidden="true"><i /><i /><i /></div>
      <div id="glow" aria-hidden="true" />
      {children}
      <Effects />
    </>
  );
}

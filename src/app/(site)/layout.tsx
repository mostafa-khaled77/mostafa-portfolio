import Effects from "@/components/Effects";
import Intro from "@/components/Intro";
import "./site.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Intro />
      <div className="aur" aria-hidden="true"><i /><i /><i /></div>
      <div id="glow" aria-hidden="true" />
      {children}
      <Effects />
    </>
  );
}

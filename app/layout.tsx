import type {Metadata,Viewport} from "next";
import "./globals.css";
import "./venue.css";
import "./circuit.css";
import "./design.css";
import "./scorecard.css";
import "./pixel-type.css";
import "./scorecard-layout.css";
import "./title-mark.css";
import "./identity.css";
const title="Pit Shift • Daily Robotics Arcade";
const description="Five daily robotics prompts. Find the rarest answer in the workshop.";
export const metadata:Metadata={title,description,icons:{icon:"/favicon.svg"},openGraph:{title,description,type:"website",images:[{url:"/circuit/einstein.webp",width:768,height:391,alt:"Pit Shift arena"}]},twitter:{card:"summary_large_image",title,description,images:["/circuit/einstein.webp"]}};
export const viewport:Viewport={themeColor:"#0b141d",width:"device-width",initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}

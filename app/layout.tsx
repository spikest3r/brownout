import type {Metadata,Viewport} from "next";
import "./globals.css";
import "./leaderboard.css";
const title="Pit Shift • Daily Robotics Arcade";
const description="Five daily robotics prompts. Find the rarest answer in the workshop.";
export const metadata:Metadata={title,description,icons:{icon:"/favicon.svg"},openGraph:{title,description,type:"website",images:[{url:"/og.png",width:1200,height:630,alt:"Pit Shift: five robotics questions a day"}]},twitter:{card:"summary_large_image",title,description,images:["/og.png"]}};
export const viewport:Viewport={themeColor:"#f2ede2",width:"device-width",initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}

import "./globals.css";
import "./venue.css";
import "./circuit.css";
import "./design.css";
import "./scorecard.css";
import "./pixel-type.css";
import "./scorecard-layout.css";
import "./title-mark.css";
import "./leaderboard.css";
export const metadata = {title:"Pit Shift • Daily Robotics Arcade",description:"Five daily robotics prompts. Find the rarest answer in the workshop.",icons:{icon:"/circuit/2976.webp"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}

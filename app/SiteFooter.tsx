import React from "react";
import {site} from "../lib/site.ts";

// Monochrome icons drawn with currentColor so they match the footer text colour.
const iconProps={width:16,height:16,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round" as const,strokeLinejoin:"round" as const,"aria-hidden":true,focusable:false};

function GithubIcon(){
  return <svg width={16} height={16} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
  </svg>;
}

function InstagramIcon(){
  return <svg {...iconProps}>
    <rect x="3" y="3" width="18" height="18" rx="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/>
  </svg>;
}

function MailIcon(){
  return <svg {...iconProps}>
    <rect x="3" y="5" width="18" height="14" rx="2"/>
    <path d="M3.5 6.5 12 13l8.5-6.5"/>
  </svg>;
}

const links=[
  {label:"Instagram", href:"https://instagram.com/playbrownout", icon:<InstagramIcon/>, external:true},
  {label:"GitHub", href:"https://github.com/tonghezhang0-debug/pit-shift", icon:<GithubIcon/>, external:true},
  {label:"Email", href:"mailto:contact@playbrownout.com", icon:<MailIcon/>, external:false},
];

export function SiteFooter(){
  const showSponsors=site.showSponsors&&site.sponsors.length>0;
  return <footer className="venueFoot">
    {showSponsors&&<div className="sponsorRow"><span>Supported by</span>{site.sponsors.map(sponsor=><a key={sponsor.name} href={sponsor.href} target="_blank" rel="noopener noreferrer"><img src={sponsor.logo} alt={sponsor.name} /></a>)}</div>}
    <nav className="footLinks" aria-label="Contact and social links">
      {links.map(link=><a key={link.label} href={link.href} className="footLink" {...(link.external?{target:"_blank",rel:"noopener noreferrer"}:{})}>
        {link.icon}<span>{link.label}</span>
      </a>)}
    </nav>
    <span>Independent fan game · FLL / FTC / FRC</span>
  </footer>;
}

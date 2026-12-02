import React from "react";
import {site} from "../lib/site.ts";

export function SiteFooter(){
  const showSponsors=site.showSponsors&&site.sponsors.length>0;
  return <footer className="venueFoot">
    {showSponsors&&<div className="sponsorRow"><span>Supported by</span>{site.sponsors.map(sponsor=><a key={sponsor.name} href={sponsor.href} target="_blank" rel="noopener noreferrer"><img src={sponsor.logo} alt={sponsor.name} /></a>)}</div>}
    <span>Independent fan game · FLL / FTC / FRC</span>
  </footer>;
}

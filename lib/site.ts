// Team and sponsor settings for the footer.
// Sponsors stay hidden until showSponsors is true and at least one entry exists.
// To add one: drop a greyscale-friendly logo in public/sponsors/, then add an entry here.
export type Sponsor = {name: string; logo: string; href: string};

export const site = {
  teamNumber: 2976,
  showSponsors: false,
  sponsors: [] as Sponsor[],
};

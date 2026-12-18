/**
 * Case-study copy, one entry per project, in the same order as `en.projects.items`.
 * Narrative is written from what the site already says about each job plus how this kind
 * of work is normally run. Every figure RGS still has to confirm is `null` and shows as
 * "To confirm" on the page. Have RGS check each story before launch.
 */
export type CaseStudy = {
  slug: string;
  /** true once RGS has confirmed the approach, scope and safety narrative */
  verified: boolean;
  client: string | null;
  year: string | null;
  duration: string | null;
  peakCrew: string | null;
  scale: string | null;
  challenge: string;
  approach: { title: string; body: string }[];
  scope: string[];
  safety: string;
  gallery: string[];
};

export const casesEn = {
  labels: {
    client: "Client",
    location: "Location",
    sector: "Sector",
    year: "Year",
    duration: "Duration",
    peakCrew: "Peak crew",
    scale: "Scale",
    toConfirm: "To confirm",
    challenge: "The challenge",
    approach: "How we ran it",
    scope: "Scope of work",
    services: "Services on this job",
    safety: "Safety on site",
    gallery: "On site",
    prev: "Previous project",
    next: "Next project",
    all: "All projects",
    discuss: "Discuss a job like this",
    note: "Images marked “Illustrative image” show the type of work, not the project itself.",
    caseStudy: "Case study",
  },
  items: [
    {
      slug: "karan-offshore-platforms",
      verified: false,
      client: "Saudi Aramco",
      year: null,
      duration: null,
      peakCrew: null,
      scale: "3 auxiliary platforms",
      challenge:
        "KARAN is an offshore gas field in the Arabian Gulf. On a platform there is no laydown yard, no lorry at the gate and no second chance: every tube, board and coupler arrives by boat, has to be lifted on with the platform crane, and has to be accounted for when it leaves. Work runs around weather windows and live process areas, and a dropped fitting can fall into the sea or onto people below.",
      approach: [
        { title: "Plan the load before the boat", body: "Each work front was listed as a bill of materials, packed and tagged onshore so that a single crane lift delivered what one crew needed for one shift." },
        { title: "Work to the permit system", body: "Erection followed the platform's permit-to-work and gas-testing regime, with scaffold activities sequenced around the operator's maintenance programme." },
        { title: "Control every dropped object", body: "Tool lanyards, toe boards, debris netting and exclusion zones below each work area, checked at every shift handover." },
        { title: "Inspect, tag, re-inspect", body: "Every scaffold was inspected and tagged before first use, then re-inspected after weather and at fixed intervals while it stayed up." },
      ],
      scope: [
        "Access scaffolding on KARAN 52/60, KARAN 7 and the TP-1 auxiliary platforms",
        "Cantilevered and suspended access below deck level",
        "Offshore logistics: packing, marine transport and crane lifts",
        "Inspection, tagging and modifications throughout the job",
        "Dismantling and full material back-load to shore",
      ],
      safety:
        "Offshore work adds marine transfer, confined deck space and live hydrocarbons to the normal risks of working at height. Crews held offshore safety training, worked under the platform permit system and used a 100% tie-off rule at height.",
      gallery: ["/images/marine-vessel-scaffold.webp", "/images/suspended-deck-marine.webp", "/images/tank-scaffold.webp"],
    },
    {
      slug: "sadara-chemical-complex",
      verified: false,
      client: "Sadara Chemical Company",
      year: null,
      duration: null,
      peakCrew: null,
      scale: null,
      challenge:
        "Sadara in Jubail is one of the largest integrated chemical complexes ever built in a single phase. Access inside a plant like this means working between live pipe racks, around tanks and columns, and next to other contractors who all need the same few square metres at the same time.",
      approach: [
        { title: "Survey with the client's engineers", body: "Each access request started with a walk-down, so the scaffold design fitted the equipment, the clearances and the work that would happen on it." },
        { title: "Design for congested areas", body: "Tube-and-fitting work where system scaffold could not fit, with load classes matched to the trades using each deck." },
        { title: "Coordinate with other trades", body: "Daily coordination with the site's construction and maintenance teams, so scaffolds went up just ahead of the work and came down soon after." },
        { title: "Keep the tag current", body: "Inspections at handover, after modifications and weekly, recorded on the scaffold tag and in the site register." },
      ],
      scope: [
        "Tank and vessel access scaffolding",
        "Pipe-rack and column access",
        "Thermal insulation access",
        "Scaffold modifications on request",
        "Inspection, tagging and register keeping",
      ],
      safety:
        "Petrochemical sites mean hot work, process hazards and many contractors working close together. Scaffold crews worked to the site's permit and induction requirements, and no scaffold was handed over without a green tag.",
      gallery: ["/images/tank-scaffold.webp", "/images/tube-stock.webp", "/images/scaffold-tower-crew.webp"],
    },
    {
      slug: "al-bargash-facade-works",
      verified: false,
      client: null,
      year: null,
      duration: null,
      peakCrew: null,
      scale: null,
      challenge:
        "Facade and finishing work on a tower needs crews, panels and materials at height for months, across the full width of the building. A fixed scaffold would have taken a long time to erect and closed off the ground around the site.",
      approach: [
        { title: "Choose the right machine", body: "Mast climbing work platforms instead of a full-height fixed scaffold: faster to install, and the deck moves with the work." },
        { title: "Anchor to the structure", body: "Mast ties were planned against the building's structure, and installed and checked as the masts were extended." },
        { title: "Train the users", body: "Operators from the facade contractor were briefed on daily checks, load limits and emergency lowering before taking over each platform." },
        { title: "Service on call", body: "Planned maintenance and fast call-out kept the platforms running, so the facade programme did not wait on access." },
      ],
      scope: [
        "Supply and installation of mast climbing work platforms",
        "Mast extension and tying as the work rose",
        "Operator familiarisation and daily-check routine",
        "Maintenance, inspection and call-out support",
        "Dismantling and removal",
      ],
      safety:
        "Powered access shifts the risks to the machine: overloading, tie failures and unauthorised use. Platforms carried clear load plates, were inspected on a fixed schedule and could only be operated by briefed users.",
      gallery: ["/images/al-bargash-facade.webp", "/images/render-mast-climber.webp", "/images/highrise-scaffold.webp"],
    },
    {
      slug: "safaniyah-offshore-platform",
      verified: false,
      client: "Saudi Aramco",
      year: null,
      duration: null,
      peakCrew: null,
      scale: null,
      challenge:
        "Safaniyah is the world's largest offshore oil field, and its platforms are working assets. Maintenance access has to go in around production, in salt and wind, with material that has travelled from shore by sea.",
      approach: [
        { title: "Work packs by work front", body: "Material was planned and packed onshore per work front, so each lift offshore delivered a complete, checked kit." },
        { title: "Corrosion-ready materials", body: "Galvanized tube and fittings, inspected before shipping, so nothing marginal went offshore." },
        { title: "Under the operator's systems", body: "Permit-to-work, gas testing and toolbox talks at the start of every shift." },
        { title: "Back-load everything", body: "Every item was counted off at the end of the job, so nothing was left on the platform or lost overboard." },
      ],
      scope: [
        "Maintenance access scaffolding on platform structures",
        "Access below deck and over water",
        "Offshore logistics and material control",
        "Inspection and tagging",
        "Dismantling and back-load",
      ],
      safety:
        "Over-water work adds the risk of falling into the sea to the normal fall risk. Fall arrest, dropped-object controls and marine safety equipment were part of every work pack.",
      gallery: ["/images/safaniyah-offshore-platform.webp", "/images/offshore-night.webp", "/images/marine-vessel-scaffold.webp"],
    },
    {
      slug: "marine-services-infrastructure",
      verified: false,
      client: null,
      year: null,
      duration: null,
      peakCrew: null,
      scale: null,
      challenge:
        "Jetties, berths and coastal structures put access equipment in salt spray and wind every day. Much of the work is underneath the structure, over water, where a normal scaffold has nothing to stand on.",
      approach: [
        { title: "Hang it, don't stand it", body: "Suspended decks hung from the structure above, so crews had a full working floor below the jetty without staging in the water." },
        { title: "Corrosion-resistant kit", body: "Galvanized components, inspected and rotated out of service sooner than on dry sites." },
        { title: "Tide and weather in the plan", body: "Installation sequenced around tides, wind limits and vessel movements." },
        { title: "Rescue planned first", body: "Over-water rescue arrangements were in place before anyone went below deck." },
      ],
      scope: [
        "Suspended deck platforms below jetties and berths",
        "Access scaffolding on coastal structures",
        "Edge protection and debris containment over water",
        "Inspection and tagging",
        "Dismantling and removal",
      ],
      safety:
        "Working over water needs fall protection, rescue cover and dropped-object control that also keeps debris out of the sea. Each work area had a rescue plan before work started.",
      gallery: ["/images/marine-vessel-scaffold.webp", "/images/tube-stock.webp", "/images/offshore-night.webp"],
    },
    {
      slug: "cinema-sphere-max-3d",
      verified: false,
      client: null,
      year: null,
      duration: null,
      peakCrew: null,
      scale: null,
      challenge:
        "Cinema auditoriums are tall, open volumes with finishes, acoustic panels and equipment fixed high up, and a fit-out schedule with many trades working at once.",
      approach: [
        { title: "Birdcage access", body: "Full-area birdcage scaffolds gave the ceiling trades one continuous working level." },
        { title: "Protect the finishes", body: "Base plates and protection so the scaffold did not mark floors and walls already finished." },
        { title: "Adapt as trades move", body: "Decks and access points changed as the ceiling, acoustic and projection teams took turns." },
        { title: "Clear exit routes", body: "Access, egress and fire routes kept clear inside the building throughout." },
      ],
      scope: [
        "Birdcage scaffolds inside auditoriums",
        "Access towers for high-level fixings",
        "Modifications during the fit-out",
        "Inspection and tagging",
        "Dismantling and removal",
      ],
      safety:
        "Indoor fit-out means many trades under and on the scaffold at once. Load limits were posted on each deck and changes were made only by RGS scaffolders.",
      gallery: ["/images/cinema-sphere-max-3d.webp", "/images/render-system-scaffold.webp", "/images/tube-stock.webp"],
    },
  ] as CaseStudy[],
};

export type CasesDict = typeof casesEn;

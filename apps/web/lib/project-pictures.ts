/**
 * Pictures that come with the code, for projects whose picture in the CMS is
 * outdated or is stored as the full address of one of these files. They are
 * matched by the old address, so a picture uploaded in the admin later has a
 * new address and is shown instead of the one here.
 */
type ProjectPicture = {
  src: string;
  alt: string;
  /** Made up to explain the project, not a photo or a screenshot of it. */
  illustration: boolean;
};

const UPLOADS =
  "https://pub-540add8b8ece44cab4963a5fe4abbf37.r2.dev/cms-images";

const hrsHikers: ProjectPicture = {
  src: "/case-studies/covers/hrs-hikers-website.jpg",
  alt: "The HRS Hikers website on a computer and a phone, with a trail winding up a 3D mountain",
  illustration: false,
};

const NEW_PICTURES: Record<string, ProjectPicture> = {
  [`${UPLOADS}/case-studies/financial-document-ocr-pipeline-640025820d.png`]: {
    src: "/case-studies/covers/financial-document-ocr-pipeline.jpg",
    alt: "Crowded trading screens break into small tiles, pass through a scanner and line up as a spreadsheet, while someone looks on with a coffee",
    illustration: true,
  },
  [`${UPLOADS}/case-studies/automated-ga4-search-reporting-e5d9d38b6f.png`]: {
    src: "/case-studies/covers/automated-ga4-search-reporting.jpg",
    alt: "Two robot arms pick charts out of a mess of loose paper, and an editor checks the finished report with a pen",
    illustration: true,
  },
  [`${UPLOADS}/case-studies/voice-driven-restaurant-ordering-62f81c42fb.png`]: {
    src: "/case-studies/covers/voice-driven-restaurant-ordering.jpg",
    alt: "A caller's voice turns into pizza toppings that land on a fresh pizza, next to a tablet with a check mark",
    illustration: true,
  },
  "https://raw.githubusercontent.com/anoopkarnik/react-tailwind-portfolio/main/src/assets/images/project-covers/validation.png":
    {
      src: "/case-studies/covers/fhir-data-validation-service.jpg",
      alt: "Health records pass through a scanner: a robot arm takes out a broken one, and the good ones move on to the shelves",
      illustration: true,
    },
  "https://bayesian-labs.com/case-studies/covers/ekarvo.jpg": {
    src: "/case-studies/covers/ekarvo.jpg",
    alt: "The Ekarvo website on a computer and a phone: a green wave of light turns into an orange one, and Pulse shows next week's requests",
    illustration: false,
  },
  "https://bayesian-labs.com/case-studies/covers/screen-time-control.jpg": {
    src: "/case-studies/covers/screen-time-control.jpg",
    alt: "Charts of a week's screen time, a phone with daily limits, and a browser page that calls a break with a countdown",
    illustration: false,
  },
  "https://bayesian-labs.com/case-studies/covers/build-in-public-videos.jpg": {
    src: "/case-studies/covers/build-in-public-videos.jpg",
    alt: "Five frames of a short product film, led by the question: how much of your week did you actually finish?",
    illustration: false,
  },
  "https://bayesian-labs.com/case-studies/covers/job-application-assistant.jpg":
    {
      src: "/case-studies/covers/job-application-assistant.jpg",
      alt: "A saved job with its results, next to an application for a senior engineer role and the button that drafts its documents",
      illustration: false,
    },
  "https://bayesian-labs.com/case-studies/covers/strength-flexibility-endurance-training.jpg":
    {
      src: "/case-studies/covers/strength-flexibility-endurance-training.jpg",
      alt: "Cards with fitness levels from 1 to 10, in front of radar charts for strength and flexibility",
      illustration: false,
    },
  // Uploaded twice: for the case study and for the project.
  [`${UPLOADS}/1788348523913-jlp9nqf-hrshikers.png`]: hrsHikers,
  [`${UPLOADS}/1788348557972-celxv4m-hrshikers.png`]: hrsHikers,
};

export function isOutdated(address: string) {
  return address in NEW_PICTURES;
}

/** The picture to show for an address stored in the CMS. */
export function currentPicture(address: string | null) {
  return address ? (NEW_PICTURES[address]?.src ?? address) : null;
}

/** What one of the pictures above shows. Unknown for pictures from the CMS. */
export function describePicture(src: string) {
  return Object.values(NEW_PICTURES).find((picture) => picture.src === src);
}

import { Experience } from '../models/experience.interface';

/** Work history, most recent first. Source: CV. */
export const EXPERIENCE: readonly Experience[] = [
  {
    role: 'Lead Mobile & Backend Engineer',
    company: 'Ethio Clicks',
    logo: 'assets/images/companies/ethio-clicks.webp',
    type: 'Part-time',
    period: 'Jul 2021 – Present',
    highlights: [
      'Progressed from 3rd-year intern to Lead Mobile & Backend Engineer; now focused on architecture advice, release oversight and production maintenance.',
      'Led Flutter front-end development and backend API integration for ZGulit, an Ethiopian e-commerce marketplace scaling to 50,000+ downloads, implementing paginated product feeds, image caching and optimized API payloads for smooth browsing on low-bandwidth connections.',
      'Built the Zemekina automotive marketplace app in Flutter and deployed it to the Google Play Store.',
      'Instructed junior developers and interns in C# object-oriented programming, ASP.NET MVC architecture and relational database integration.',
    ],
    proofs: [
      {
        label: 'Experience letter from Ethio Clicks, August 2022',
        url: 'assets/images/proof/ethio-clicks-experience-letter.webp',
        hasContactInfo: true,
      },
    ],
  },
  {
    role: 'Top-Rated Full-Stack Developer (Flutter & .NET Core)',
    company: 'Upwork',
    logo: 'assets/images/companies/upwork.webp',
    type: 'Freelance',
    period: 'Aug 2022 – Present',
    highlights: [
      'Achieved Top-Rated status and a 100% Job Success score across 12 jobs and 1,300+ hours, delivering production mobile and web systems for international clients.',
      'Architected and published Travel Tribe using a .NET Core backend and Flutter frontend, implementing deep REST API integration, secure storage, persistent state management, Stripe payments, live chat and push notifications.',
      'Built and published Shalom Melbourne, owning end-to-end API design, database modeling and dual-store deployment.',
      'Delivered multiple cross-platform mobile applications to Google Play and the App Store, including Tasklandia (built with FlutterFlow) and four Flutter client applications for Build an App Factory: BKA Conference App, Ford Ent Magazine, At Peace and The Program Agency App.',
    ],
    proofs: [
      {
        label: 'My Upwork profile, with job history and client feedback',
        url: 'https://www.upwork.com/freelancers/~01a0d5c26fa1e7b168',
      },
      {
        label: 'Profile screenshot: Top Rated, 100% Job Success',
        url: 'assets/images/proof/upwork-profile-screenshot.webp',
      },
    ],
  },
  {
    role: 'Mobile Application Developer',
    company: 'BETE-SEMAY Creative Media',
    type: 'Part-time',
    period: 'Sep 2023 – Aug 2024',
    highlights: [
      'Engineered the Moogter social debate mobile application in Flutter, shipping core debate feeds, live comment threads and user engagement features to the Google Play Store.',
      'Integrated in-app payment and donation workflows to support creator monetization.',
    ],
    proofs: [
      {
        label: 'Employment letter from BETE-SEMAY Creative Media',
        url: 'assets/images/proof/bete-semay-experience-letter.webp',
        hasContactInfo: true,
      },
    ],
  },
  {
    role: 'Senior Mobile Application Developer & Tech Lead',
    company: 'Prophecius Technologies',
    logo: 'assets/images/companies/prophecius.webp',
    type: 'Full-time',
    period: 'Aug 2023 – Nov 2023',
    highlights: [
      'Led mobile engineering across multiple international client projects, gathering technical requirements directly from stakeholders and translating them into sprint deliverables.',
      'Mentored engineers, conducted code reviews and delegated tasks based on team strengths to ensure on-time releases.',
    ],
  },
  {
    role: 'Mobile Application Developer',
    company: 'Awra Delivery',
    logo: 'assets/images/companies/awra.webp',
    type: 'Full-time',
    period: 'Nov 2022 – Jul 2023',
    highlights: [
      'Developed the Awra Delivery Driver application in Flutter for motorbike logistics and ride-hailing, implementing live driver GPS location tracking and trip management prior to the Google Play Store launch.',
    ],
    proofs: [
      {
        label: 'Certificate of appreciation from Awra Delivery, February 2023',
        url: 'assets/images/proof/awra-delivery-certificate-of-appreciation.webp',
        hasContactInfo: true,
      },
    ],
  },
  {
    role: 'Mobile Application Developer',
    company: 'Zeraf Tech',
    logo: 'assets/images/companies/zeraf.webp',
    type: 'Part-time',
    period: 'Sep 2022 – Dec 2022',
    highlights: [
      'Built the Z-Market multi-vendor e-commerce mobile application for the UK market using Flutter and Firebase, supporting vendor catalog management and commission-based sales.',
    ],
  },
];

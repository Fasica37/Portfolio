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
      'Led Flutter front-end development and backend API integration for ZGulit, an Ethiopian e-commerce marketplace that scaled to 50,000+ downloads: paginated product feeds, image caching and optimized API payloads for low-bandwidth connections.',
      'Built the Zemekina automotive marketplace app in Flutter and deployed it to Google Play.',
      'Taught junior developers and interns C# object-oriented programming, ASP.NET MVC architecture and relational database integration.',
    ],
    proofs: [
      {
        label: 'Experience letter from Ethio Clicks, August 2022',
        url: 'assets/images/proof/ethio-clicks-experience-letter.webp',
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
      'Achieved Top-Rated status and a 100% Job Success score across 12 jobs and 1,300+ hours for international clients.',
      'Architected and published Travel Tribe on a .NET Core backend and Flutter front end: deep REST API integration, secure storage, persistent state management, Stripe payments, live chat and push notifications.',
      'Built and published Shalom Melbourne, owning API design, database modeling and dual-store deployment.',
      'Delivered cross-platform mobile apps to Google Play and the App Store, including Tasklandia (built with FlutterFlow) and four Flutter client apps for Build an App Factory.',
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
      'Engineered Moogter, a social debate app in Flutter: debate feeds, live comment threads and engagement features, shipped to Google Play.',
      'Integrated in-app payment and donation workflows to support creator monetization.',
    ],
    proofs: [
      {
        label: 'Employment letter from BETE-SEMAY Creative Media',
        url: 'assets/images/proof/bete-semay-experience-letter.webp',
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
      'Led mobile engineering across multiple international client projects, turning stakeholder requirements into sprint deliverables.',
      'Mentored engineers, ran code reviews and delegated tasks by team strengths to keep releases on time.',
    ],
  },
  {
    role: 'Mobile Application Developer',
    company: 'Awra Delivery',
    logo: 'assets/images/companies/awra.webp',
    type: 'Full-time',
    period: 'Nov 2022 – Jul 2023',
    highlights: [
      'Built the Awra Delivery Driver app in Flutter for motorbike logistics and ride-hailing, implementing live driver GPS tracking and trip management ahead of the Google Play launch.',
    ],
    proofs: [
      {
        label: 'Certificate of appreciation from Awra Delivery, February 2023',
        url: 'assets/images/proof/awra-delivery-certificate-of-appreciation.webp',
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
      'Built Z-Market, a multi-vendor e-commerce app for the UK market, using Flutter and Firebase, with vendor catalog management and commission-based sales.',
    ],
  },
];

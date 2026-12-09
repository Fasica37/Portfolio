/** Personal details, skills and education. Source: CV. */

export const PROFILE = {
  name: 'Fasica Zewdie',
  title: 'Senior Flutter & .NET Engineer',
  email: 'fasica.zewdie7@gmail.com',
  location: 'Addis Ababa, Ethiopia',
  availability: 'Open to full-time senior roles and relocation',
  /** The CV PDF lives in src/assets. Replace the file to update the download. */
  cvUrl: 'assets/documents/fasica-zewdie-cv.pdf',
  cvFileName: 'Fasica-Zewdie-CV.pdf',
  upworkUrl: 'https://www.upwork.com/freelancers/~01a0d5c26fa1e7b168',
} as const;

/** What the CV says you specialize in. These are shown in bold in the skills section. */
export const SPECIALTIES: readonly string[] = [
  'Flutter',
  'Dart',
  'C#',
  '.NET Core',
  'ASP.NET Core Web API',
];

export interface SkillGroup {
  title: string;
  skills: readonly string[];
}

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    title: 'Mobile Development',
    skills: [
      'Flutter',
      'Dart',
      'FlutterFlow',
      'BLoC',
      'Riverpod',
      'Clean Architecture',
      'Push Notifications',
      'In-App Purchases (RevenueCat)',
    ],
  },
  {
    title: 'Backend & Databases',
    skills: [
      'C#',
      '.NET Core',
      'ASP.NET Core Web API',
      'Entity Framework Core',
      'LINQ',
      'SQL Server',
      'PostgreSQL',
      'Firebase',
      'Supabase',
    ],
  },
  {
    title: 'Integrations & Tools',
    skills: ['Stripe', 'RESTful APIs', 'WebSockets', 'Git', 'Cloudflare Pages'],
  },
  {
    title: 'Additional Languages',
    skills: ['JavaScript', 'Python', 'Java', 'HTML/CSS'],
  },
];

import { Proof } from '../models/proof.interface';

export const EDUCATION = {
  degree: 'BSc in Software Engineering',
  school: 'Addis Ababa Science and Technology University',
  graduated: '2022',
  cgpa: '3.67 / 4.00',
  logo: 'assets/images/companies/aastu.webp',
  /** The certificate is not published (it shows a serial number and QR code). Visitors ask for it. */
  requestLabel: 'Degree certificate (June 2022): request a copy',
} as const;

export interface Achievement {
  text: string;
  /** A letter or certificate that backs it up. */
  proof?: Proof;
  /** Logos of the organisations behind it (WebP or SVG, square). */
  logos?: readonly string[];
}

export const ACHIEVEMENTS: readonly Achievement[] = [
  {
    text: 'Best Capstone Project Award: Synthetic Amharic Voice Engine using Tacotron 2 & TensorFlow',
    proof: {
      label: 'Recommendation letter from the department head',
      url: 'assets/images/proof/aastu-capstone-recommendation-letter.webp',
    },
    logos: ['assets/images/companies/aastu.webp'],
  },
  {
    text: '2nd Place, GDG Hackathon 2023, a Google Developers Group competition sponsored by Ethio Telecom',
    logos: ['assets/images/companies/gdg.svg', 'assets/images/companies/ethio-telecom.webp'],
  },
  {
    text: 'Angular front-end development training, Orange Digital Center Ethiopia (certificate of attendance)',
    proof: {
      label: 'Certificate',
      url: 'assets/images/proof/orange-digital-center-angular-training-certificate.webp',
    },
  },
];

export interface Language {
  name: string;
  level: string;
  /** A published letter or certificate. */
  proof?: Proof;
  /** Link text for a proof that is shared on request instead (not published). */
  requestLabel?: string;
}

export const LANGUAGES: readonly Language[] = [
  { name: 'Amharic', level: 'Native' },
  {
    name: 'English',
    level: 'Fluent',
    proof: {
      label: "University registrar's letter",
      url: 'assets/images/proof/aastu-english-medium-of-instruction-letter.pdf',
      hasContactInfo: true,
    },
  },
  { name: 'Afaan Oromo', level: 'Conversational' },
];

export interface Volunteering {
  text: string;
  proof?: Proof;
}

export const VOLUNTEERING: readonly Volunteering[] = [
  {
    text: 'Volunteer assistant teacher for summer courses, Don Bosco School, Zway',
    proof: {
      label: 'Letter',
      url: 'assets/images/proof/don-bosco-volunteer-letter.webp',
      hasContactInfo: true,
    },
  },
  { text: 'Elderly care volunteer, Selam Bego Adragot' },
];

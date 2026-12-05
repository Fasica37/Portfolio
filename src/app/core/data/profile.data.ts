/** Personal details, skills and education. Source: CV. */

export const PROFILE = {
  name: 'Fasica Zewdie',
  title: 'Senior Flutter & .NET Engineer',
  email: 'fasica.zewdie7@gmail.com',
  location: 'Addis Ababa, Ethiopia',
  availability: 'Open to full-time senior roles and relocation',
  /** The CV PDF lives in src/assets. Replace the file to update the download. */
  cvUrl: 'assets/Fasica-Zewdie-CV.pdf',
  cvFileName: 'Fasica-Zewdie-CV.pdf',
} as const;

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

export const EDUCATION = {
  degree: 'BSc in Software Engineering',
  school: 'Addis Ababa Science and Technology University',
  graduated: '2022',
  cgpa: '3.67 / 4.00',
} as const;

export interface Achievement {
  text: string;
  url?: string;
}

export const ACHIEVEMENTS: readonly Achievement[] = [
  {
    text: 'Best Capstone Project Award: Synthetic Amharic Voice Engine using Tacotron 2 & TensorFlow',
  },
  {
    text: '2nd Place, GDG Hackathon 2023, a Google Developers Group competition sponsored by Ethio Telecom',
  },
  {
    text: 'Angular Framework Certification (Orange)',
    url: 'https://engageforchange.orange.com/en',
  },
];

export const LANGUAGES = [
  { name: 'Amharic', level: 'Native' },
  { name: 'English', level: 'Fluent' },
  { name: 'Afaan Oromo', level: 'Conversational' },
] as const;

export const VOLUNTEERING =
  'Summer Course Instructor at Don Bosco School; Elderly Care Volunteer at Selam Bego Adragot.';

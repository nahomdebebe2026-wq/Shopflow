export const APP_VERSION = '1.0.0';

export const GITHUB_URL = '';
export const PORTFOLIO_URL = '';
export const LINKEDIN_URL = '';

export interface DeveloperProfile {
  name: string;
  title: string;
  brand: string;
  bio: string;
  skills: string[];
  project: {
    name: string;
    version: string;
    description: string;
    demonstrations: string[];
  };
  links: {
    github: string;
    portfolio: string;
    linkedin: string;
  };
}

export const DEVELOPER_PROFILE: DeveloperProfile = {
  name: 'Nahom Debebe',
  title: 'Full-Stack & Mobile Developer',
  brand: 'Ramoda Technologies',
  bio: 'I design and build modern web and mobile applications with a focus on real-world functionality, clean user experiences, and scalable technology.',
  skills: [
    'React',
    'TypeScript',
    'JavaScript',
    'Firebase',
    'Firestore',
    'Android Development',
    'Flutter',
    'REST APIs',
    'Responsive Web Development',
  ],
  project: {
    name: 'ShopFlow',
    version: APP_VERSION,
    description:
      'ShopFlow is a full-stack e-commerce and inventory management application engineered with real-time synchronization, atomic checkout transactions, and role-based access control.',
    demonstrations: [
      'Full-stack application development',
      'React and TypeScript',
      'Firebase Authentication',
      'Cloud Firestore',
      'Firebase Storage',
      'Role-based authorization',
      'Inventory management',
      'E-commerce workflows',
      'Responsive design',
      'Data modeling',
    ],
  },
  links: {
    github: GITHUB_URL,
    portfolio: PORTFOLIO_URL,
    linkedin: LINKEDIN_URL,
  },
};

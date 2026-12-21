export interface ProfileLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ProfileData {
  name: string;
  monogram: string;
  headline: string;
  intro: string;
  institution: string;
  location: string;
  links: {
    github: string;
    linkedin: string;
    email: string;
    mailto: string;
  };
  resume: {
    /** Set to true once the actual PDF is placed in public/resume/ */
    isSupplied: boolean;
    fileName: string;
    publicPath: string;
  };
}

export const PROFILE: ProfileData = {
  name: 'Pratham K.',
  monogram: 'PK',
  headline: 'Open-Source & Full-Stack Engineer',
  intro:
    'Computer Science & Engineering student at BMSIT&M, Bengaluru, building reliable developer tooling, civic-tech platforms, and open-source software.',
  institution: 'BMS Institute of Technology & Management (BMSIT&M)',
  location: 'Bengaluru, India',
  links: {
    github: 'https://github.com/prathampoojari13',
    linkedin: 'https://www.linkedin.com/in/pratham-k-514657426/',
    email: 'prathamnettanige@gmail.com',
    mailto: 'mailto:prathamnettanige@gmail.com',
  },
  resume: {
    isSupplied: false,
    fileName: 'Pratham_K_Resume.pdf',
    publicPath: '/resume/Pratham_K_Resume.pdf',
  },
};

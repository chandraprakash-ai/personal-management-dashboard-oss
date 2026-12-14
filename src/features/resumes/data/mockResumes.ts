export interface ResumeItem {
  id: string;
  title: string;
  pdfName: string;
  pdfUrl?: string;
  sourceName?: string;
  sourceUrl?: string;
  public_id?: string;
  tags: string[];
  dateAdded: string;
  fileSize: string;
  version: string;
  usageCount: number;
  linkedJobIds: string[]; // Job application IDs using this resume
  isFavorite?: boolean;
}

export const mockResumes: ResumeItem[] = [
  {
    id: 'res-1',
    title: 'Frontend Senior Specialist',
    pdfName: 'Frontend_v4.pdf',
    pdfUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
    sourceName: 'Frontend_v4.tex',
    sourceUrl: '',
    tags: ['Frontend', 'React', 'TypeScript', '2026-Variant'],
    dateAdded: 'Oct 12, 2026',
    fileSize: '420 KB',
    version: 'v4.2',
    usageCount: 2,
    linkedJobIds: ['1', '6'],
    isFavorite: true
  },
  {
    id: 'res-2',
    title: 'Fullstack Developer Core',
    pdfName: 'Fullstack_2026.pdf',
    pdfUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
    sourceName: 'Fullstack_2026.docx',
    sourceUrl: '',
    tags: ['Fullstack', 'Node.js', 'PostgreSQL', 'Next.js'],
    dateAdded: 'Oct 15, 2026',
    fileSize: '580 KB',
    version: 'v2.0',
    usageCount: 1,
    linkedJobIds: ['2'] // Linked to Stripe
  },
  {
    id: 'res-3',
    title: 'UI / UX & Frontend Engineer',
    pdfName: 'UI_Specialist.pdf',
    pdfUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
    sourceName: 'UI_Specialist.tex',
    sourceUrl: '',
    tags: ['UI/UX', 'Design Systems', 'Figma', 'CSS Modules'],
    dateAdded: 'Sep 02, 2026',
    fileSize: '610 KB',
    version: 'v3.1',
    usageCount: 1,
    linkedJobIds: ['4'] // Linked to Netflix
  },
  {
    id: 'res-4',
    title: 'DevRel & Technical Writing',
    pdfName: 'DevRel_2026.pdf',
    pdfUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
    tags: ['DevRel', 'Documentation', 'Public Speaking', 'Community'],
    dateAdded: 'Oct 10, 2026',
    fileSize: '390 KB',
    version: 'v1.0',
    usageCount: 1,
    linkedJobIds: ['3'] // Linked to Vercel
  }
];

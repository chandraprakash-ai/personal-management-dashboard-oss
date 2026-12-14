export interface JobTimelineEvent {
  date: string;
  title: string;
  description: string;
  completed: boolean;
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  status: 'Saved' | 'Applied' | 'Interviewing' | 'Offered' | 'Rejected';
  notes: string;
  location: string;
  salary: string;
  resumeUsed: string;
  resumeId?: string; // UUID linked to public.resumes.id
  dateApplied: string;
  isPriority: boolean;
  activityText: string;
  iconColor: 'purple' | 'blue' | 'green' | 'red' | 'yellow' | 'pink';
  
  // Detailed fields
  description: string;
  contactName?: string;
  contactEmail?: string;
  jobUrl?: string;
  isOnCampus?: boolean;
  timeline: JobTimelineEvent[];
}

export const mockJobs: JobApplication[] = [
  {
    id: '1',
    company: 'Google',
    role: 'Senior Frontend Engineer',
    status: 'Interviewing',
    notes: 'Recruiter screen went well. Next round is a technical deep dive focusing on React performance.',
    location: 'Remote',
    salary: '$180k - $220k',
    resumeUsed: 'Frontend_v4.pdf',
    dateApplied: 'Oct 12',
    isPriority: true,
    activityText: 'Tech round on Oct 25',
    iconColor: 'yellow',
    description: 'We are looking for a Senior Frontend Engineer to join our Core Search UI team. In this role, you will help design and implement user-facing search features that are fast, accessible, and run smoothly on billions of devices. You will work closely with UX designers, product managers, and backend systems to build next-generation interfaces.',
    contactName: 'Sarah Jenkins',
    contactEmail: 'sjenkins@google.com',
    jobUrl: 'https://careers.google.com/jobs/results/senior-frontend-engineer',
    timeline: [
      { date: 'Oct 12', title: 'Application Submitted', description: 'Applied via internal referral with Frontend_v4 resume.', completed: true },
      { date: 'Oct 15', title: 'Recruiter Screen', description: 'Brief 30min talk with Sarah Jenkins about background and expectations.', completed: true },
      { date: 'Oct 25', title: 'Technical Deep Dive', description: 'Focusing on JavaScript fundamentals, UI performance, and browser APIs.', completed: false },
      { date: 'Nov 02', title: 'Onsite Loop', description: 'System design, coding challenge, and leadership values.', completed: false }
    ]
  },
  {
    id: '2',
    company: 'Stripe',
    role: 'Fullstack Developer',
    status: 'Applied',
    notes: 'Referral from John Doe. They use React and Ruby on Rails. Need to brush up on backend concepts.',
    location: 'San Francisco, CA',
    salary: '$160k+',
    resumeUsed: 'Fullstack_2026.pdf',
    dateApplied: 'Oct 15',
    isPriority: true,
    activityText: 'Applied 2 days ago',
    iconColor: 'blue',
    description: 'Stripe is building the infrastructure of the internet economy. As a Fullstack Developer on the billing engine team, you will help design secure, reliable financial APIs and rich merchant dashboards. If you love building APIs and responsive product dashboards, we want to talk to you.',
    contactName: 'David Miller',
    contactEmail: 'davidm@stripe.com',
    jobUrl: 'https://stripe.com/jobs/fullstack-developer',
    timeline: [
      { date: 'Oct 15', title: 'Application Submitted', description: 'Applied via John Doe\'s referral.', completed: true },
      { date: 'Oct 18', title: 'Resume Review', description: 'Application status marked as under review by the engineering manager.', completed: true },
      { date: 'Nov 01', title: 'Technical Screen', description: 'Live coding interview scheduled for next week.', completed: false }
    ]
  },
  {
    id: '3',
    company: 'Vercel',
    role: 'Developer Advocate',
    status: 'Saved',
    notes: 'Perfect role. Need to record a 2-minute intro video before submitting the application.',
    location: 'Remote',
    salary: 'Not disclosed',
    resumeUsed: 'Pending',
    dateApplied: '-',
    isPriority: false,
    activityText: 'Drafting cover letter',
    iconColor: 'purple',
    description: 'Vercel provides the developer experience and infrastructure to build, deploy, and scale web applications. As a Developer Advocate, you will create tutorials, speak at conferences, write technical blogs, and champion developer feedback back to the Next.js engineering team.',
    contactName: 'Lee Robinson',
    contactEmail: 'leerob@vercel.com',
    jobUrl: 'https://vercel.com/careers/developer-advocate',
    timeline: [
      { date: 'Oct 10', title: 'Role Found', description: 'Added to bookmarks for preparation.', completed: true },
      { date: 'Oct 14', title: 'Video script drafted', description: 'Written a 2-minute script covering UI/UX projects.', completed: true }
    ]
  },
  {
    id: '4',
    company: 'Netflix',
    role: 'UI Engineer',
    status: 'Offered',
    notes: 'Offer received! Negotiating the sign-on bonus. Deadline to accept is next Wednesday.',
    location: 'Los Gatos, CA',
    salary: '$210k + Equity',
    resumeUsed: 'UI_Specialist.pdf',
    dateApplied: 'Sep 02',
    isPriority: false,
    activityText: 'Offer extended',
    iconColor: 'green',
    description: 'The Netflix UI team builds the user interfaces and streaming client player that reaches 200M+ global households. As a UI Engineer, you will build television and mobile client components that are performant and highly dynamic under variable network conditions.',
    contactName: 'Emily Davis',
    contactEmail: 'edavis@netflix.com',
    jobUrl: 'https://jobs.netflix.com/ui-engineer',
    timeline: [
      { date: 'Sep 02', title: 'Application Submitted', description: 'Applied via job board portal.', completed: true },
      { date: 'Sep 10', title: 'Online Assessment', description: 'Algorithm challenge completed successfully.', completed: true },
      { date: 'Sep 22', title: 'Onsite Loop', description: 'Figma review, JavaScript coding, architecture design.', completed: true },
      { date: 'Oct 14', title: 'Offer Letter Received', description: 'Offer extended: base salary of $210k. Negotiating sign-on bonus.', completed: true }
    ]
  },
  {
    id: '5',
    company: 'Meta',
    role: 'Software Engineer, Product',
    status: 'Rejected',
    notes: 'Failed the system design round. Feedback was positive on algorithms but weak on scaling databases.',
    location: 'Menlo Park, CA',
    salary: '-',
    resumeUsed: 'Frontend_v3.pdf',
    dateApplied: 'Aug 15',
    isPriority: false,
    activityText: 'Closed',
    iconColor: 'red',
    description: 'Meta builds technologies that help people connect, find communities, and grow businesses. As a Product Software Engineer, you will build user experiences for Facebook, Instagram, or WhatsApp, working at massive scale.',
    contactName: 'Mark Chen',
    contactEmail: 'mchen@meta.com',
    jobUrl: 'https://careers.meta.com/jobs',
    timeline: [
      { date: 'Aug 15', title: 'Applied', description: 'Applied via online portal.', completed: true },
      { date: 'Aug 30', title: 'System Design Round', description: 'Technical design discussion on building a feed service.', completed: true },
      { date: 'Sep 05', title: 'Rejected', description: 'Application closed due to weak system design evaluation.', completed: true }
    ]
  },
  {
    id: '6',
    company: 'Discord',
    role: 'Frontend Developer',
    status: 'Applied',
    notes: 'Found via LinkedIn. Cold emailed the hiring manager to stand out.',
    location: 'Remote',
    salary: '$150k - $170k',
    resumeUsed: 'Frontend_v4.pdf',
    dateApplied: 'Oct 16',
    isPriority: false,
    activityText: 'Applied yesterday',
    iconColor: 'blue',
    description: 'Discord is the easiest way to talk over voice, video, and text. We are looking for a Frontend Developer for our desktop app teams to build chat, voice calls, and community management interfaces.',
    contactName: 'Alana Smith',
    contactEmail: 'asmith@discord.com',
    jobUrl: 'https://discord.com/careers',
    timeline: [
      { date: 'Oct 16', title: 'Applied', description: 'Cold emailed hiring manager directly.', completed: true }
    ]
  }
];

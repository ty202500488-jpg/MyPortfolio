import projectEventsImg from '../assets/images/project-events.jpg'
import projectPharmacyImg from '../assets/images/project-pharmacy.jpg'
import projectWorkoutImg from '../assets/images/project-workout.jpg'

/**
 * Portfolio projects list.
 */
export const projects = [
  {
    id: 'wmsu-campus-events',
    name: 'Announcement and Events Management System',
    shortDescription:
      'A university-focused web application designed to centralize campus announcements, events, and student engagement.',
    fullDescription: '',
    category: 'Web Application',
    technologies: ['React.js', 'Express.js', 'PostgreSQL'],
    features: [
      'Role-based dashboards for administrators, staff, and students',
      'Announcement management, event registration, and page management workflows',
      'Responsive design focused on usability and student experience',
    ],
    personalContribution: '',
    screenshots: [
      {
        src: projectEventsImg,
        alt: 'CRIMSON WMSU Announcement and Events Management System screenshot',
      },
    ],
    githubUrl: 'https://github.com/its._zachii',
    liveUrl: 'https://announcementevents.vercel.app/',
    status: 'Academic Project',
  },
  {
    id: 'workout-builder',
    name: 'Workout Builder',
    shortDescription:
      'A beginner-friendly mobile fitness application for logging workouts, managing exercises, and generating AI-powered workout plans.',
    fullDescription: '',
    category: 'Mobile Application',
    technologies: ['FlutterFlow', 'Firebase', 'Cloud Firestore', 'Gemini API'],
    features: [
      'Firebase Authentication and customizable user profiles',
      'Workout logging, exercise management, and progress tracking with Cloud Firestore',
      'AI-generated workout plans integrated via the Gemini API',
    ],
    personalContribution: '',
    screenshots: [
      {
        src: projectWorkoutImg,
        alt: 'REPUP AI Workout Builder mobile application screenshot',
      },
    ],
    githubUrl: 'https://github.com/its._zachii',
    status: 'Academic Project',
  },
  {
    id: 'pharmacy-inventory',
    name: 'Pharmacy Inventory Management System',
    shortDescription:
      'A web-based application designed to organize and manage pharmacy medicine inventory with streamlined CRUD workflows.',
    fullDescription: '',
    category: 'Web Application',
    technologies: ['React.js', 'Express.js', 'PostgreSQL'],
    features: [
      'Medicine inventory management and full CRUD operations',
      'PostgreSQL database integration with an Express.js backend',
      'Organized interface built for efficient inventory workflows',
    ],
    personalContribution: '',
    screenshots: [
      {
        src: projectPharmacyImg,
        alt: 'Pharmaxia Pharmacy Inventory Management System screenshot',
      },
    ],
    githubUrl: 'https://github.com/its._zachii',
    status: 'Academic Project',
  },
]

export function getProjectCategories(projectList = projects) {
  return [
    ...new Set(projectList.map((project) => project.category).filter(Boolean)),
  ]
}

export function getProjectTechnologies(projectList = projects) {
  return [
    ...new Set(
      projectList
        .flatMap((project) => project.technologies || [])
        .filter(Boolean),
    ),
  ]
}

import type {
  College,
  Database,
  Event,
  EventCategory,
  Notification,
  Registration,
  Role,
  User,
  Venue,
  VenueBooking } from
'../types';

/**
 * Seed data for EventSync Pune — the browser equivalent of `prisma/seed.js`.
 *
 * Dates are generated RELATIVE TO TODAY so the seeded catalogue is always
 * "upcoming", no matter when the demo is opened.
 */

const midnightToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/** ISO timestamp at `dayOffset` days from today, at the given wall-clock time. */
export const at = (dayOffset: number, hour: number, minute = 0): string => {
  const d = midnightToday();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

const NOW = new Date().toISOString();

/**
 * Simulated password digest. A real backend would call
 * `bcrypt.hash(password, 10)` here and `bcrypt.compare` on login.
 */
export const hashPassword = (plain: string): string => `bcrypt$10$${btoa(plain)}`;
export const verifyPassword = (plain: string, hash: string): boolean =>
hashPassword(plain) === hash;

export const CATEGORY_IMAGES: Record<EventCategory, string> = {
  HACKATHON: "/8eae07d8-7491-4893-adda-6e961245ccad.jpg",
  TECHNICAL: "/8eae07d8-7491-4893-adda-6e961245ccad.jpg",
  COMPETITION: "/8eae07d8-7491-4893-adda-6e961245ccad.jpg",
  WORKSHOP: "/b9edf80c-1045-4df7-8c83-2dee0a9935c0.jpg",
  CLUB_ACTIVITY: "/b9edf80c-1045-4df7-8c83-2dee0a9935c0.jpg",
  SEMINAR: "/5d412b5b-b0cb-4313-8798-2b6db6c36f20.jpg",
  CAREER: "/5d412b5b-b0cb-4313-8798-2b6db6c36f20.jpg",
  ENTREPRENEURSHIP: "/5d412b5b-b0cb-4313-8798-2b6db6c36f20.jpg",
  CULTURAL: "/2a0d11c0-9f03-42dd-aebe-2fccc69b6bcb.jpg",
  FEST: "/2a0d11c0-9f03-42dd-aebe-2fccc69b6bcb.jpg",
  SPORTS: "/89c21878-f77f-4648-a88b-bb3b4412ff6f.jpg"
};

/* --------------------------------- colleges -------------------------------- */

const college = (
id: string,
name: string,
shortName: string,
address: string,
website: string,
description: string)
: College => ({
  id,
  name,
  shortName,
  address,
  city: 'Pune',
  website,
  logo: shortName.slice(0, 2).toUpperCase(),
  description,
  createdAt: NOW,
  updatedAt: NOW
});

export const colleges: College[] = [
college(
  'clg_dypcoe',
  'D. Y. Patil College of Engineering',
  'DYPCOE',
  'Sector 29, Nigdi Pradhikaran, Akurdi',
  'dypcoeakurdi.ac.in',
  'One of Pimpri-Chinchwad’s largest engineering campuses, known for its hackathon culture and student clubs.'
),
college(
  'clg_coep',
  'College of Engineering Pune (COEP Tech)',
  'COEP',
  'Wellesley Road, Shivajinagar',
  'coeptech.ac.in',
  'Established 1854. Home of MindSpark, one of India’s oldest student-run technical festivals.'
),
college(
  'clg_vit',
  'Vishwakarma Institute of Technology',
  'VIT Pune',
  '666 Upper Indiranagar, Bibwewadi',
  'vit.edu',
  'Research-heavy campus with strong robotics, EV and IoT project teams.'
),
college(
  'clg_pccoe',
  'Pimpri Chinchwad College of Engineering',
  'PCCOE',
  'Sector 26, Pradhikaran, Nigdi',
  'pccoepune.com',
  'Autonomous institute with an active incubation centre and entrepreneurship cell.'
),
college(
  'clg_mitwpu',
  'MIT World Peace University',
  'MIT-WPU',
  'Survey No. 124, Paud Road, Kothrud',
  'mitwpu.edu.in',
  'Multidisciplinary university campus hosting large-scale cultural and leadership summits.'
),
college(
  'clg_aissms',
  'AISSMS College of Engineering',
  'AISSMS',
  'Kennedy Road, Near RTO, Shivajinagar',
  'aissmscoe.com',
  'Centrally located campus with a heritage auditorium and busy seminar calendar.'
),
college(
  'clg_jspm',
  'JSPM Rajarshi Shahu College of Engineering',
  'JSPM RSCOE',
  'Survey No. 80, Tathawade',
  'jspmrscoe.edu.in',
  'Tathawade campus known for inter-college sports tournaments and coding leagues.'
),
college(
  'clg_sit',
  'Symbiosis Institute of Technology',
  'SIT',
  'Symbiosis Knowledge Village, Lavale, Mulshi',
  'sitpune.edu.in',
  'Hillside campus with modern conference facilities and a design-led maker space.'
),
college(
  'clg_bvcoe',
  'Bharati Vidyapeeth College of Engineering',
  'BVCOE',
  'Bharati Vidyapeeth Campus, Dhankawadi',
  'bvucoep.edu.in',
  'Deemed university campus with a large sports complex and cultural wing.'
),
college(
  'clg_modern',
  'Modern College of Arts, Science & Commerce',
  'Modern College',
  'Jangli Maharaj Road, Shivajinagar',
  'moderncollegepune.edu.in',
  'Arts and science campus with a thriving literary, debate and film society scene.'
)];


/* ---------------------------------- venues --------------------------------- */

const venue = (
collegeId: string,
slug: string,
name: string,
location: string,
capacity: number,
description: string,
facilities: string[])
: Venue => ({
  id: `ven_${slug}`,
  collegeId,
  name,
  location,
  capacity,
  description,
  facilities,
  createdAt: NOW,
  updatedAt: NOW
});

const AV = ['Projector', 'PA system', 'Air conditioning'];
const LAB = ['80 workstations', 'High-speed LAN', 'Power backup'];
const GROUND = ['Floodlights', 'Seating stands', 'Changing rooms'];

export const venues: Venue[] = [
// DYPCOE
venue('clg_dypcoe', 'dyp_audi', 'Main Auditorium', 'Admin Building, 1st Floor', 900, 'Tiered auditorium with stage and green room.', [...AV, 'Live streaming rig']),
venue('clg_dypcoe', 'dyp_sem1', 'Seminar Hall A', 'Computer Engineering Block', 180, 'Flat-floor hall used for departmental sessions.', AV),
venue('clg_dypcoe', 'dyp_lab', 'Innovation Lab', 'IT Block, 3rd Floor', 120, 'Hackathon-ready lab with 24x7 access.', LAB),
venue('clg_dypcoe', 'dyp_ground', 'Sports Ground', 'North Campus', 2000, 'Full-size cricket and football ground.', GROUND),
// COEP
venue('clg_coep', 'coep_audi', 'Boat Club Auditorium', 'Main Building', 750, 'Heritage auditorium overlooking the Mula-Mutha.', AV),
venue('clg_coep', 'coep_sem', 'Seminar Hall 2', 'Civil Block', 150, 'Compact hall for guest lectures.', AV),
venue('clg_coep', 'coep_lab', 'CSE Lab Complex', 'Computer Science Block', 200, 'Two adjoining labs used for coding rounds.', LAB),
venue('clg_coep', 'coep_quad', 'Central Quadrangle', 'Between Main & Workshop Blocks', 1200, 'Open-air venue for fests and exhibitions.', ['Stage scaffold', 'Generator hookup']),
// VIT
venue('clg_vit', 'vit_audi', 'Vishwakarma Auditorium', 'Academic Block A', 600, 'Acoustically treated auditorium.', AV),
venue('clg_vit', 'vit_sem', 'Seminar Hall B-204', 'Academic Block B', 120, 'Interactive classroom-style hall.', AV),
venue('clg_vit', 'vit_robo', 'Robotics Lab', 'Workshop Wing', 90, 'CNC, 3D printers and testing arena.', ['3D printers', 'Soldering stations', 'Testing arena']),
venue('clg_vit', 'vit_ground', 'VIT Playground', 'Bibwewadi Campus', 1500, 'Multi-sport ground with athletics track.', GROUND),
// PCCOE
venue('clg_pccoe', 'pcc_audi', 'PCCOE Auditorium', 'Main Building, Ground Floor', 700, 'Primary auditorium for convocations and summits.', AV),
venue('clg_pccoe', 'pcc_sem', 'Seminar Hall S-1', 'E&TC Block', 160, 'Used for workshops and faculty development.', AV),
venue('clg_pccoe', 'pcc_incu', 'Incubation Centre', 'Innovation Block, 2nd Floor', 80, 'Startup pitching room with pods.', ['Pitch stage', 'Whiteboard walls', 'Video conferencing']),
venue('clg_pccoe', 'pcc_lab', 'Data Science Lab', 'IT Block', 100, 'GPU-backed lab for ML sessions.', LAB),
// MIT-WPU
venue('clg_mitwpu', 'mit_dome', 'World Peace Dome Hall', 'Peace Dome, Kothrud', 1500, 'Landmark domed hall for keynote summits.', [...AV, 'Broadcast booth']),
venue('clg_mitwpu', 'mit_sem', 'Seminar Hall 3B', 'School of Engineering', 200, 'Stepped hall with dual projection.', AV),
venue('clg_mitwpu', 'mit_studio', 'Design Studio', 'School of Design', 70, 'Open studio for design sprints.', ['Pin-up walls', 'Wacom stations']),
venue('clg_mitwpu', 'mit_amph', 'Open Amphitheatre', 'Central Lawns', 1000, 'Stepped outdoor amphitheatre.', ['Stage', 'Floodlights']),
// AISSMS
venue('clg_aissms', 'ais_audi', 'AISSMS Auditorium', 'Heritage Building', 550, 'Colonial-era hall with modern retrofit.', AV),
venue('clg_aissms', 'ais_sem', 'Seminar Hall M-102', 'Mechanical Block', 140, 'Departmental seminar hall.', AV),
venue('clg_aissms', 'ais_lab', 'CAD Centre', 'Design Block', 85, 'Licensed CAD/CAM workstations.', LAB),
// JSPM
venue('clg_jspm', 'jsp_audi', 'Shahu Auditorium', 'Central Block', 650, 'Auditorium with balcony seating.', AV),
venue('clg_jspm', 'jsp_sem', 'Seminar Hall T-1', 'Tathawade Block T', 130, 'Hall for placement drives.', AV),
venue('clg_jspm', 'jsp_indoor', 'Indoor Sports Hall', 'Sports Complex', 400, 'Badminton, TT and basketball courts.', ['Wooden courts', 'Spectator gallery']),
venue('clg_jspm', 'jsp_lab', 'Coding Arena', 'IT Block, 2nd Floor', 150, 'Invigilated lab for coding contests.', LAB),
// SIT
venue('clg_sit', 'sit_conf', 'Conference Centre', 'Knowledge Village, Block C', 400, 'Convention-grade hall with breakout rooms.', [...AV, 'Simultaneous translation']),
venue('clg_sit', 'sit_sem', 'Seminar Hall L-3', 'Lavale Academic Block', 120, 'Hillside hall with natural light.', AV),
venue('clg_sit', 'sit_maker', 'Maker Space', 'Innovation Wing', 60, 'Prototyping space with fabrication tools.', ['3D printers', 'Laser cutter']),
// BVCOE
venue('clg_bvcoe', 'bv_audi', 'Bharati Auditorium', 'Dhankawadi Main Campus', 800, 'Large auditorium used for cultural nights.', AV),
venue('clg_bvcoe', 'bv_sem', 'Seminar Hall D-4', 'Engineering Block D', 150, 'Standard seminar hall.', AV),
venue('clg_bvcoe', 'bv_ground', 'Sports Complex Ground', 'Dhankawadi Campus', 2500, 'Stadium-style ground with track.', GROUND),
// Modern College
venue('clg_modern', 'mod_hall', 'Kalasadan Hall', 'J. M. Road Campus', 500, 'Performance hall with wooden stage.', AV),
venue('clg_modern', 'mod_sem', 'Seminar Room 12', 'Science Block', 110, 'Room for literary and debate sessions.', AV),
venue('clg_modern', 'mod_lawn', 'Campus Lawn', 'Behind Science Block', 600, 'Open lawn for club activities.', ['Portable stage', 'Marquee'])];


/* ---------------------------------- users ---------------------------------- */

const user = (
id: string,
name: string,
email: string,
role: Role,
collegeId: string | null,
phone: string)
: User => ({
  id,
  name,
  email,
  passwordHash: hashPassword('password123'),
  phone,
  role,
  collegeId,
  profileImage: null,
  createdAt: NOW,
  updatedAt: NOW
});

export const users: User[] = [
user('usr_admin', 'Platform Admin', 'admin@eventsync.pune', 'ADMIN', null, '+91 98200 10000'),
// Organizers
user('usr_org_rahul', 'Rahul Deshpande', 'rahul@dypcoe.ac.in', 'ORGANIZER', 'clg_dypcoe', '+91 98220 41221'),
user('usr_org_sneha', 'Sneha Kulkarni', 'sneha@coep.ac.in', 'ORGANIZER', 'clg_coep', '+91 98220 41222'),
user('usr_org_amit', 'Amit Joshi', 'amit@vit.edu', 'ORGANIZER', 'clg_vit', '+91 98220 41223'),
user('usr_org_priya', 'Priya Nene', 'priya@mitwpu.edu.in', 'ORGANIZER', 'clg_mitwpu', '+91 98220 41224'),
user('usr_org_kiran', 'Kiran Shirke', 'kiran@pccoe.org', 'ORGANIZER', 'clg_pccoe', '+91 98220 41225'),
// Students
user('usr_stu_arjun', 'Arjun Patil', 'arjun@student.dypcoe.ac.in', 'STUDENT', 'clg_dypcoe', '+91 90110 22001'),
user('usr_stu_neha', 'Neha Bhosale', 'neha@student.coep.ac.in', 'STUDENT', 'clg_coep', '+91 90110 22002'),
user('usr_stu_rohit', 'Rohit Gaikwad', 'rohit@student.vit.edu', 'STUDENT', 'clg_vit', '+91 90110 22003'),
user('usr_stu_isha', 'Isha Kale', 'isha@student.pccoe.org', 'STUDENT', 'clg_pccoe', '+91 90110 22004'),
user('usr_stu_sahil', 'Sahil Jadhav', 'sahil@student.mitwpu.edu.in', 'STUDENT', 'clg_mitwpu', '+91 90110 22005'),
user('usr_stu_tanvi', 'Tanvi Rane', 'tanvi@student.aissmscoe.com', 'STUDENT', 'clg_aissms', '+91 90110 22006'),
user('usr_stu_omkar', 'Omkar Pawar', 'omkar@student.jspmrscoe.edu.in', 'STUDENT', 'clg_jspm', '+91 90110 22007'),
user('usr_stu_zoya', 'Zoya Shaikh', 'zoya@student.sitpune.edu.in', 'STUDENT', 'clg_sit', '+91 90110 22008')];


/* ---------------------------------- events --------------------------------- */

interface EventSeed {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  organizerId: string;
  collegeId: string;
  venueId: string;
  start: string;
  end: string;
  deadline: string;
  maxCapacity: number;
  currentRegistrations: number;
  status?: Event['status'];
  rules: string;
  requirements: string;
  contactInfo: string;
}

const eventSeeds: EventSeed[] = [
{
  id: 'evt_hacknight',
  title: 'HackNight Pune 5.0 — 24 Hour Hackathon',
  description:
  'Pune’s largest overnight student hackathon returns for its fifth edition. Teams of up to four build a working prototype in 24 hours across three tracks: sustainable mobility, campus safety and Marathi-first language tooling. Mentors from local product companies rotate through the lab every two hours, and the final demos are judged live on stage.',
  category: 'HACKATHON',
  organizerId: 'usr_org_rahul',
  collegeId: 'clg_dypcoe',
  venueId: 'ven_dyp_lab',
  start: at(6, 9),
  end: at(7, 9),
  deadline: at(4, 23, 59),
  maxCapacity: 120,
  currentRegistrations: 86,
  rules: 'Teams of 2–4. Code must be written during the event. One laptop per participant. Judges’ decision is final.',
  requirements: 'Laptop with charger, college ID card, GitHub account, extension cord (recommended).',
  contactInfo: 'Rahul Deshpande · +91 98220 41221 · hacknight@dypcoe.ac.in'
},
{
  id: 'evt_mindspark',
  title: 'MindSpark Tech Fest — Opening Ceremony',
  description:
  'The opening ceremony of COEP’s flagship technical festival, featuring the robotics showcase reveal, the keynote by an alumni founder, and the release of all 21 event brackets for the week.',
  category: 'FEST',
  organizerId: 'usr_org_sneha',
  collegeId: 'clg_coep',
  venueId: 'ven_coep_audi',
  start: at(9, 10),
  end: at(9, 13),
  deadline: at(8, 18),
  maxCapacity: 700,
  currentRegistrations: 512,
  rules: 'Entry closes 15 minutes after start. Institute ID mandatory.',
  requirements: 'College ID card.',
  contactInfo: 'Sneha Kulkarni · +91 98220 41222 · mindspark@coep.ac.in'
},
{
  id: 'evt_ros_workshop',
  title: 'Hands-on ROS 2 & Autonomous Navigation Workshop',
  description:
  'A two-day practical workshop where you take a differential-drive robot from bare motors to autonomous waypoint navigation using ROS 2 Humble, SLAM Toolbox and Nav2. Each participant gets a bench kit; teams of two share a test arena slot.',
  category: 'WORKSHOP',
  organizerId: 'usr_org_amit',
  collegeId: 'clg_vit',
  venueId: 'ven_vit_robo',
  start: at(3, 10),
  end: at(3, 17),
  deadline: at(2, 20),
  maxCapacity: 90,
  currentRegistrations: 88,
  rules: 'Attendance in both sessions is compulsory for the certificate. Kits must be returned at the end.',
  requirements: 'Laptop with Ubuntu 22.04 (dual boot or VM), basic Python.',
  contactInfo: 'Amit Joshi · +91 98220 41223 · robotics@vit.edu'
},
{
  id: 'evt_placement_seminar',
  title: 'Campus Placement Readiness Seminar 2026',
  description:
  'Recruiters from four Pune product companies walk through what actually gets shortlisted: resume structure, DSA expectations, system design basics for freshers, and how internship conversion decisions are made.',
  category: 'CAREER',
  organizerId: 'usr_org_kiran',
  collegeId: 'clg_pccoe',
  venueId: 'ven_pcc_audi',
  start: at(3, 14),
  end: at(3, 17),
  deadline: at(2, 22),
  maxCapacity: 500,
  currentRegistrations: 341,
  rules: 'Pre-final and final year students prioritised. Formal dress code.',
  requirements: 'Printed resume (2 copies), notepad.',
  contactInfo: 'Kiran Shirke · +91 98220 41225 · tnp@pccoe.org'
},
{
  id: 'evt_purushottam',
  title: 'Purushottam Karandak — Inter-College Drama Finals',
  description:
  'The finals of Pune’s most storied Marathi one-act drama competition. Eight college teams perform back to back, judged on script, direction and ensemble performance.',
  category: 'CULTURAL',
  organizerId: 'usr_org_priya',
  collegeId: 'clg_mitwpu',
  venueId: 'ven_mit_amph',
  start: at(12, 17),
  end: at(12, 22),
  deadline: at(10, 20),
  maxCapacity: 900,
  currentRegistrations: 604,
  rules: 'No entry after the first performance begins. Photography without flash only.',
  requirements: 'College ID card.',
  contactInfo: 'Priya Nene · +91 98220 41224 · cultural@mitwpu.edu.in'
},
{
  id: 'evt_cricket',
  title: 'Pune Inter-College Cricket League — Semi Final',
  description:
  'DYPCOE host the second semi-final of the inter-college T20 league. Twenty overs a side, day match, with live scoring on the ground scoreboard.',
  category: 'SPORTS',
  organizerId: 'usr_org_rahul',
  collegeId: 'clg_dypcoe',
  venueId: 'ven_dyp_ground',
  start: at(5, 8, 30),
  end: at(5, 14),
  deadline: at(4, 18),
  maxCapacity: 800,
  currentRegistrations: 212,
  rules: 'Squad list to be submitted 30 minutes before toss. Spiked shoes only on turf.',
  requirements: 'Sports kit for players; ID card for spectators.',
  contactInfo: 'Rahul Deshpande · +91 98220 41221 · sports@dypcoe.ac.in'
},
{
  id: 'evt_startup_pitch',
  title: 'Startup Pitch Day — PCCOE Incubation Centre',
  description:
  'Ten shortlisted student startups pitch to a panel of Pune angel investors and incubation mentors. Each team gets six minutes and four minutes of questions; two teams receive seed grants.',
  category: 'ENTREPRENEURSHIP',
  organizerId: 'usr_org_kiran',
  collegeId: 'clg_pccoe',
  venueId: 'ven_pcc_incu',
  start: at(8, 11),
  end: at(8, 16),
  deadline: at(6, 18),
  maxCapacity: 80,
  currentRegistrations: 47,
  rules: 'Deck limited to 10 slides. Only registered founders may present.',
  requirements: 'Pitch deck as PDF, one-page financial summary.',
  contactInfo: 'Kiran Shirke · +91 98220 41225 · incubation@pccoe.org'
},
{
  id: 'evt_ai_seminar',
  title: 'Applied AI in Indian Healthcare — Guest Seminar',
  description:
  'A senior research engineer discusses deploying diagnostic models in Indian district hospitals: data scarcity, regulatory constraints, and what actually survives contact with clinical workflows.',
  category: 'SEMINAR',
  organizerId: 'usr_org_sneha',
  collegeId: 'clg_coep',
  venueId: 'ven_coep_sem',
  start: at(4, 15),
  end: at(4, 17),
  deadline: at(4, 12),
  maxCapacity: 150,
  currentRegistrations: 63,
  rules: 'Questions during the last 20 minutes only.',
  requirements: 'None.',
  contactInfo: 'Sneha Kulkarni · +91 98220 41222 · seminars@coep.ac.in'
},
{
  id: 'evt_codesprint',
  title: 'CodeSprint Pune — Competitive Programming Round 1',
  description:
  'A three-hour invigilated contest with six problems scaling from implementation to graph theory. Top 40 individuals qualify for the on-site final at JSPM.',
  category: 'COMPETITION',
  organizerId: 'usr_org_amit',
  collegeId: 'clg_vit',
  venueId: 'ven_vit_sem',
  start: at(6, 14),
  end: at(6, 17),
  deadline: at(5, 21),
  maxCapacity: 120,
  currentRegistrations: 95,
  rules: 'Individual participation. No internet access apart from language docs. Plagiarism means disqualification.',
  requirements: 'College ID card. Machines are provided.',
  contactInfo: 'Amit Joshi · +91 98220 41223 · codesprint@vit.edu'
},
{
  id: 'evt_design_sprint',
  title: 'Product Design Sprint — From Brief to Clickable Prototype',
  description:
  'A one-day design sprint run studio-style: teams take a real civic brief from Pune Municipal Corporation open data, run crazy-8s, and ship a clickable prototype by evening critique.',
  category: 'TECHNICAL',
  organizerId: 'usr_org_priya',
  collegeId: 'clg_mitwpu',
  venueId: 'ven_mit_studio',
  start: at(10, 9, 30),
  end: at(10, 18),
  deadline: at(8, 20),
  maxCapacity: 70,
  currentRegistrations: 31,
  rules: 'Teams are assigned, not chosen. Laptops shared per team of three.',
  requirements: 'Figma account, laptop.',
  contactInfo: 'Priya Nene · +91 98220 41224 · design@mitwpu.edu.in'
},
{
  id: 'evt_litfest',
  title: 'Marathi Literature & Poetry Evening',
  description:
  'An evening of readings and open-mic poetry hosted by the Modern College literary society, with a featured reading from a contemporary Pune poet.',
  category: 'CLUB_ACTIVITY',
  organizerId: 'usr_org_priya',
  collegeId: 'clg_modern',
  venueId: 'ven_mod_lawn',
  start: at(7, 17, 30),
  end: at(7, 20, 30),
  deadline: at(6, 20),
  maxCapacity: 200,
  currentRegistrations: 58,
  rules: 'Open-mic slots are first come, first served — five minutes each.',
  requirements: 'Optional: your own piece to read.',
  contactInfo: 'Priya Nene · +91 98220 41224 · litsoc@moderncollegepune.edu.in'
},
{
  id: 'evt_badminton',
  title: 'JSPM Indoor Badminton Championship',
  description:
  'Singles and doubles knockouts across two days on four wooden courts, open to all Pune colleges. Shuttles provided; bring your own racquet.',
  category: 'SPORTS',
  organizerId: 'usr_org_rahul',
  collegeId: 'clg_jspm',
  venueId: 'ven_jsp_indoor',
  start: at(6, 8),
  end: at(6, 13),
  deadline: at(5, 18),
  maxCapacity: 160,
  currentRegistrations: 74,
  rules: 'Best of three games to 21. Walkover if not present at court call.',
  requirements: 'Non-marking shoes, racquet.',
  contactInfo: 'Rahul Deshpande · +91 98220 41221 · sports@jspmrscoe.edu.in'
},
{
  id: 'evt_completed_ideathon',
  title: 'Ideathon 4.0 — Campus Sustainability',
  description:
  'A past edition of the campus sustainability ideathon, retained here as a completed event so organiser and admin reporting has historical data.',
  category: 'COMPETITION',
  organizerId: 'usr_org_rahul',
  collegeId: 'clg_dypcoe',
  venueId: 'ven_dyp_sem1',
  start: at(-14, 10),
  end: at(-14, 16),
  deadline: at(-16, 20),
  maxCapacity: 150,
  currentRegistrations: 138,
  status: 'COMPLETED',
  rules: 'Teams of three. Ten minute pitch.',
  requirements: 'Presentation deck.',
  contactInfo: 'Rahul Deshpande · +91 98220 41221'
},
{
  id: 'evt_draft_alumni',
  title: 'Alumni Founders Fireside (Draft)',
  description:
  'An unpublished draft: three DYPCOE alumni founders in conversation about building from Pune. Venue and timing are still being finalised.',
  category: 'ENTREPRENEURSHIP',
  organizerId: 'usr_org_rahul',
  collegeId: 'clg_dypcoe',
  venueId: 'ven_dyp_sem1',
  start: at(15, 16),
  end: at(15, 18, 30),
  deadline: at(14, 20),
  maxCapacity: 180,
  currentRegistrations: 0,
  status: 'DRAFT',
  rules: 'To be confirmed.',
  requirements: 'To be confirmed.',
  contactInfo: 'Rahul Deshpande · +91 98220 41221'
}];


export const events: Event[] = eventSeeds.map((s) => ({
  id: s.id,
  title: s.title,
  description: s.description,
  category: s.category,
  organizerId: s.organizerId,
  collegeId: s.collegeId,
  venueId: s.venueId,
  startDatetime: s.start,
  endDatetime: s.end,
  registrationDeadline: s.deadline,
  maxCapacity: s.maxCapacity,
  currentRegistrations: s.currentRegistrations,
  image: CATEGORY_IMAGES[s.category],
  status: s.status ?? 'PUBLISHED',
  rules: s.rules,
  requirements: s.requirements,
  contactInfo: s.contactInfo,
  createdAt: NOW,
  updatedAt: NOW
}));

/**
 * Venue bookings mirror every non-cancelled event. These are what the hard
 * conflict check reads — cancelled events release their booking, so a cancelled
 * event's venue becomes bookable again.
 *
 * NOTE: bookings for `evt_hacknight` (Innovation Lab, day+6 09:00 → day+7 09:00)
 * and `evt_codesprint` (Seminar Hall B-204, day+6 14:00–17:00) exist so that a
 * new booking attempt on those venues/times demonstrates a HARD CONFLICT.
 */
export const venueBookings: VenueBooking[] = events.
filter((e) => e.status !== 'CANCELLED' && e.status !== 'DRAFT').
map((e) => ({
  id: `bok_${e.id}`,
  venueId: e.venueId,
  eventId: e.id,
  startDatetime: e.startDatetime,
  endDatetime: e.endDatetime,
  status: 'ACTIVE' as const,
  createdAt: NOW
}));

/* ------------------------------ registrations ------------------------------ */

const reg = (userId: string, eventId: string): Registration => ({
  id: `reg_${userId}_${eventId}`,
  userId,
  eventId,
  registrationStatus: 'CONFIRMED',
  registeredAt: NOW
});

/**
 * Arjun is intentionally registered for BOTH `evt_ros_workshop`
 * (day+3 10:00–17:00) and `evt_placement_seminar` (day+3 14:00–17:00) — an
 * overlapping pair that triggers the SOFT student schedule conflict warning.
 */
export const registrations: Registration[] = [
reg('usr_stu_arjun', 'evt_ros_workshop'),
reg('usr_stu_arjun', 'evt_placement_seminar'),
reg('usr_stu_arjun', 'evt_hacknight'),
reg('usr_stu_neha', 'evt_mindspark'),
reg('usr_stu_neha', 'evt_ai_seminar'),
reg('usr_stu_rohit', 'evt_codesprint'),
reg('usr_stu_rohit', 'evt_badminton'),
reg('usr_stu_isha', 'evt_startup_pitch'),
reg('usr_stu_isha', 'evt_placement_seminar'),
reg('usr_stu_sahil', 'evt_design_sprint'),
reg('usr_stu_sahil', 'evt_purushottam'),
reg('usr_stu_tanvi', 'evt_litfest'),
reg('usr_stu_omkar', 'evt_cricket'),
reg('usr_stu_zoya', 'evt_hacknight')];


/* ------------------------------ notifications ------------------------------ */

export const notifications: Notification[] = [
{
  id: 'ntf_1',
  userId: 'usr_stu_arjun',
  type: 'SCHEDULE_WARNING',
  title: 'Schedule clash on your calendar',
  message:
  'ROS 2 & Autonomous Navigation Workshop overlaps with Campus Placement Readiness Seminar. Both registrations are active — you decide which to attend.',
  isRead: false,
  createdAt: NOW
},
{
  id: 'ntf_2',
  userId: 'usr_stu_arjun',
  type: 'REGISTRATION_CONFIRMED',
  title: 'You’re in for HackNight Pune 5.0',
  message: 'Seat confirmed at Innovation Lab, DYPCOE. Reporting time 08:30.',
  isRead: false,
  createdAt: NOW
},
{
  id: 'ntf_3',
  userId: 'usr_stu_arjun',
  type: 'REGISTRATION_CONFIRMED',
  title: 'Registration confirmed — Placement Readiness Seminar',
  message: 'Carry two printed copies of your resume. PCCOE Auditorium.',
  isRead: true,
  createdAt: NOW
},
{
  id: 'ntf_4',
  userId: 'usr_org_rahul',
  type: 'EVENT_PUBLISHED',
  title: 'HackNight Pune 5.0 is live',
  message: '86 of 120 seats already filled. Registration closes in 4 days.',
  isRead: false,
  createdAt: NOW
},
{
  id: 'ntf_5',
  userId: 'usr_admin',
  type: 'EVENT_PUBLISHED',
  title: '3 new events published this week',
  message: 'Across DYPCOE, VIT Pune and MIT-WPU. No venue conflicts recorded.',
  isRead: false,
  createdAt: NOW
}];


export const createSeedDatabase = (): Database => ({
  colleges,
  users,
  venues,
  events,
  registrations,
  venueBookings,
  notifications
});
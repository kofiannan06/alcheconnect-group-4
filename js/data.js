/**
 * Shared fictional activity data for issue #7.
 * Owner: Kofi. Prepared with Codex; content remains subject to team review.
 * Import { activities, categories, getActivityById } from "./data.js"
 * inside a page-specific JavaScript module in js/.
 *
 * Keep IDs stable: links and saved lists will use them.
 * Dates: YYYY-MM-DD. Times: HH:mm, campus local time.
 * March 2027 is the proposed fictional year for the design's March dates.
 * price: 0 means free.
 * registrationDeadline: null means no deadline has been specified.
 * preparation: [] means there are no preparation notes to display.
 * commitment: "one-off" or "weekly"; date is the next advertised occurrence.
 * beginnerFriendly: drives the beginner filter and all-experience-levels note.
 * badge: optional non-deadline card label; deadline labels use the date above.
 * recommended: an editorial sort flag, independent of personalised suggestions.
 * featured: marks the banner event; filter it out to keep the six browse cards.
 * Image paths are relative to the HTML pages at the project root.
 * Summaries match Explore; full descriptions and notes are draft content.
 */

export const activities = [
  {
    id: "pottery",
    title: "Pottery, Pause & Play",
    category: "Arts & culture",
    organiser: "Clay Collective",
    summary: "Shape something with your hands. Unwind with your people.",
    description:
      "Take a break from your screen and get your hands into clay. Join Clay Collective for a relaxed pottery session where you can try simple hand-building techniques and meet other students.",
    date: "2027-03-10",
    startTime: "16:00",
    endTime: "18:00",
    location: "Arts Studio 2",
    price: 0,
    image: "assets/images/explore/pottery-pause-play.jpg",
    imageAlt: "Students shaping clay together at a pottery workshop.",
    registrationDeadline: "2027-03-08",
    commitment: "one-off",
    beginnerFriendly: true,
    badge: null,
    recommended: false,
    featured: false,
    expectations: [
      "A friendly introduction to working with clay.",
      "Time to shape a small piece at your own pace.",
      "A relaxed space to create and connect."
    ],
    preparation: [
      "Wear clothes that can get a little messy.",
      "Check materials and access arrangements with Clay Collective before attending."
    ]
  },
  {
    id: "good-neighbour-project",
    title: "The Good Neighbour Project",
    category: "Community",
    organiser: "Campus Kindness",
    summary: "A little time, a real difference. Join our community food drive.",
    description:
      "Work alongside other students at a campus community food drive. Help organise donations and prepare food parcels while meeting people who want to make a positive contribution.",
    date: "2027-03-13",
    startTime: "09:00",
    endTime: "12:00",
    location: "Student Union",
    price: 0,
    image: "assets/images/explore/good-neighbour-project.jpg",
    imageAlt: "Students volunteering together at a community food drive.",
    registrationDeadline: null,
    commitment: "one-off",
    beginnerFriendly: true,
    badge: "Beginner friendly",
    recommended: false,
    featured: false,
    expectations: [
      "An introduction to the food drive and volunteer roles.",
      "Teamwork while sorting donations and preparing parcels.",
      "A chance to connect with fellow student volunteers."
    ],
    preparation: [
      "Wear comfortable clothes and closed shoes.",
      "Bring drinking water and check access arrangements with Campus Kindness."
    ]
  },
  {
    id: "build-for-better-hackathon",
    title: "Build for Better Hackathon",
    category: "Technology",
    organiser: "Future Lab",
    summary: "Big ideas welcome. Coding experience? Totally optional.",
    description:
      "Bring an idea for making student life better and develop it with a team. Contribute through research, design, planning, or coding, then share what your team has explored.",
    date: "2027-03-20",
    startTime: "10:00",
    endTime: "18:00",
    location: "Innovation Hub",
    price: 0,
    image: "assets/images/explore/build-for-better-hackathon.jpg",
    imageAlt: "Students collaborating on a technology project at a hackathon.",
    registrationDeadline: null,
    commitment: "one-off",
    beginnerFriendly: true,
    badge: "Recommended",
    recommended: true,
    featured: false,
    expectations: [
      "Team brainstorming around a student-life challenge.",
      "Time to develop a concept or simple prototype.",
      "A short opportunity to share ideas with other teams."
    ],
    preparation: [
      "Bring a laptop and charger if you have them.",
      "Ask Future Lab about equipment and access arrangements if you need support."
    ]
  },
  {
    id: "sunrise-social-run",
    title: "Sunrise Social Run",
    category: "Sports & wellbeing",
    organiser: "The Movement Club",
    summary: "An easy-paced 3K, fresh air and a well-earned coffee after.",
    description:
      "Start the day with an easy-paced three-kilometre social run. Meet other students, enjoy some fresh air, and take time to chat after the run. All experience levels are welcome.",
    date: "2027-03-11",
    startTime: "07:00",
    endTime: "08:00",
    location: "North Gate",
    price: 0,
    image: "assets/images/explore/sunrise-social-run.jpg",
    imageAlt: "Students enjoying a morning run together outdoors.",
    registrationDeadline: null,
    commitment: "one-off",
    beginnerFriendly: true,
    badge: "All levels welcome",
    recommended: false,
    featured: false,
    expectations: [
      "A group welcome and warm-up.",
      "An easy-paced three-kilometre run.",
      "Time to meet other participants afterwards."
    ],
    preparation: [
      "Wear suitable running shoes and comfortable clothing.",
      "Bring water and ask The Movement Club about route accessibility."
    ]
  },
  {
    id: "open-mic-open-minds",
    title: "Open Mic, Open Minds",
    category: "Arts & culture",
    organiser: "The Sound Society",
    summary: "Your first stage, or your favourite seat. Come as you are.",
    description:
      "Join an evening of student music, poetry, and spoken word. Share a performance or come along to listen and support others in a welcoming, informal setting.",
    date: "2027-03-12",
    startTime: "18:00",
    endTime: "20:00",
    location: "The Common Room",
    price: 0,
    image: "assets/images/explore/open-mic-open-minds.jpg",
    imageAlt: "A student performing with a guitar at an open mic event.",
    registrationDeadline: "2027-03-09",
    commitment: "one-off",
    beginnerFriendly: true,
    badge: null,
    recommended: false,
    featured: false,
    expectations: [
      "Student performances across music, poetry, and spoken word.",
      "An opportunity to perform or enjoy the audience experience.",
      "A supportive space to meet other creative students."
    ],
    preparation: [
      "If you want to perform, check slot availability and equipment arrangements with The Sound Society."
    ]
  },
  {
    id: "grow-together-saturdays",
    title: "Grow Together Saturdays",
    category: "Community",
    organiser: "Green Campus",
    summary: "Plant a little, learn a little. Help our campus garden thrive.",
    description:
      "Spend a relaxed morning helping care for the campus garden. Join other students for practical gardening tasks and learn simple ways to support a greener campus.",
    date: "2027-03-13",
    startTime: "10:00",
    endTime: "12:00",
    location: "Campus Garden",
    price: 0,
    image: "assets/images/explore/grow-together-saturdays.jpg",
    imageAlt: "Students working together in a campus garden.",
    registrationDeadline: null,
    commitment: "weekly",
    beginnerFriendly: true,
    badge: "Make an impact",
    recommended: false,
    featured: false,
    expectations: [
      "An introduction to the campus garden.",
      "Practical planting and garden-care activities.",
      "A chance to learn and volunteer with other students."
    ],
    preparation: [
      "Wear clothes and closed shoes suitable for gardening.",
      "Bring water and ask Green Campus about tools and accessible tasks."
    ]
  },
  {
    id: "campus-after-hours",
    title: "Campus After Hours",
    category: "Community",
    organiser: "Campus Life",
    summary:
      "Campus After Hours brings music, makers and good company together. Your Friday plans, sorted.",
    description:
      "Spend a relaxed Friday evening in The Courtyard with student music, creative makers, and good company. Come with friends or meet someone new while enjoying an informal campus social.",
    date: "2027-03-12",
    startTime: "17:00",
    endTime: "21:00",
    location: "The Courtyard",
    price: 0,
    image: "assets/images/explore/campus-after-hours.jpg",
    imageAlt:
      "Students relaxing and chatting on the campus lawn under string lights at Campus After Hours.",
    registrationDeadline: null,
    commitment: "one-off",
    beginnerFriendly: true,
    badge: null,
    recommended: false,
    featured: true,
    expectations: [
      "Student music and creative makers.",
      "Time to relax and meet other students.",
      "An informal outdoor campus social."
    ],
    preparation: [
      "Dress comfortably for an outdoor evening.",
      "Check access arrangements with Campus Life before attending."
    ]
  }
];

// Build category options from the data so the list stays consistent.
export const categories = [
  ...new Set(activities.map((activity) => activity.category))
];

// Returns undefined when an ID is missing or unknown.
export function getActivityById(id) {
  return activities.find((activity) => activity.id === id);
}

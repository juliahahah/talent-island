// All words shown on the site live here, for both the 3D view and the text view.
export const ROWS = {
  learn: { verb: 'I learn', trait: 'Fast learner' },
  build: { verb: 'I build', trait: 'Problem solver' },
  share: { verb: 'I share', trait: 'Brave speaker' },
};
export const CHAPTERS = [
  { id: 'before', island: 'tw', title: 'Taiwan: one talent', hint: 'Tap a building to see my story', fly: 'Fly to the U.S.',
    stops: [
      { id: 'school', at: 'school', row: 'learn', label: 'School', title: 'AI Innovation, NYCU', sub: "Master's student",
        text: ['My research helps AI understand videos.', 'In college, I got first place in my class.'], big: '1st', bigNote: 'of 49 students' },
      { id: 'chatbot', at: 'chatbot', row: 'build', label: 'LINE chatbot', title: 'AWS Educate', sub: 'Campus Ambassador',
        text: ['My team made a LINE chatbot. I built the AI part.', 'You ask for a café, and it finds a real one.'] },
      { id: 'judge', at: 'judge', row: 'build', label: 'AI judge', title: 'Foxconn', sub: 'AI Engineer Intern',
        text: ['I designed a tool that scores AI answers.'], img: 'img/award.jpg', alt: 'Julia speaking next to a first place award from Foxconn', big: '1st place', bigNote: 'with my team' },
      { id: 'bell', at: 'bell', row: 'build', label: 'Alert tower', title: 'UC Capital', sub: 'Assistant Engineer',
        text: ['I built a tool that watches our systems.', 'When a system breaks, the team gets a message.'], img: 'img/uc.jpg', alt: 'Julia and the UC Capital team at an event' },
      { id: 'stage', at: 'stage', row: 'share', label: 'Stage', title: 'My AI paper in Denver', sub: 'AI workshop, USA',
        text: ['I showed my AI paper and explained it in English.'], img: 'img/denver.jpg', alt: 'Julia standing next to a research poster in Denver' },
    ] },
  { id: 'us', island: 'us', title: 'My year in the U.S.', hint: 'Tap each step of my plan', fly: 'Fly back to Taiwan',
    stops: [
      { id: 'understand', at: 'house', row: 'learn', label: 'Understand', title: 'Understand', sub: 'Step 1',
        text: ['I ask the staff, "What is hard for you?"', 'Then I make a clear list.'], get: 'Learn to listen' },
      { id: 'make', at: 'lab', row: 'build', label: 'Design and build', title: 'Design and build', sub: 'Step 2',
        text: ['I write a plan and build the first version.'], get: 'Learn to build for real users' },
      { id: 'launch', at: 'rocket', row: 'share', label: 'Test and launch', title: 'Test and launch', sub: 'Step 3',
        text: ['I test it with the staff and fix the problems.', 'Then they can use it every day.'], get: 'Learn to work as a team' },
    ] },
  { id: 'after', island: 'tw', title: 'Taiwan: many talents', hint: 'Tap to see what I bring back', fly: 'Start again',
    stops: [
      { id: 'job', at: 'school', row: 'learn', label: 'Short term', title: 'AI job in Taiwan', sub: 'Short term',
        text: ['I find an AI job in Taiwan.'], get: 'Make 1 AI workshop and share my vlogs' },
      { id: 'teach', at: 'judge', row: 'build', label: 'Mid term', title: 'AI engineer', sub: 'Mid term',
        text: ['I learn what companies need.'], get: 'Teach 100 people in my workshops' },
      { id: 'team', at: 'stage', row: 'share', label: 'Long term', title: 'My own AI team', sub: 'Long term',
        text: ['I want to lead my own AI team.'], get: 'Help 1 travel company use AI every day' },
    ] },
];

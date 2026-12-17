export interface Quote {
  text: string;
  author: string;
}

export const MOTIVATIONAL_QUOTES: Quote[] = [
  { text: "The body achieves what the mind believes.", author: "Napoleon Hill" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "No citizen has a right to be an amateur in the matter of physical training.", author: "Socrates" },
  { text: "Continuous effort—not strength or intelligence—is the key to unlocking our potential.", author: "Winston Churchill" },
  { text: "You don't have to be extreme, just consistent.", author: "Unknown" },
  { text: "Today's pain is tomorrow's victory. Keep pushing forward.", author: "Arnold Schwarzenegger" },
  { text: "Discipline is doing what needs to be done, even if you don't want to.", author: "Unknown" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "Energy flows where attention goes.", author: "Tony Robbins" },
  { text: "The hard days are what make you stronger.", author: "Aly Raisman" },
];

export function getDailyQuote(): Quote {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24
  );
  return MOTIVATIONAL_QUOTES[dayOfYear % MOTIVATIONAL_QUOTES.length];
}

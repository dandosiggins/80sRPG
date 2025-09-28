export const tropeDescriptions = {
  jock: {
    name: "The Jock",
    description: "Strong and athletic, but not always the brightest. Excels in physical confrontations but struggles with supernatural threats.",
    traits: ["High Health", "Strong Attacks", "Poor Sanity Recovery", "Brave but Reckless"],
    quote: "I can handle anything that comes at me!"
  },
  virgin: {
    name: "The Virgin", 
    description: "Pure of heart and mind. Vulnerable to psychological horror but effective against supernatural entities.",
    traits: ["Low Health", "High Supernatural Resistance", "Panic Easily", "Pure Heart Advantage"],
    quote: "There has to be some good left in this world..."
  },
  party_girl: {
    name: "The Party Girl",
    description: "Fun-loving and social. Good at avoiding danger through charm and agility, but struggles when alone.",
    traits: ["High Agility", "Social Skills", "Isolation Weakness", "Distraction Master"],
    quote: "This party is getting way too intense!"
  },
  nerd: {
    name: "The Nerd", 
    description: "Highly intelligent and analytical. Can rationalize fears and exploit enemy weaknesses, but physically weak.",
    traits: ["High Intelligence", "Enemy Analysis", "Low Physical Stats", "Logic Over Fear"],
    quote: "According to my research, this phenomenon is..."
  },
  final_girl: {
    name: "The Final Girl",
    description: "The ultimate survivor. Balanced stats with high sanity resistance and the ability to overcome any threat.",
    traits: ["Balanced Stats", "High Sanity", "Survival Instinct", "Leadership Skills"],
    quote: "I will not let anyone else die on my watch."
  }
};

export const appearanceOptions = {
  skinTones: [
    "#FDBCB4", // Light
    "#F1C27D", // Medium light
    "#E0AC69", // Medium
    "#C68642", // Medium dark
    "#8D5524"  // Dark
  ],
  hairColors: [
    "#2C1B18", // Black
    "#5D4037", // Dark brown
    "#8D6E63", // Light brown
    "#FFB74D", // Blonde
    "#F44336", // Red
    "#9C27B0"  // Fantasy purple
  ],
  hairStyles: {
    male: [
      "Short & Neat", "Messy", "Mullet", "Punk Spike", 
      "Feathered", "Afro", "Long & Wild", "Buzzcut"
    ],
    female: [
      "Big Hair", "Feathered Bangs", "Curly Perm", "Straight & Long",
      "Punk Mohawk", "Side Ponytail", "Crimped", "Bob Cut"
    ]
  },
  outfits: [
    "Preppy (Polo & Khakis)",
    "Athletic (Track Suit)", 
    "Punk (Leather Jacket)",
    "Nerd (Sweater Vest)",
    "Goth (All Black)",
    "New Wave (Neon Colors)",
    "Casual (Jeans & T-shirt)"
  ]
};

export const chapterPosters = {
  slasher_camp: {
    title: "CAMP CRYSTAL LAKE",
    tagline: "Some vacations are killer...",
    rating: "R",
    features: ["Jason's Revenge", "Campfire Screams", "No Escape"]
  },
  haunted_house: {
    title: "THE AMITYVILLE HOUSE", 
    tagline: "They're here...",
    rating: "R",
    features: ["Supernatural Terror", "Family Nightmare", "Based on True Events"]
  },
  alien_invasion: {
    title: "THEY LIVE AMONG US",
    tagline: "Trust no one...",
    rating: "R", 
    features: ["Alien Conspiracy", "Body Snatchers", "The Truth is Out There"]
  },
  zombie_outbreak: {
    title: "DAWN OF THE DEAD",
    tagline: "When there's no more room in hell...",
    rating: "R",
    features: ["Zombie Apocalypse", "Mall Madness", "Survival Horror"]
  }
};

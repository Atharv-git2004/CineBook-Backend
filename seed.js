const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const QRCode = require("qrcode");

const User = require("./models/User");
const Movie = require("./models/Movie");
const Theater = require("./models/Theater");
const Show = require("./models/Show");
const Review = require("./models/Review");
const Booking = require("./models/Booking");

dotenv.config({ path: path.join(__dirname, ".env") });

const DAYS_AHEAD = 180; // 6 full months of continuous daily shows

const avatarUrl = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=e50914&color=fff&size=200&bold=true`;

const ytBanner = (id) => `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
const ytWatch = (id) => `https://www.youtube.com/watch?v=${id}`;

const formatDate = (daysFromToday) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const usersData = [
  { name: "CineBook Admin", email: "admin@cinebook.com", password: "Admin@123", role: "admin" },
  { name: "PVR Cinemas Manager", email: "pvr@cinebook.com", password: "Theater@123", role: "theater" },
  { name: "Cinepolis Partner", email: "cinepolis@cinebook.com", password: "Theater@123", role: "theater" },
  { name: "Aries Plex Manager", email: "aries@cinebook.com", password: "Theater@123", role: "theater" },
  { name: "Arjun Menon", email: "arjun@cinebook.com", password: "User@123", role: "user" },
  { name: "Meera Nair", email: "meera@cinebook.com", password: "User@123", role: "user" },
  { name: "Rahul Verma", email: "rahul@cinebook.com", password: "User@123", role: "user" },
  { name: "Ananya Iyer", email: "ananya@cinebook.com", password: "User@123", role: "user" },
  { name: "Vikram Rao", email: "vikram@cinebook.com", password: "User@123", role: "user" },
  { name: "Sneha Kapoor", email: "sneha@cinebook.com", password: "User@123", role: "user" },
  { name: "Karthik Krishnan", email: "karthik@cinebook.com", password: "User@123", role: "user" },
  { name: "Divya Sharma", email: "divya@cinebook.com", password: "User@123", role: "user" },
];

const moviesData = [
  // ================= NEW & TRENDING MALAYALAM MOVIES =================
  {
    title: "Athimanoharam",
    description:
      "A sweeping Malayalam drama directed by Tharun Moorthy featuring Mohanlal, exploring love, memory, and quiet resilience through unforgettable performances and soulful music by Jakes Bejoy.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/1/14/Athimanoharam_Movie_Official_Poster.jpg",
    ytId: "OE0tIlx6smE",
    genre: ["Drama", "Romance"],
    language: "Malayalam",
    duration: 152,
    releaseDate: new Date("2026-12-18"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Mohanlal", roleName: "Lead", image: avatarUrl("Mohanlal") },
      { name: "Meera Jasmine", roleName: "Lead", image: avatarUrl("Meera Jasmine") },
      { name: "Tharun Moorthy", roleName: "Director", image: avatarUrl("Tharun Moorthy") },
    ],
  },
  {
    title: "L2: Empuraan",
    description:
      "The grand sequel to Lucifer follows Stephen Nedumpally as he navigates a high-stakes global power struggle spanning continents, alliances, and hidden empires.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/3/35/L2_-_Empuraan_poster.jpg",
    ytId: "PGqltBCo6cU",
    genre: ["Action", "Thriller", "Drama"],
    language: "Malayalam",
    duration: 179,
    releaseDate: new Date("2025-03-27"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Mohanlal", roleName: "Khureshi-Ab'raam / Stephen", image: avatarUrl("Mohanlal") },
      { name: "Prithviraj Sukumaran", roleName: "Zayed Masood", image: avatarUrl("Prithviraj Sukumaran") },
      { name: "Manju Warrier", roleName: "Priyadarshini Ramdas", image: avatarUrl("Manju Warrier") },
      { name: "Tovino Thomas", roleName: "Jathin Ramdas", image: avatarUrl("Tovino Thomas") },
    ],
  },
  {
    title: "Thudarum",
    description:
      "A humble taxi driver's cherished bond with his vintage black Ambassador car leads him into an unexpectedly tense and deeply emotional journey across the hills of Kerala.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/7/76/Thudarum_film.jpg",
    ytId: "V10Uu1WEqac",
    genre: ["Drama", "Thriller"],
    language: "Malayalam",
    duration: 164,
    releaseDate: new Date("2025-04-25"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Mohanlal", roleName: "Shanmugham (Benz)", image: avatarUrl("Mohanlal") },
      { name: "Shobana", roleName: "Lalitha", image: avatarUrl("Shobana") },
      { name: "Prakash Varma", roleName: "George Mathan", image: avatarUrl("Prakash Varma") },
    ],
  },
  {
    title: "Lokah Chapter 1: Chandra",
    description:
      "A visually dazzling Malayalam fantasy-action saga following Chandra, whose extraordinary past collides with a neon-lit modern city full of hidden legends and ancient powers.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/4/42/Lokah_Chapter_1_Chandra_Poster.jpg",
    ytId: "64XHtNWTB5o",
    genre: ["Sci-Fi", "Action", "Thriller"],
    language: "Malayalam",
    duration: 151,
    releaseDate: new Date("2025-08-28"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Kalyani Priyadarshan", roleName: "Chandra", image: avatarUrl("Kalyani Priyadarshan") },
      { name: "Naslen", roleName: "Sunny", image: avatarUrl("Naslen") },
      { name: "Sandy", roleName: "Inspector Nachiyappa", image: avatarUrl("Sandy") },
    ],
  },
  {
    title: "Alappuzha Gymkhana",
    description:
      "After failing their college entrance exams, a carefree group of friends join a local boxing club in Alappuzha chasing grace marks — only to discover true grit and brotherhood.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/5/50/Alappuzha_Gymkhana.jpg",
    ytId: "acCVmR5RrN0",
    genre: ["Comedy", "Drama", "Action"],
    language: "Malayalam",
    duration: 138,
    releaseDate: new Date("2025-04-10"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Naslen", roleName: "Jojo Johnson", image: avatarUrl("Naslen") },
      { name: "Lukman Avaran", roleName: "Antony Joshua", image: avatarUrl("Lukman Avaran") },
      { name: "Ganapathi", roleName: "Deepak Panicker", image: avatarUrl("Ganapathi") },
    ],
  },
  {
    title: "Marco",
    description:
      "A ruthless, stylized action thriller centering on Marco, the adopted son of a gold-smuggling empire, as he unleashes vengeance across a brutal underworld.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/b/b3/Marco_Malayalam_film.jpg",
    ytId: "iqc9C7DtDOE",
    genre: ["Action", "Thriller"],
    language: "Malayalam",
    duration: 145,
    releaseDate: new Date("2024-12-20"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Unni Mukundan", roleName: "Marco", image: avatarUrl("Unni Mukundan") },
      { name: "Siddique", roleName: "George Peter", image: avatarUrl("Siddique") },
      { name: "Jagadish", roleName: "Tony Isaac", image: avatarUrl("Jagadish") },
    ],
  },
  {
    title: "A.R.M",
    description:
      "Set across three generations in Northern Kerala, three distinct heroes played by Tovino Thomas battle to protect the most precious treasure of their land.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/b/b3/Ajayante_Randam_Moshanam.jpg",
    ytId: "rFgS10V8908",
    genre: ["Action", "Drama"],
    language: "Malayalam",
    duration: 144,
    releaseDate: new Date("2024-09-12"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Tovino Thomas", roleName: "Maniyan / Kunjikelu / Ajayan", image: avatarUrl("Tovino Thomas") },
      { name: "Krithi Shetty", roleName: "Lakshmi", image: avatarUrl("Krithi Shetty") },
      { name: "Basil Joseph", roleName: "K.P. Suresh", image: avatarUrl("Basil Joseph") },
    ],
  },
  {
    title: "Kishkindha Kaandam",
    description:
      "Strange incidents unfold in a quiet monkey-inhabited forest village, pulling a newlywed couple and a retired forest officer into an unforgettable psychological mystery.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/1/19/Kishkindha_Kaandam.jpeg",
    ytId: "6jR7lL-o7js",
    genre: ["Thriller", "Drama"],
    language: "Malayalam",
    duration: 133,
    releaseDate: new Date("2024-09-12"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Asif Ali", roleName: "Ajayan", image: avatarUrl("Asif Ali") },
      { name: "Aparna Balamurali", roleName: "Aparna", image: avatarUrl("Aparna Balamurali") },
      { name: "Vijayaraghavan", roleName: "Appu Pillai", image: avatarUrl("Vijayaraghavan") },
    ],
  },
  {
    title: "Manjummel Boys",
    description:
      "Inspired by a true story, a group of close friends from Kochi embark on a road trip to Kodaikanal where a harrowing accident inside Guna Caves tests the limits of friendship.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/9/99/Manjummel_Boys_poster.jpg",
    ytId: "id848Ww1YLo",
    genre: ["Thriller", "Drama"],
    language: "Malayalam",
    duration: 135,
    releaseDate: new Date("2024-02-22"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Soubin Shahir", roleName: "Kuttan", image: avatarUrl("Soubin Shahir") },
      { name: "Sreenath Bhasi", roleName: "Subhash", image: avatarUrl("Sreenath Bhasi") },
      { name: "Balu Varghese", roleName: "Sixen", image: avatarUrl("Balu Varghese") },
    ],
  },
  {
    title: "Bramayugam",
    description:
      "A haunting monochrome folk-horror thriller set in 17th-century Malabar, where a wandering folk singer stumbles into a decayed mansion ruled by a sinister patriarch.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/0/09/Bramayugam_poster.jpg",
    ytId: "55pzldrBRJM",
    genre: ["Horror", "Thriller"],
    language: "Malayalam",
    duration: 139,
    releaseDate: new Date("2024-02-15"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Mammootty", roleName: "Kodumon Potti", image: avatarUrl("Mammootty") },
      { name: "Arjun Ashokan", roleName: "Thevan", image: avatarUrl("Arjun Ashokan") },
      { name: "Sidharth Bharathan", roleName: "Cook", image: avatarUrl("Sidharth Bharathan") },
    ],
  },
  {
    title: "Sookshmadarshini",
    description:
      "A sharp, observant homemaker grows suspicious of her charming new neighbor, setting off a witty and razor-sharp suburban mystery packed with twists.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/7/71/Sookshmadarshini.jpg",
    ytId: "IrkfzvO9LkE",
    genre: ["Thriller", "Comedy"],
    language: "Malayalam",
    duration: 142,
    releaseDate: new Date("2024-11-22"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Nazriya Nazim", roleName: "Priyadarshini", image: avatarUrl("Nazriya Nazim") },
      { name: "Basil Joseph", roleName: "Manuel", image: avatarUrl("Basil Joseph") },
      { name: "Deepak Parambol", roleName: "Antony", image: avatarUrl("Deepak Parambol") },
    ],
  },
  {
    title: "Rifle Club",
    description:
      "A historic hunting club in the Western Ghats becomes a battleground when a ruthless arms dealer arrives seeking revenge against the club's eccentric sharpshooters.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/c/cd/Rifle_Club_Poster.jpg",
    ytId: "_HacZSM24mA",
    genre: ["Action", "Comedy", "Thriller"],
    language: "Malayalam",
    duration: 113,
    releaseDate: new Date("2024-12-19"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Dileesh Pothan", roleName: "Secretary Avaran", image: avatarUrl("Dileesh Pothan") },
      { name: "Anurag Kashyap", roleName: "Dayanand Bare", image: avatarUrl("Anurag Kashyap") },
      { name: "Hanumankind", roleName: "Bheera", image: avatarUrl("Hanumankind") },
    ],
  },
  {
    title: "Rekhachithram",
    description:
      "A suspended police officer reopens a decades-old disappearance tied to a classic Malayalam film shoot, unraveling an atmospheric mystery spanning forty years.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/b/bc/Rekhachithram_poster.jpg",
    ytId: "_g4sWAFR3GE",
    genre: ["Thriller", "Drama"],
    language: "Malayalam",
    duration: 139,
    releaseDate: new Date("2025-01-09"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Asif Ali", roleName: "CI Vivek Gopinath", image: avatarUrl("Asif Ali") },
      { name: "Anaswara Rajan", roleName: "Rekha Pathrose", image: avatarUrl("Anaswara Rajan") },
      { name: "Manoj K. Jayan", roleName: "Vincent", image: avatarUrl("Manoj K Jayan") },
    ],
  },
  {
    title: "Hridayapoorvam",
    description:
      "A warm, heartwarming family drama from director Sathyan Anthikad and Mohanlal celebrating human connection, second chances, and gentle humor.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/1/1d/Hridayapoorvam_Poster.jpg",
    ytId: "B4-Xhaajyok",
    genre: ["Drama", "Comedy", "Romance"],
    language: "Malayalam",
    duration: 151,
    releaseDate: new Date("2025-08-28"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Mohanlal", roleName: "Sandeep Balakrishnan", image: avatarUrl("Mohanlal") },
      { name: "Malavika Mohanan", roleName: "Haritha", image: avatarUrl("Malavika Mohanan") },
      { name: "Sangeeth Prathap", roleName: "Jerry", image: avatarUrl("Sangeeth Prathap") },
    ],
  },
  {
    title: "Officer on Duty",
    description:
      "A fierce, demoted police officer investigating a counterfeit gold chain uncovers a chilling web of crimes that hits painfully close to home.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/8/86/Officer_on_Duty.jpg",
    ytId: "ddbvbH5ff5U",
    genre: ["Action", "Thriller"],
    language: "Malayalam",
    duration: 134,
    releaseDate: new Date("2025-02-20"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Kunchacko Boban", roleName: "CI Harishankar", image: avatarUrl("Kunchacko Boban") },
      { name: "Priyamani", roleName: "Geetha", image: avatarUrl("Priyamani") },
      { name: "Jagadish", roleName: "Chandrababu", image: avatarUrl("Jagadish") },
    ],
  },
  {
    title: "Ponman",
    description:
      "A resourceful gold dealer finds himself trapped in a high-pressure coastal wedding drama where pride, family debt, and survival collide over a single night.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/6/61/Ponman_poster.jpg",
    ytId: "3aohQs8a-lE",
    genre: ["Drama", "Comedy", "Thriller"],
    language: "Malayalam",
    duration: 125,
    releaseDate: new Date("2025-01-30"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Basil Joseph", roleName: "P. P. Ajesh", image: avatarUrl("Basil Joseph") },
      { name: "Sajin Gopu", roleName: "Mariano", image: avatarUrl("Sajin Gopu") },
      { name: "Lijomol Jose", roleName: "Steffy", image: avatarUrl("Lijomol Jose") },
    ],
  },
  {
    title: "Bazooka",
    description:
      "A stylish game-thriller pitting a sharp police officer and a mysterious forensic genius against a cunning heist mastermind whose moves follow video-game rules.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/a/a9/Bazooka_poster.jpeg",
    ytId: "LkKChCQnjB4",
    genre: ["Action", "Thriller"],
    language: "Malayalam",
    duration: 151,
    releaseDate: new Date("2025-04-10"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Mammootty", roleName: "John Caesar", image: avatarUrl("Mammootty") },
      { name: "Gautham Vasudev Menon", roleName: "ACP Benjamin Joshua", image: avatarUrl("Gautham Menon") },
      { name: "Neeta Pillai", roleName: "Anjali", image: avatarUrl("Neeta Pillai") },
    ],
  },
  {
    title: "Bougainvillea",
    description:
      "An atmospheric Amal Neerad psychological thriller where a couple's serene life in Kottayam fractures amid a series of mysterious tourist disappearances.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/6/66/Bougainvillea_Malayalam_Movie_Poster.jpg",
    ytId: "UVb6QOKy0bI",
    genre: ["Thriller", "Drama"],
    language: "Malayalam",
    duration: 144,
    releaseDate: new Date("2024-10-17"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Kunchacko Boban", roleName: "Dr. Royce Thomas", image: avatarUrl("Kunchacko Boban") },
      { name: "Jyothirmayi", roleName: "Reethu", image: avatarUrl("Jyothirmayi") },
      { name: "Fahadh Faasil", roleName: "ACP David Koshy", image: avatarUrl("Fahadh Faasil") },
    ],
  },
  {
    title: "Aavesham",
    description:
      "Three teenagers arrive in Bengaluru for college, get caught in a campus brawl, and enlist the help of an eccentric local gangster named Ranga — sparking pure chaos and laughter.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/d/d1/Aavesham.jpg",
    ytId: "e78ThRDGUTs",
    genre: ["Action", "Comedy"],
    language: "Malayalam",
    duration: 158,
    releaseDate: new Date("2024-04-11"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Fahadh Faasil", roleName: "Ranga", image: avatarUrl("Fahadh Faasil") },
      { name: "Hipzster", roleName: "Aju", image: avatarUrl("Hipzster") },
      { name: "Sajin Gopu", roleName: "Amban", image: avatarUrl("Sajin Gopu") },
    ],
  },
  {
    title: "Premalu",
    description:
      "Sachin travels to Hyderabad chasing new opportunities and unexpectedly meets Reenu, leading to a warm, witty romantic comedy filled with friendship and heart.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/c/c5/Premalu_film_poster.jpg",
    ytId: "quIk4ofzIao",
    genre: ["Romance", "Comedy"],
    language: "Malayalam",
    duration: 156,
    releaseDate: new Date("2024-02-09"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Naslen", roleName: "Sachin Santhosh", image: avatarUrl("Naslen") },
      { name: "Mamitha Baiju", roleName: "Reenu Roy", image: avatarUrl("Mamitha Baiju") },
      { name: "Sangeeth Prathap", roleName: "Amal Davis", image: avatarUrl("Sangeeth Prathap") },
    ],
  },

  // ================= PAN-INDIAN BLOCKBUSTERS =================
  {
    title: "Pushpa 2: The Rule",
    description:
      "Pushpa Raj returns bigger and fiercer as his red sandalwood empire expands internationally, colliding with formidable rivals determined to dismantle his reign.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/1/11/Pushpa_2-_The_Rule.jpg",
    ytId: "g3JUbgOHgdw",
    genre: ["Action", "Drama", "Thriller"],
    language: "Telugu",
    duration: 200,
    releaseDate: new Date("2024-12-05"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Allu Arjun", roleName: "Pushpa Raj", image: avatarUrl("Allu Arjun") },
      { name: "Rashmika Mandanna", roleName: "Srivalli", image: avatarUrl("Rashmika Mandanna") },
      { name: "Fahadh Faasil", roleName: "Bhanwar Singh Shekhawat", image: avatarUrl("Fahadh Faasil") },
    ],
  },
  {
    title: "Kalki 2898 AD",
    description:
      "In a dystopian future ruled by a tyrant, an unlikely bounty hunter and ancient immortals cross paths to protect a child destined to reshape humanity's fate.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/4/4c/Kalki_2898_AD.jpg",
    ytId: "TkBP_z9rqiA",
    genre: ["Sci-Fi", "Action"],
    language: "Telugu",
    duration: 181,
    releaseDate: new Date("2024-06-27"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Prabhas", roleName: "Bhairava", image: avatarUrl("Prabhas") },
      { name: "Amitabh Bachchan", roleName: "Ashwatthama", image: avatarUrl("Amitabh Bachchan") },
      { name: "Kamal Haasan", roleName: "Supreme Yaskin", image: avatarUrl("Kamal Haasan") },
      { name: "Deepika Padukone", roleName: "SUM-80", image: avatarUrl("Deepika Padukone") },
    ],
  },
  {
    title: "RRR",
    description:
      "A fearless revolutionary and an officer in the British force, once deep friends, join forces and chart an inspirational path of freedom against despotic rulers in 1920s India.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg",
    ytId: "NgBoMJy386M",
    genre: ["Action", "Drama"],
    language: "Telugu",
    duration: 187,
    releaseDate: new Date("2022-03-25"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "N. T. Rama Rao Jr.", roleName: "Komaram Bheem", image: avatarUrl("NTR Jr") },
      { name: "Ram Charan", roleName: "Alluri Sitarama Raju", image: avatarUrl("Ram Charan") },
      { name: "Alia Bhatt", roleName: "Sita", image: avatarUrl("Alia Bhatt") },
    ],
  },
  {
    title: "Vikram",
    description:
      "A high-octane action thriller where a special investigator uncovers serial killings linked to a dangerous drug syndicate and masked vigilantes.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/9/93/Vikram_2022_poster.jpg",
    ytId: "OKBMCL-frPU",
    genre: ["Action", "Thriller"],
    language: "Tamil",
    duration: 175,
    releaseDate: new Date("2022-06-03"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Kamal Haasan", roleName: "Karnan / Vikram", image: avatarUrl("Kamal Haasan") },
      { name: "Vijay Sethupathi", roleName: "Santhanam", image: avatarUrl("Vijay Sethupathi") },
      { name: "Fahadh Faasil", roleName: "Amar", image: avatarUrl("Fahadh Faasil") },
    ],
  },
  {
    title: "Jawan",
    description:
      "A man driven by a personal vendetta sets out to rectify the wrongs in society while confronting a ruthless arms dealer in an explosive action drama.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/3/39/Jawan_film_poster.jpg",
    ytId: "MWOlnZSnXJo",
    genre: ["Action", "Thriller"],
    language: "Hindi",
    duration: 169,
    releaseDate: new Date("2023-09-07"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Shah Rukh Khan", roleName: "Vikram Rathore / Azad", image: avatarUrl("Shah Rukh Khan") },
      { name: "Nayanthara", roleName: "Narmada Rai", image: avatarUrl("Nayanthara") },
      { name: "Vijay Sethupathi", roleName: "Kaalie Gaikwad", image: avatarUrl("Vijay Sethupathi") },
    ],
  },

  // ================= HOLLYWOOD & WORLD CINEMA =================
  {
    title: "F1: The Movie",
    description:
      "A veteran Formula 1 driver comes out of retirement to mentor a fiery young prodigy and save a struggling team on the world's fastest racing circuits.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/3/38/F1_%282025_film%29.png",
    ytId: "8yh9BPUBbbQ",
    genre: ["Action", "Drama"],
    language: "English",
    duration: 155,
    releaseDate: new Date("2025-06-27"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Brad Pitt", roleName: "Sonny Hayes", image: avatarUrl("Brad Pitt") },
      { name: "Damson Idris", roleName: "Joshua Pearce", image: avatarUrl("Damson Idris") },
      { name: "Kerry Condon", roleName: "Kate", image: avatarUrl("Kerry Condon") },
    ],
  },
  {
    title: "Gladiator II",
    description:
      "Years after witnessing the death of Maximus, Lucius is forced to enter the Colosseum and fight for the future and glory of Rome against tyrannical emperors.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/0/04/Gladiator_II_%282024%29_poster.jpg",
    ytId: "4rgYUipGJNo",
    genre: ["Action", "Drama"],
    language: "English",
    duration: 148,
    releaseDate: new Date("2024-11-15"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Paul Mescal", roleName: "Lucius", image: avatarUrl("Paul Mescal") },
      { name: "Pedro Pascal", roleName: "Marcus Acacius", image: avatarUrl("Pedro Pascal") },
      { name: "Denzel Washington", roleName: "Macrinus", image: avatarUrl("Denzel Washington") },
    ],
  },
  {
    title: "Dune: Part Two",
    description:
      "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family, facing a choice between love and the fate of the universe.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpeg",
    ytId: "Way9Dexny3w",
    genre: ["Sci-Fi", "Action", "Drama"],
    language: "English",
    duration: 166,
    releaseDate: new Date("2024-03-01"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Timothee Chalamet", roleName: "Paul Atreides", image: avatarUrl("Timothee Chalamet") },
      { name: "Zendaya", roleName: "Chani", image: avatarUrl("Zendaya") },
      { name: "Rebecca Ferguson", roleName: "Lady Jessica", image: avatarUrl("Rebecca Ferguson") },
    ],
  },
  {
    title: "Oppenheimer",
    description:
      "The gripping biographical thriller chronicling American scientist J. Robert Oppenheimer and his pivotal role in developing the atomic bomb during World War II.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg",
    ytId: "uYPbbksJxIg",
    genre: ["Drama", "Thriller"],
    language: "English",
    duration: 180,
    releaseDate: new Date("2023-07-21"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Cillian Murphy", roleName: "J. Robert Oppenheimer", image: avatarUrl("Cillian Murphy") },
      { name: "Emily Blunt", roleName: "Kitty Oppenheimer", image: avatarUrl("Emily Blunt") },
      { name: "Robert Downey Jr.", roleName: "Lewis Strauss", image: avatarUrl("Robert Downey Jr") },
    ],
  },
  {
    title: "The Batman",
    description:
      "When a sadistic serial killer begins murdering key political figures in Gotham, Batman investigates the city's hidden corruption and his own family's past.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/f/ff/The_Batman_%28film%29_poster.jpg",
    ytId: "mqqft2x_Aa4",
    genre: ["Action", "Thriller", "Drama"],
    language: "English",
    duration: 176,
    releaseDate: new Date("2022-03-04"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Robert Pattinson", roleName: "Bruce Wayne / Batman", image: avatarUrl("Robert Pattinson") },
      { name: "Zoe Kravitz", roleName: "Selina Kyle / Catwoman", image: avatarUrl("Zoe Kravitz") },
      { name: "Paul Dano", roleName: "The Riddler", image: avatarUrl("Paul Dano") },
    ],
  },
  {
    title: "Interstellar",
    description:
      "When Earth becomes uninhabitable, a team of explorers travels through a newly discovered wormhole beyond our galaxy to ensure humanity's survival.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg",
    ytId: "zSWdZVtXT7E",
    genre: ["Sci-Fi", "Drama"],
    language: "English",
    duration: 169,
    releaseDate: new Date("2014-11-07"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Matthew McConaughey", roleName: "Joseph Cooper", image: avatarUrl("Matthew McConaughey") },
      { name: "Anne Hathaway", roleName: "Amelia Brand", image: avatarUrl("Anne Hathaway") },
    ],
  },
  {
    title: "Inception",
    description:
      "A skilled thief who steals corporate secrets through dream-sharing technology is given the impossible inverse task of planting an idea deep inside a CEO's mind.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg",
    ytId: "YoHD9XEInc0",
    genre: ["Sci-Fi", "Thriller", "Action"],
    language: "English",
    duration: 148,
    releaseDate: new Date("2010-07-16"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Leonardo DiCaprio", roleName: "Dom Cobb", image: avatarUrl("Leonardo DiCaprio") },
      { name: "Tom Hardy", roleName: "Eames", image: avatarUrl("Tom Hardy") },
    ],
  },
  {
    title: "Deadpool & Wolverine",
    description:
      "Wade Wilson's quiet life is upended when the TVA pulls him into a mission across the multiverse, teaming him up with a reluctant Wolverine.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/4/4c/Deadpool_%26_Wolverine_poster.jpg",
    ytId: "73_1biulkYk",
    genre: ["Action", "Comedy", "Sci-Fi"],
    language: "English",
    duration: 128,
    releaseDate: new Date("2024-07-26"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Ryan Reynolds", roleName: "Deadpool", image: avatarUrl("Ryan Reynolds") },
      { name: "Hugh Jackman", roleName: "Wolverine", image: avatarUrl("Hugh Jackman") },
    ],
  },
  {
    title: "Spider-Man: Across the Spider-Verse",
    description:
      "Miles Morales catapults across the Multiverse, encountering a team of Spider-People charged with protecting its very existence.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/b/b4/Spider-Man-_Across_the_Spider-Verse_poster.jpg",
    ytId: "cqGjhVJWtEg",
    genre: ["Action", "Sci-Fi", "Comedy"],
    language: "English",
    duration: 140,
    releaseDate: new Date("2023-06-02"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Shameik Moore", roleName: "Miles Morales", image: avatarUrl("Shameik Moore") },
      { name: "Hailee Steinfeld", roleName: "Gwen Stacy", image: avatarUrl("Hailee Steinfeld") },
    ],
  },
  {
    title: "Top Gun: Maverick",
    description:
      "Pete 'Maverick' Mitchell pushes the envelope as a test pilot and trains a detachment of elite graduates for a daring specialized mission.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/1/13/Top_Gun_Maverick_Poster.jpg",
    ytId: "giXco2jaZ_4",
    genre: ["Action", "Drama"],
    language: "English",
    duration: 130,
    releaseDate: new Date("2022-05-27"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Tom Cruise", roleName: "Capt. Pete Mitchell", image: avatarUrl("Tom Cruise") },
      { name: "Miles Teller", roleName: "Bradley Bradshaw", image: avatarUrl("Miles Teller") },
    ],
  },
  {
    title: "John Wick: Chapter 4",
    description:
      "John Wick uncovers a path to defeating the High Table, facing off against a powerful new enemy with alliances across the globe.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/d/d0/John_Wick_-_Chapter_4_promotional_poster.jpg",
    ytId: "qEVUtrk8_B4",
    genre: ["Action", "Thriller"],
    language: "English",
    duration: 169,
    releaseDate: new Date("2023-03-24"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Keanu Reeves", roleName: "John Wick", image: avatarUrl("Keanu Reeves") },
      { name: "Donnie Yen", roleName: "Caine", image: avatarUrl("Donnie Yen") },
    ],
  },
  {
    title: "Get Out",
    description:
      "A young photographer visits his girlfriend's mysterious family estate for the weekend, where his simmering uneasiness escalates into a disturbing discovery.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/a/a3/Get_Out_poster.png",
    ytId: "DzfpyUB60YY",
    genre: ["Horror", "Thriller"],
    language: "English",
    duration: 104,
    releaseDate: new Date("2017-02-24"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Daniel Kaluuya", roleName: "Chris Washington", image: avatarUrl("Daniel Kaluuya") },
      { name: "Allison Williams", roleName: "Rose Armitage", image: avatarUrl("Allison Williams") },
    ],
  },
  {
    title: "La La Land",
    description:
      "A dedicated jazz pianist and an aspiring actress fall in love while struggling to reconcile their dreams in dazzling Los Angeles.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/a/ab/La_La_Land_%28film%29.png",
    ytId: "0pdqf4P9MB8",
    genre: ["Romance", "Drama", "Comedy"],
    language: "English",
    duration: 128,
    releaseDate: new Date("2016-12-09"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Ryan Gosling", roleName: "Sebastian Wilder", image: avatarUrl("Ryan Gosling") },
      { name: "Emma Stone", roleName: "Mia Dolan", image: avatarUrl("Emma Stone") },
    ],
  },
  {
    title: "Avatar: The Way of Water",
    description:
      "Jake Sully lives with his newfound family on Pandora. When a familiar threat returns, Jake must work with Neytiri and the Na'vi to protect their oceans.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/5/54/Avatar_The_Way_of_Water_poster.jpg",
    ytId: "d9MyW72ELq0",
    genre: ["Sci-Fi", "Action"],
    language: "English",
    duration: 192,
    releaseDate: new Date(Date.now() + 14 * 86400000),
    isFeatured: false,
    isUpcoming: true,
    cast: [
      { name: "Sam Worthington", roleName: "Jake Sully", image: avatarUrl("Sam Worthington") },
      { name: "Zoe Saldana", roleName: "Neytiri", image: avatarUrl("Zoe Saldana") },
    ],
  },
  {
    title: "Parasite",
    description:
      "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png",
    ytId: "5xH0HfJHsaY",
    genre: ["Thriller", "Drama", "Comedy"],
    language: "Korean",
    duration: 132,
    releaseDate: new Date(Date.now() + 21 * 86400000),
    isFeatured: false,
    isUpcoming: true,
    cast: [
      { name: "Song Kang-ho", roleName: "Kim Ki-taek", image: avatarUrl("Song Kang-ho") },
      { name: "Choi Woo-shik", roleName: "Kim Ki-woo", image: avatarUrl("Choi Woo-shik") },
    ],
  },
];

const theatersData = [
  {
    name: "PVR Lulu Mall",
    location: "Edappally, NH 66",
    city: "Kochi",
    phone: "+91 484 272 7700",
    ownerEmail: "pvr@cinebook.com",
    isApproved: true,
    amenities: ["4K Laser", "Dolby Atmos", "IMAX", "Recliner Seats", "Parking", "Food Court"],
    screens: [
      { name: "Audi 1 - IMAX", rows: 6, cols: 12, totalSeats: 72 },
      { name: "Audi 2 - Dolby Atmos", rows: 5, cols: 12, totalSeats: 60 },
      { name: "Audi 3 - Gold Class", rows: 4, cols: 12, totalSeats: 48 },
    ],
  },
  {
    name: "Aries Plex SL Cinemas",
    location: "Thampanoor Main Road",
    city: "Thiruvananthapuram",
    phone: "+91 471 233 0000",
    ownerEmail: "aries@cinebook.com",
    isApproved: true,
    amenities: ["4K Dual Projection", "Dolby Atmos", "Cafeteria", "Parking"],
    screens: [
      { name: "Audi 1 - Grand", rows: 6, cols: 12, totalSeats: 72 },
      { name: "Audi 2 - Elite", rows: 5, cols: 12, totalSeats: 60 },
    ],
  },
  {
    name: "Cinepolis Centre Square",
    location: "MG Road, Shenoys",
    city: "Kochi",
    phone: "+91 484 405 1122",
    ownerEmail: "cinepolis@cinebook.com",
    isApproved: true,
    amenities: ["VIP Lounger", "4K Digital", "Dolby Sound", "Wheelchair Access", "Parking"],
    screens: [
      { name: "Screen 1 - VIP", rows: 4, cols: 12, totalSeats: 48 },
      { name: "Screen 2 - Macro XE", rows: 5, cols: 12, totalSeats: 60 },
    ],
  },
  {
    name: "Crown Cinema 4K",
    location: "Mananchira, SM Street",
    city: "Kozhikode",
    phone: "+91 495 272 1199",
    ownerEmail: "aries@cinebook.com",
    isApproved: true,
    amenities: ["4K Laser", "Dolby Atmos", "Online F&B", "Parking"],
    screens: [
      { name: "Screen 1 - Atmos", rows: 5, cols: 12, totalSeats: 60 },
      { name: "Screen 2 - Classic", rows: 5, cols: 12, totalSeats: 60 },
    ],
  },
  {
    name: "INOX Sobha City Mall",
    location: "Puzhakkal, Guruvayur Road",
    city: "Thrissur",
    phone: "+91 487 238 4400",
    ownerEmail: "pvr@cinebook.com",
    isApproved: true,
    amenities: ["Insignia", "4K Laser", "Dolby Atmos", "Parking", "Food Court"],
    screens: [
      { name: "Audi 1 - Insignia", rows: 4, cols: 12, totalSeats: 48 },
      { name: "Audi 2 - Laser", rows: 5, cols: 12, totalSeats: 60 },
    ],
  },
  {
    name: "Cinepolis Secura Centre",
    location: "Thana Junction",
    city: "Kannur",
    phone: "+91 497 270 8822",
    ownerEmail: "cinepolis@cinebook.com",
    isApproved: true,
    amenities: ["4K Digital", "Dolby Atmos", "Recliner Seats", "Parking"],
    screens: [
      { name: "Screen 1 - Platinum", rows: 5, cols: 12, totalSeats: 60 },
      { name: "Screen 2 - Standard", rows: 5, cols: 12, totalSeats: 60 },
    ],
  },
  {
    name: "Carnival RP Mall",
    location: "Chinnakada",
    city: "Kollam",
    phone: "+91 474 276 5500",
    ownerEmail: "aries@cinebook.com",
    isApproved: true,
    amenities: ["2K/4K Digital", "Dolby 7.1", "Cafeteria", "Parking"],
    screens: [
      { name: "Screen 1 - Prime", rows: 5, cols: 12, totalSeats: 60 },
      { name: "Screen 2 - Comfort", rows: 4, cols: 12, totalSeats: 48 },
    ],
  },
  {
    name: "PVR Forum Kochi",
    location: "Maradu, Kundannoor",
    city: "Kochi",
    phone: "+91 484 619 3300",
    ownerEmail: "pvr@cinebook.com",
    isApproved: true,
    amenities: ["IMAX", "P[XL]", "Dolby Atmos", "Luxury Lounge", "Parking"],
    screens: [
      { name: "Audi 1 - P[XL]", rows: 6, cols: 12, totalSeats: 72 },
      { name: "Audi 2 - Luxe", rows: 4, cols: 12, totalSeats: 48 },
    ],
  },
  {
    name: "PVR Orion Mall",
    location: "Rajajinagar, Dr Rajkumar Road",
    city: "Bengaluru",
    phone: "+91 80 2268 2020",
    ownerEmail: "pvr@cinebook.com",
    isApproved: true,
    amenities: ["IMAX", "4DX", "Dolby Atmos", "Parking", "Gourmet Snacks"],
    screens: [
      { name: "Audi 1 - IMAX", rows: 6, cols: 12, totalSeats: 72 },
      { name: "Audi 2 - 4DX", rows: 4, cols: 12, totalSeats: 48 },
    ],
  },
  {
    name: "Sathyam Cinemas",
    location: "Royapettah, Peters Road",
    city: "Chennai",
    phone: "+91 44 4224 4224",
    ownerEmail: "cinepolis@cinebook.com",
    isApproved: true,
    amenities: ["4K Laser", "Dolby Atmos", "Iconic Popcorn", "Parking"],
    screens: [
      { name: "Sathyam Main", rows: 6, cols: 12, totalSeats: 72 },
      { name: "Serene Screen", rows: 5, cols: 12, totalSeats: 60 },
    ],
  },
  {
    name: "Cinepolis Fun Republic",
    location: "Andheri West, Link Road",
    city: "Mumbai",
    phone: "+91 22 6123 4567",
    ownerEmail: "cinepolis@cinebook.com",
    isApproved: true,
    amenities: ["4K Laser", "Dolby Atmos", "Recliner Seats", "Cafe"],
    screens: [
      { name: "Screen 1 - Platinum", rows: 5, cols: 12, totalSeats: 60 },
      { name: "Screen 2 - Classic", rows: 4, cols: 12, totalSeats: 48 },
    ],
  },
  {
    name: "Regal Crown Multiplex",
    location: "Mavoor Road",
    city: "Kozhikode",
    phone: "+91 495 272 5588",
    ownerEmail: "aries@cinebook.com",
    isApproved: false,
    amenities: ["4K Projection", "Dolby 7.1", "Parking"],
    screens: [
      { name: "Screen 1", rows: 5, cols: 12, totalSeats: 60 },
      { name: "Screen 2", rows: 4, cols: 12, totalSeats: 48 },
    ],
  },
];

const movieReviewTemplates = [
  { rating: 10, comment: "Absolutely breathtaking on the big screen. The visuals, pacing, and sound design were unforgettable." },
  { rating: 9, comment: "One of the finest theatrical experiences I have had in years. Every single scene feels crafted with care." },
  { rating: 9, comment: "Incredible performances and a gripping soundtrack that stays with you long after the credits roll." },
  { rating: 8, comment: "Really well-made and thoroughly entertaining from start to finish. Definitely worth watching in theaters." },
  { rating: 9, comment: "Brilliant direction and cinematography. Watching this in a Dolby Atmos hall is pure magic." },
  { rating: 8, comment: "Strong storytelling with standout acting. The climax more than delivers." },
  { rating: 10, comment: "Masterpiece. Easily among the best films of its genre with top-notch technical craftsmanship." },
  { rating: 8, comment: "Fun, engaging, and packed with memorable moments. Great pick for a weekend movie outing." },
];

const theaterReviewTemplates = [
  { rating: 5, comment: "Crystal clear 4K projection and thunderous Dolby Atmos sound. Clean seats and fast ticket check-in." },
  { rating: 4, comment: "Comfortable legroom and great ambience. Overall a fantastic cinema experience." },
  { rating: 5, comment: "Best cinema hall in the city! Well-maintained auditoriums and helpful staff." },
  { rating: 4, comment: "Smooth parking access and awesome screen quality. Definitely my go-to multiplex." },
];

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in backend/.env");
  }

  const startMs = Date.now();
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);

  // Clean legacy movie text indexes
  for (const idxName of ["title_text_genre_1", "title_text"]) {
    try {
      await Movie.collection.dropIndex(idxName);
    } catch {}
  }
  await Promise.all([Movie.syncIndexes(), Show.syncIndexes()]);

  // 1. Seed Users
  const userMap = new Map();
  for (const u of usersData) {
    let existing = await User.findOne({ email: u.email });
    if (!existing) {
      existing = await User.create(u);
    }
    userMap.set(u.email, existing);
  }
  const regularUsers = usersData.filter((u) => u.role === "user").map((u) => userMap.get(u.email));
  console.log(`Users ready: ${userMap.size}`);

  // 2. Seed Theaters
  const theaterDocs = [];
  for (const t of theatersData) {
    let theater = await Theater.findOne({ name: t.name, city: t.city });
    const owner = userMap.get(t.ownerEmail);
    if (!theater) {
      const reviews = t.isApproved
        ? theaterReviewTemplates.map((tpl, idx) => {
            const reviewer = regularUsers[(idx + theaterDocs.length) % regularUsers.length];
            return {
              user: reviewer._id,
              name: reviewer.name,
              rating: tpl.rating,
              comment: tpl.comment,
              createdAt: new Date(Date.now() - (idx + 1) * 86400000),
            };
          })
        : [];
      const numReviews = reviews.length;
      const averageRating =
        numReviews > 0 ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / numReviews).toFixed(1)) : 0;

      theater = await Theater.create({
        name: t.name,
        location: t.location,
        city: t.city,
        phone: t.phone,
        owner: owner._id,
        screens: t.screens,
        amenities: t.amenities,
        isApproved: t.isApproved,
        reviews,
        averageRating,
        numReviews,
      });
    }
    theaterDocs.push(theater);
  }
  const approvedTheaters = theaterDocs.filter((t) => t.isApproved);
  console.log(`Theaters ready: ${theaterDocs.length} (${approvedTheaters.length} approved)`);

  // 3. Seed Movies (upsert by title so all trailers/banners stay verified & fresh)
  const movieDocs = [];
  for (const m of moviesData) {
    const payload = {
      title: m.title,
      description: m.description,
      posterUrl: m.posterUrl,
      bannerUrl: ytBanner(m.ytId),
      trailerUrl: ytWatch(m.ytId),
      genre: m.genre,
      language: m.language,
      duration: m.duration,
      releaseDate: m.releaseDate,
      isFeatured: m.isFeatured,
      isUpcoming: m.isUpcoming,
      cast: m.cast,
    };

    let movie = await Movie.findOne({ title: m.title });
    if (!movie) {
      movie = await Movie.create(payload);
    } else {
      Object.assign(movie, payload);
      await movie.save();
    }
    movieDocs.push(movie);
  }
  console.log(`Movies ready: ${movieDocs.length}`);

  // 4. Seed Reviews & recalculate Movie rating/totalReviews
  const reviewOps = [];
  const existingReviews = await Review.find({}).select("movie user").lean();
  const revSet = new Set(existingReviews.map((r) => `${r.movie}_${r.user}`));

  for (let mIdx = 0; mIdx < movieDocs.length; mIdx++) {
    const movie = movieDocs[mIdx];
    const count = movie.isUpcoming ? 3 : 6 + (mIdx % 3);
    for (let uIdx = 0; uIdx < count; uIdx++) {
      const reviewer = regularUsers[(mIdx + uIdx) % regularUsers.length];
      const key = `${movie._id}_${reviewer._id}`;
      if (!revSet.has(key)) {
        const tpl = movieReviewTemplates[(mIdx + uIdx) % movieReviewTemplates.length];
        reviewOps.push({
          movie: movie._id,
          user: reviewer._id,
          rating: tpl.rating,
          comment: tpl.comment,
        });
        revSet.add(key);
      }
    }
  }
  if (reviewOps.length > 0) {
    await Review.insertMany(reviewOps, { ordered: false });
  }

  // Recalculate average ratings in a single aggregation pipeline
  const ratingAgg = await Review.aggregate([
    { $group: { _id: "$movie", avgRating: { $avg: "$rating" }, totalReviews: { $sum: 1 } } },
  ]);
  if (ratingAgg.length > 0) {
    await Movie.bulkWrite(
      ratingAgg.map((r) => ({
        updateOne: {
          filter: { _id: r._id },
          update: { $set: { rating: Number(r.avgRating.toFixed(1)), totalReviews: r.totalReviews } },
        },
      }))
    );
  }
  console.log(`Reviews inserted: ${reviewOps.length} (total: ${await Review.countDocuments()})`);

  // 5. Rebuild 6 months (180 days) of continuous daily shows compactly (seats: [])
  // Preserve shows that already have bookings so real customer tickets never break
  const bookedShowIds = await Booking.distinct("show");
  await Show.deleteMany({ _id: { $nin: bookedShowIds } });

  const releasedMovies = movieDocs.filter((m) => !m.isUpcoming);
  const showTimes = ["10:15", "13:30", "16:45", "19:45", "22:30"];
  const ticketPrices = [180, 220, 250, 310, 360];

  const bookedShowsExisting = await Show.find({ _id: { $in: bookedShowIds } })
    .select("movie theater date time")
    .lean();
  const skipKey = new Set(bookedShowsExisting.map((s) => `${s.movie}_${s.theater}_${s.date}_${s.time}`));

  const dates = Array.from({ length: DAYS_AHEAD }, (_, d) => formatDate(d));
  const BATCH_SIZE = 2500;
  let buffer = [];
  let insertedShows = 0;

  for (let mIdx = 0; mIdx < releasedMovies.length; mIdx++) {
    const movie = releasedMovies[mIdx];
    // Every movie runs daily across 3 theaters x 2 showtimes = 6 shows/day x 180 days = 1,080 shows per movie
    const assignedTheaters = [
      approvedTheaters[mIdx % approvedTheaters.length],
      approvedTheaters[(mIdx + 3) % approvedTheaters.length],
      approvedTheaters[(mIdx + 6) % approvedTheaters.length],
    ];

    for (let dIdx = 0; dIdx < dates.length; dIdx++) {
      const dateStr = dates[dIdx];
      for (let tIdx = 0; tIdx < assignedTheaters.length; tIdx++) {
        const theater = assignedTheaters[tIdx];
        const screen = theater.screens[(mIdx + tIdx) % theater.screens.length];
        const slotA = showTimes[(mIdx + tIdx) % showTimes.length];
        const slotB = showTimes[(mIdx + tIdx + 2) % showTimes.length];

        for (let sIdx = 0; sIdx < 2; sIdx++) {
          const time = sIdx === 0 ? slotA : slotB;
          const k = `${movie._id}_${theater._id}_${dateStr}_${time}`;
          if (skipKey.has(k)) continue;

          buffer.push({
            movie: movie._id,
            theater: theater._id,
            screenName: screen.name,
            date: dateStr,
            time,
            ticketPrice: ticketPrices[(mIdx + tIdx + sIdx) % ticketPrices.length],
            totalSeats: screen.totalSeats,
            seats: [],
            bookedSeats: [],
          });

          if (buffer.length >= BATCH_SIZE) {
            await Show.insertMany(buffer, { ordered: false });
            insertedShows += buffer.length;
            buffer = [];
          }
        }
      }
    }
  }
  if (buffer.length > 0) {
    await Show.insertMany(buffer, { ordered: false });
    insertedShows += buffer.length;
  }
  console.log(`Shows inserted for next ${DAYS_AHEAD} days: ${insertedShows}`);

  // 6. Ensure sample bookings exist with real QR codes
  const existingBookingsCount = await Booking.countDocuments();
  let bookingsCreated = 0;
  if (existingBookingsCount < 20) {
    const sampleShows = await Show.find({ date: { $gte: formatDate(0), $lte: formatDate(3) } })
      .select("-seats")
      .sort({ date: 1, time: -1 })
      .limit(24)
      .lean();

    for (let i = 0; i < sampleShows.length; i++) {
      const show = sampleShows[i];
      const customer = regularUsers[i % regularUsers.length];
      const seatStart = 14 + (i % 5) * 3;
      const chosenStrings = [String(seatStart), String(seatStart + 1)];
      if (chosenStrings.some((s) => (show.bookedSeats || []).includes(s))) continue;

      const txnId = `TXN-CB-${Date.now().toString().slice(-5)}-${i}`;
      const qrCode = await QRCode.toDataURL(
        JSON.stringify({ bookingRef: txnId, show: show._id, user: customer._id, seats: chosenStrings })
      );

      await Booking.create({
        user: customer._id,
        show: show._id,
        theater: show.theater,
        movie: show.movie,
        seats: chosenStrings,
        totalAmount: chosenStrings.length * show.ticketPrice,
        status: "Confirmed",
        paymentStatus: "Completed",
        transactionId: txnId,
        qrCode,
      });

      await Show.updateOne({ _id: show._id }, { $addToSet: { bookedSeats: { $each: chosenStrings } } });
      bookingsCreated++;
    }
  }

  console.log("\n=== DATABASE SUMMARY ===");
  console.log("Users:    ", await User.countDocuments());
  console.log("Theaters: ", await Theater.countDocuments());
  console.log("Movies:   ", await Movie.countDocuments());
  console.log("Reviews:  ", await Review.countDocuments());
  console.log("Shows:    ", await Show.countDocuments());
  console.log("Bookings: ", await Booking.countDocuments());
  console.log(`Elapsed:  ${((Date.now() - startMs) / 1000).toFixed(1)}s`);

  await mongoose.disconnect();
  console.log("Seeding complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

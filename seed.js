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

const avatarUrl = (name) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=dc3545&color=fff&size=200&bold=true`;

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
  {
    title: "Dune: Part Two",
    description:
      "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpeg",
    bannerUrl: "https://img.youtube.com/vi/Way9Dexny3w/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=Way9Dexny3w",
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
      { name: "Austin Butler", roleName: "Feyd-Rautha Harkonnen", image: avatarUrl("Austin Butler") },
    ],
  },
  {
    title: "Oppenheimer",
    description:
      "The gripping biographical thriller chronicling American scientist J. Robert Oppenheimer and his pivotal role in developing the atomic bomb during World War II, exploring the moral burden of scientific discovery.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_%28film%29.jpg",
    bannerUrl: "https://img.youtube.com/vi/uYPbbksJxIg/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=uYPbbksJxIg",
    genre: ["Drama", "Thriller"],
    language: "English",
    duration: 180,
    releaseDate: new Date("2023-07-21"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Cillian Murphy", roleName: "J. Robert Oppenheimer", image: avatarUrl("Cillian Murphy") },
      { name: "Emily Blunt", roleName: "Kitty Oppenheimer", image: avatarUrl("Emily Blunt") },
      { name: "Robert Downey Jr.", roleName: "Lewis Strauss", image: avatarUrl("Robert Downey Jr") },
      { name: "Matt Damon", roleName: "Leslie Groves", image: avatarUrl("Matt Damon") },
    ],
  },
  {
    title: "RRR",
    description:
      "A fearless revolutionary and an officer in the British force, once deep friends, decide to join forces and chart out an inspirational path of freedom against despotic rulers in 1920s India.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/d/d7/RRR_Poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/NgBoMJy386M/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=NgBoMJy386M",
    genre: ["Action", "Drama"],
    language: "Telugu",
    duration: 187,
    releaseDate: new Date("2022-03-25"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "N. T. Rama Rao Jr.", roleName: "Komaram Bheem", image: avatarUrl("NTR Jr") },
      { name: "Ram Charan", roleName: "Alluri Sitarama Raju", image: avatarUrl("Ram Charan") },
      { name: "Alia Bhatt", roleName: "Sita", image: avatarUrl("Alia Bhatt") },
      { name: "Ajay Devgn", roleName: "Venkata Rama Raju", image: avatarUrl("Ajay Devgn") },
    ],
  },
  {
    title: "Aavesham",
    description:
      "Three teenagers arrive in Bengaluru for college, get caught in a campus brawl, and enlist the help of an eccentric local gangster named Ranga — sparking an unforgettable, chaotic rollercoaster ride.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/d/d1/Aavesham.jpg",
    bannerUrl: "https://img.youtube.com/vi/e78ThRDGUTs/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=e78ThRDGUTs",
    genre: ["Action", "Comedy"],
    language: "Malayalam",
    duration: 158,
    releaseDate: new Date("2024-04-11"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Fahadh Faasil", roleName: "Ranga", image: avatarUrl("Fahadh Faasil") },
      { name: "Hipzster", roleName: "Aju", image: avatarUrl("Hipzster") },
      { name: "Mithun Jai Shankar", roleName: "Bibi", image: avatarUrl("Mithun Jai Shankar") },
      { name: "Sajin Gopu", roleName: "Amban", image: avatarUrl("Sajin Gopu") },
    ],
  },
  {
    title: "The Batman",
    description:
      "When a sadistic serial killer begins murdering key political figures in Gotham, Batman is forced to investigate the city's hidden corruption and question his own family's involvement.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/f/ff/The_Batman_%28film%29_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/mqqft2x_Aa4/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=mqqft2x_Aa4",
    genre: ["Action", "Thriller", "Drama"],
    language: "English",
    duration: 176,
    releaseDate: new Date("2022-03-04"),
    isFeatured: true,
    isUpcoming: false,
    cast: [
      { name: "Robert Pattinson", roleName: "Bruce Wayne / Batman", image: avatarUrl("Robert Pattinson") },
      { name: "Zoe Kravitz", roleName: "Selina Kyle / Catwoman", image: avatarUrl("Zoe Kravitz") },
      { name: "Paul Dano", roleName: "The Riddler", image: avatarUrl("Paul Dano") },
      { name: "Colin Farrell", roleName: "Oswald Cobblepot", image: avatarUrl("Colin Farrell") },
    ],
  },
  {
    title: "Interstellar",
    description:
      "When Earth becomes uninhabitable in the future, a team of explorers travels through a newly discovered wormhole beyond our galaxy to ensure humanity's survival among the stars.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/zSWdZVtXT7E/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=zSWdZVtXT7E",
    genre: ["Sci-Fi", "Drama"],
    language: "English",
    duration: 169,
    releaseDate: new Date("2014-11-07"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Matthew McConaughey", roleName: "Joseph Cooper", image: avatarUrl("Matthew McConaughey") },
      { name: "Anne Hathaway", roleName: "Amelia Brand", image: avatarUrl("Anne Hathaway") },
      { name: "Jessica Chastain", roleName: "Murphy Cooper", image: avatarUrl("Jessica Chastain") },
    ],
  },
  {
    title: "Inception",
    description:
      "A skilled thief who steals corporate secrets through dream-sharing technology is given the impossible inverse task of planting an idea deep inside the mind of a CEO.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/2/2e/Inception_%282010%29_theatrical_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/YoHD9XEInc0/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=YoHD9XEInc0",
    genre: ["Sci-Fi", "Thriller", "Action"],
    language: "English",
    duration: 148,
    releaseDate: new Date("2010-07-16"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Leonardo DiCaprio", roleName: "Dom Cobb", image: avatarUrl("Leonardo DiCaprio") },
      { name: "Joseph Gordon-Levitt", roleName: "Arthur", image: avatarUrl("Joseph Gordon Levitt") },
      { name: "Tom Hardy", roleName: "Eames", image: avatarUrl("Tom Hardy") },
    ],
  },
  {
    title: "Deadpool & Wolverine",
    description:
      "Wade Wilson's quiet life is upended when the Time Variance Authority pulls him into a mission across the multiverse, forcing him to team up with a reluctant Wolverine.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/4/4c/Deadpool_%26_Wolverine_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/73_1biulkYk/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=73_1biulkYk",
    genre: ["Action", "Comedy", "Sci-Fi"],
    language: "English",
    duration: 128,
    releaseDate: new Date("2024-07-26"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Ryan Reynolds", roleName: "Deadpool", image: avatarUrl("Ryan Reynolds") },
      { name: "Hugh Jackman", roleName: "Wolverine", image: avatarUrl("Hugh Jackman") },
      { name: "Emma Corrin", roleName: "Cassandra Nova", image: avatarUrl("Emma Corrin") },
    ],
  },
  {
    title: "Spider-Man: Across the Spider-Verse",
    description:
      "Miles Morales catapults across the Multiverse, encountering a team of Spider-People charged with protecting its very existence while clashing on how to handle a new threat.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/b/b4/Spider-Man-_Across_the_Spider-Verse_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/cqGjhVJWtEg/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=cqGjhVJWtEg",
    genre: ["Action", "Sci-Fi", "Comedy"],
    language: "English",
    duration: 140,
    releaseDate: new Date("2023-06-02"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Shameik Moore", roleName: "Miles Morales", image: avatarUrl("Shameik Moore") },
      { name: "Hailee Steinfeld", roleName: "Gwen Stacy", image: avatarUrl("Hailee Steinfeld") },
      { name: "Oscar Isaac", roleName: "Miguel O'Hara", image: avatarUrl("Oscar Isaac") },
    ],
  },
  {
    title: "Top Gun: Maverick",
    description:
      "After more than thirty years of service as one of the Navy's top aviators, Pete 'Maverick' Mitchell pushes the envelope as a test pilot and trains a detachment of graduates for a specialized mission.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/1/13/Top_Gun_Maverick_Poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/giXco2jaZ_4/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=giXco2jaZ_4",
    genre: ["Action", "Drama"],
    language: "English",
    duration: 130,
    releaseDate: new Date("2022-05-27"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Tom Cruise", roleName: "Capt. Pete Mitchell", image: avatarUrl("Tom Cruise") },
      { name: "Miles Teller", roleName: "Bradley Bradshaw", image: avatarUrl("Miles Teller") },
      { name: "Jennifer Connelly", roleName: "Penny Benjamin", image: avatarUrl("Jennifer Connelly") },
    ],
  },
  {
    title: "John Wick: Chapter 4",
    description:
      "John Wick uncovers a path to defeating the High Table, but before he can earn his freedom, he must face off against a new enemy with powerful alliances across the globe.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/d/d0/John_Wick_-_Chapter_4_promotional_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/qEVUtrk8_B4/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=qEVUtrk8_B4",
    genre: ["Action", "Thriller"],
    language: "English",
    duration: 169,
    releaseDate: new Date("2023-03-24"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Keanu Reeves", roleName: "John Wick", image: avatarUrl("Keanu Reeves") },
      { name: "Donnie Yen", roleName: "Caine", image: avatarUrl("Donnie Yen") },
      { name: "Bill Skarsgard", roleName: "Marquis de Gramont", image: avatarUrl("Bill Skarsgard") },
    ],
  },
  {
    title: "Get Out",
    description:
      "A young African-American man visits his white girlfriend's mysterious family estate for the weekend, where his simmering uneasiness soon escalates into a disturbing discovery.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/a/a3/Get_Out_poster.png",
    bannerUrl: "https://img.youtube.com/vi/DzfpyUB60YY/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=DzfpyUB60YY",
    genre: ["Horror", "Thriller"],
    language: "English",
    duration: 104,
    releaseDate: new Date("2017-02-24"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Daniel Kaluuya", roleName: "Chris Washington", image: avatarUrl("Daniel Kaluuya") },
      { name: "Allison Williams", roleName: "Rose Armitage", image: avatarUrl("Allison Williams") },
      { name: "Lil Rel Howery", roleName: "Rod Williams", image: avatarUrl("Lil Rel Howery") },
    ],
  },
  {
    title: "La La Land",
    description:
      "While navigating their careers in Los Angeles, a dedicated jazz pianist and an aspiring actress fall in love while struggling to reconcile their dreams for the future.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/a/ab/La_La_Land_%28film%29.png",
    bannerUrl: "https://img.youtube.com/vi/0pdqf4P9MB8/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=0pdqf4P9MB8",
    genre: ["Romance", "Drama", "Comedy"],
    language: "English",
    duration: 128,
    releaseDate: new Date("2016-12-09"),
    isFeatured: false,
    isUpcoming: false,
    cast: [
      { name: "Ryan Gosling", roleName: "Sebastian Wilder", image: avatarUrl("Ryan Gosling") },
      { name: "Emma Stone", roleName: "Mia Dolan", image: avatarUrl("Emma Stone") },
      { name: "John Legend", roleName: "Keith", image: avatarUrl("John Legend") },
    ],
  },
  {
    title: "Premalu",
    description:
      "Sachin travels to Hyderabad chasing new opportunities and unexpectedly meets Reenu, leading to a warm, witty romantic comedy filled with friendship, chaos, and heart.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/c/c5/Premalu_film_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/quIk4ofzIao/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=quIk4ofzIao",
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
  // Upcoming releases
  {
    title: "Avatar: The Way of Water",
    description:
      "Jake Sully lives with his newfound family formed on the extrasolar moon Pandora. When a familiar threat returns, Jake must work with Neytiri and the army of the Na'vi race to protect their home.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/5/54/Avatar_The_Way_of_Water_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/d9MyW72ELq0/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=d9MyW72ELq0",
    genre: ["Sci-Fi", "Action"],
    language: "English",
    duration: 192,
    releaseDate: new Date(Date.now() + 14 * 86400000),
    isFeatured: false,
    isUpcoming: true,
    cast: [
      { name: "Sam Worthington", roleName: "Jake Sully", image: avatarUrl("Sam Worthington") },
      { name: "Zoe Saldana", roleName: "Neytiri", image: avatarUrl("Zoe Saldana") },
      { name: "Kate Winslet", roleName: "Ronal", image: avatarUrl("Kate Winslet") },
    ],
  },
  {
    title: "Parasite",
    description:
      "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan in this razor-sharp social thriller.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png",
    bannerUrl: "https://img.youtube.com/vi/5xH0HfJHsaY/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=5xH0HfJHsaY",
    genre: ["Thriller", "Drama", "Comedy"],
    language: "Korean",
    duration: 132,
    releaseDate: new Date(Date.now() + 21 * 86400000),
    isFeatured: false,
    isUpcoming: true,
    cast: [
      { name: "Song Kang-ho", roleName: "Kim Ki-taek", image: avatarUrl("Song Kang-ho") },
      { name: "Cho Yeo-jeong", roleName: "Park Yeon-kyo", image: avatarUrl("Cho Yeo-jeong") },
      { name: "Choi Woo-shik", roleName: "Kim Ki-woo", image: avatarUrl("Choi Woo-shik") },
    ],
  },
  {
    title: "Vikram",
    description:
      "A high-octane action thriller where a special investigator discovers a case of serial killings linked to a dangerous drug syndicate, unearthing secrets of masked vigilantes.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/9/93/Vikram_2022_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/OKBMCL-frPU/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=OKBMCL-frPU",
    genre: ["Action", "Thriller"],
    language: "Tamil",
    duration: 175,
    releaseDate: new Date(Date.now() + 28 * 86400000),
    isFeatured: false,
    isUpcoming: true,
    cast: [
      { name: "Kamal Haasan", roleName: "Karnan / Vikram", image: avatarUrl("Kamal Haasan") },
      { name: "Vijay Sethupathi", roleName: "Santhanam", image: avatarUrl("Vijay Sethupathi") },
      { name: "Fahadh Faasil", roleName: "Amar", image: avatarUrl("Fahadh Faasil") },
    ],
  },
  {
    title: "Jawan",
    description:
      "A man driven by a personal vendetta sets out to rectify the wrongs in society while honoring a promise made years ago, confronting a ruthless arms dealer in an explosive action drama.",
    posterUrl: "https://upload.wikimedia.org/wikipedia/en/3/39/Jawan_film_poster.jpg",
    bannerUrl: "https://img.youtube.com/vi/MWOlnZSnXJo/maxresdefault.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=MWOlnZSnXJo",
    genre: ["Action", "Thriller"],
    language: "Hindi",
    duration: 169,
    releaseDate: new Date(Date.now() + 35 * 86400000),
    isFeatured: false,
    isUpcoming: true,
    cast: [
      { name: "Shah Rukh Khan", roleName: "Vikram Rathore / Azad", image: avatarUrl("Shah Rukh Khan") },
      { name: "Nayanthara", roleName: "Narmada Rai", image: avatarUrl("Nayanthara") },
      { name: "Vijay Sethupathi", roleName: "Kaalie Gaikwad", image: avatarUrl("Vijay Sethupathi") },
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
      { name: "Audi 1 - IMAX", rows: 5, cols: 12, totalSeats: 60 },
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
      { name: "Audi 1 - Grand", rows: 5, cols: 12, totalSeats: 60 },
      { name: "Audi 2 - Elite", rows: 4, cols: 12, totalSeats: 48 },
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
    name: "PVR Orion Mall",
    location: "Rajajinagar, Dr Rajkumar Road",
    city: "Bengaluru",
    phone: "+91 80 2268 2020",
    ownerEmail: "pvr@cinebook.com",
    isApproved: true,
    amenities: ["IMAX", "4DX", "Dolby Atmos", "Parking", "Gourmet Snacks"],
    screens: [
      { name: "Audi 1 - IMAX", rows: 5, cols: 12, totalSeats: 60 },
      { name: "Audi 2 - 4DX", rows: 4, cols: 12, totalSeats: 48 },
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
  { rating: 9, comment: "Brilliant direction and cinematography. Re-watching this in a Dolby Atmos hall is pure magic." },
  { rating: 8, comment: "Strong storytelling with standout acting. A couple of slow moments, but the climax more than delivers." },
  { rating: 10, comment: "Masterpiece. Easily among the best movies in its genre with top-notch technical craftsmanship." },
  { rating: 7, comment: "Fun, engaging, and packed with memorable moments. Great pick for a weekend movie outing with friends." },
];

const theaterReviewTemplates = [
  { rating: 5, comment: "Crystal clear 4K projection and thunderous Dolby Atmos sound. Clean seats and fast ticket check-in." },
  { rating: 4, comment: "Comfortable legroom and great ambience. Popcorn prices are a bit high, but overall a fantastic experience." },
  { rating: 5, comment: "Best cinema hall in the city! Well-maintained auditoriums and helpful staff." },
  { rating: 4, comment: "Smooth parking access and awesome screen quality. Definitely my go-to multiplex." },
];

const buildSeats = (totalSeats) =>
  Array.from({ length: totalSeats }, (_, i) => ({
    seatNumber: i + 1,
    isBooked: false,
    bookedBy: null,
  }));

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in backend/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to MongoDB: ${mongoose.connection.host}/${mongoose.connection.name}`);

  // Replace legacy text indexes on movies so array genres and non-English languages work
  for (const idxName of ["title_text_genre_1", "title_text"]) {
    try {
      await Movie.collection.dropIndex(idxName);
      console.log(`Dropped legacy index: ${idxName}`);
    } catch (err) {
      // Ignore if the index does not exist
    }
  }
  await Movie.syncIndexes();

  // 1. Seed Users (idempotent by email)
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

  // 2. Seed Theaters (idempotent by name + city)
  const theaterDocs = [];
  for (const t of theatersData) {
    let theater = await Theater.findOne({ name: t.name, city: t.city });
    const owner = userMap.get(t.ownerEmail);
    if (!theater) {
      const reviews = t.isApproved
        ? theaterReviewTemplates.slice(0, 4).map((tpl, idx) => {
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
  console.log(`Theaters ready: ${theaterDocs.length} (${approvedTheaters.length} approved, ${theaterDocs.length - approvedTheaters.length} pending)`);

  // 3. Seed Movies (idempotent by title)
  const movieDocs = [];
  for (const m of moviesData) {
    let movie = await Movie.findOne({ title: m.title });
    if (!movie) {
      movie = await Movie.create(m);
    } else {
      Object.assign(movie, {
        description: m.description,
        posterUrl: m.posterUrl,
        bannerUrl: m.bannerUrl,
        trailerUrl: m.trailerUrl,
        genre: m.genre,
        language: m.language,
        duration: m.duration,
        releaseDate: m.releaseDate,
        isFeatured: m.isFeatured,
        isUpcoming: m.isUpcoming,
        cast: m.cast,
      });
      await movie.save();
    }
    movieDocs.push(movie);
  }
  console.log(`Movies ready: ${movieDocs.length}`);

  // 4. Seed Movie Reviews and recalculate rating & totalReviews
  let reviewCount = 0;
  for (let mIdx = 0; mIdx < movieDocs.length; mIdx++) {
    const movie = movieDocs[mIdx];
    const reviewersForMovie = movie.isUpcoming ? 3 : 6 + (mIdx % 3); // 6-8 for released, 3 for upcoming

    for (let uIdx = 0; uIdx < reviewersForMovie; uIdx++) {
      const reviewer = regularUsers[(mIdx + uIdx) % regularUsers.length];
      const tpl = movieReviewTemplates[(mIdx + uIdx) % movieReviewTemplates.length];
      const exists = await Review.findOne({ movie: movie._id, user: reviewer._id });
      if (!exists) {
        await Review.create({
          movie: movie._id,
          user: reviewer._id,
          rating: tpl.rating,
          comment: tpl.comment,
        });
        reviewCount++;
      }
    }

    const allReviews = await Review.find({ movie: movie._id });
    const totalReviews = allReviews.length;
    const avg =
      totalReviews > 0 ? Number((allReviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)) : 0;
    await Movie.findByIdAndUpdate(movie._id, { rating: avg, totalReviews });
  }
  console.log(`Reviews created: ${reviewCount}`);

  // 5. Seed Shows for the next 7 days (Now Showing movies only)
  const releasedMovies = movieDocs.filter((m) => !m.isUpcoming);
  const showTimes = ["10:30", "13:45", "17:00", "20:15", "22:30"];
  const ticketPrices = [180, 220, 260, 320, 380];
  let showCount = 0;

  for (let mIdx = 0; mIdx < releasedMovies.length; mIdx++) {
    const movie = releasedMovies[mIdx];
    // Assign each movie to 3 theaters so search & theater tabs feel rich
    const assignedTheaters = [
      approvedTheaters[mIdx % approvedTheaters.length],
      approvedTheaters[(mIdx + 1) % approvedTheaters.length],
      approvedTheaters[(mIdx + 2) % approvedTheaters.length],
    ];

    for (let day = 0; day < 4; day++) {
      const dateStr = formatDate(day);
      for (let tIdx = 0; tIdx < assignedTheaters.length; tIdx++) {
        const theater = assignedTheaters[tIdx];
        const screen = theater.screens[(mIdx + tIdx) % theater.screens.length];
        // Two showtimes per theater per day (evening slots always remain valid today too)
        const timeSlots = [showTimes[(tIdx + 2) % showTimes.length], showTimes[(tIdx + 3) % showTimes.length]];

        for (let sIdx = 0; sIdx < timeSlots.length; sIdx++) {
          const time = timeSlots[sIdx];
          const existingShow = await Show.findOne({
            movie: movie._id,
            theater: theater._id,
            screenName: screen.name,
            date: dateStr,
            time,
          });
          if (!existingShow) {
            await Show.create({
              movie: movie._id,
              theater: theater._id,
              screenName: screen.name,
              date: dateStr,
              time,
              ticketPrice: ticketPrices[(mIdx + tIdx + sIdx) % ticketPrices.length],
              totalSeats: screen.totalSeats,
              seats: buildSeats(screen.totalSeats),
              bookedSeats: [],
            });
            showCount++;
          }
        }
      }
    }
  }
  console.log(`Shows created: ${showCount}`);

  // 6. Seed Sample Bookings with real QR codes and synced seat status
  const existingBookings = await Booking.countDocuments();
  let bookingsCreated = 0;
  if (existingBookings < 12) {
    const sampleShows = await Show.find({ date: { $gte: formatDate(0) } })
      .sort({ date: 1, time: -1 })
      .limit(18);

    for (let i = 0; i < sampleShows.length; i++) {
      const show = sampleShows[i];
      const customer = regularUsers[i % regularUsers.length];
      const seatStart = 14 + (i % 5) * 3;
      const chosenNums = [seatStart, seatStart + 1];
      const chosenStrings = chosenNums.map(String);

      const alreadyBooked = chosenStrings.some((s) => show.bookedSeats.includes(s));
      if (alreadyBooked) continue;

      const txnId = `TXN-SEED-${String(1000 + i)}`;
      const qrData = JSON.stringify({
        bookingRef: txnId,
        show: show._id,
        user: customer._id,
        seats: chosenStrings,
      });
      const qrCode = await QRCode.toDataURL(qrData);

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

      // Mark seats booked in both cached bookedSeats and seats array
      const updatedSeats = show.seats.map((seat) =>
        chosenNums.includes(seat.seatNumber)
          ? { ...seat.toObject(), isBooked: true, bookedBy: customer._id }
          : seat
      );
      show.bookedSeats = [...new Set([...show.bookedSeats, ...chosenStrings])];
      show.seats = updatedSeats;
      await show.save();
      bookingsCreated++;
    }
  }
  console.log(`Bookings created: ${bookingsCreated}`);

  console.log("\n=== DATABASE SUMMARY ===");
  console.log("Users:    ", await User.countDocuments());
  console.log("Theaters: ", await Theater.countDocuments());
  console.log("Movies:   ", await Movie.countDocuments());
  console.log("Reviews:  ", await Review.countDocuments());
  console.log("Shows:    ", await Show.countDocuments());
  console.log("Bookings: ", await Booking.countDocuments());

  await mongoose.disconnect();
  console.log("Seeding complete!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

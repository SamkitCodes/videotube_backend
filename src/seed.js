import mongoose from "mongoose";
import { User } from "./models/user.models.js";
import { Video } from "./models/video.models.js";
import { Subscription } from "./models/subscription.models.js";
import { Like } from "./models/like.models.js";
import { Comment } from "./models/comment.models.js";
import dotenv from "dotenv";
import { DB_NAME } from "./constants.js";

dotenv.config();

/* ------------------------------------------------------------------ */
/* Small random helpers (no external dependency like faker needed)     */
/* ------------------------------------------------------------------ */
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;

const FIRST_NAMES = [
  "alice",
  "bob",
  "charlie",
  "diana",
  "evan",
  "fiona",
  "george",
  "hana",
  "ivan",
  "julia",
  "kevin",
  "lara",
  "mike",
  "nina",
  "omar",
  "priya",
  "quinn",
  "rosa",
  "sam",
  "tara",
  "umar",
  "vera",
  "will",
  "xena",
  "yusuf",
  "zoe",
  "aarav",
  "bianca",
  "carlos",
  "deepa",
  "elena",
  "finn",
  "grace",
  "hiro",
  "isla",
  "jack",
  "kira",
  "leo",
  "maya",
  "noah",
];

const LAST_NAMES = [
  "Channel",
  "Viewer",
  "Creator",
  "Studios",
  "Media",
  "Vlogs",
  "Tube",
  "Productions",
  "Official",
  "Daily",
  "Live",
  "Network",
  "Cast",
  "Hub",
];

const TITLE_ADJ = [
  "Ultimate",
  "Quick",
  "Honest",
  "Deep",
  "Beginner",
  "Advanced",
  "Complete",
  "Minimal",
  "Practical",
  "Hidden",
  "Surprising",
  "Essential",
  "Daily",
];

const TITLE_TOPIC = [
  "MongoDB Aggregation",
  "React Hooks",
  "Node.js Streams",
  "C++ Pointers",
  "System Design",
  "Docker Basics",
  "Git Workflow",
  "Express Middleware",
  "JavaScript Closures",
  "Data Structures",
  "REST APIs",
  "TypeScript Generics",
  "Linux Terminal",
  "CSS Grid",
  "SQL Joins",
  "Async/Await",
];

const TITLE_KIND = [
  "Tutorial",
  "Walkthrough",
  "Crash Course",
  "Explained",
  "Deep Dive",
  "Tips",
  "Review",
  "Guide",
  "in 10 Minutes",
  "from Scratch",
];

const COMMENTS = [
  "Nice video!",
  "Great work!",
  "This helped me a lot, thanks.",
  "Finally understood this concept.",
  "Underrated channel.",
  "Could you cover the advanced version next?",
  "First!",
  "The example at the end was perfect.",
  "Subscribed!",
  "Quality content as always.",
  "I was stuck on this for hours, thank you.",
  "Clear and concise, loved it.",
  "Please make more like this.",
  "The pacing was a bit fast for me.",
  "Bookmarking this.",
  "Best explanation on the internet.",
  "Helped me pass my interview!",
  "Can you share the source code?",
  "This deserves more views.",
  "Watching at 2x and still learning.",
];

const DESCRIPTIONS = [
  "In this video we break it down step by step.",
  "A practical walkthrough with real examples.",
  "Everything you need to get started.",
  "Common mistakes and how to avoid them.",
  "Notes and code are linked below.",
  "Part of an ongoing series.",
];

/* ------------------------------------------------------------------ */
/* Seeder                                                              */
/* ------------------------------------------------------------------ */
export async function seedDummyData(
  mongoUri = process.env.MONGO_URI,
  options = {},
) {
  if (!mongoUri) {
    throw new Error("MONGO_URI is required");
  }

  const {
    userCount = 60, // total users (incl. alice/bob/charlie)
    videoCount = 300,
    subscriptionCount = 600, // upper bound; duplicates/self-subs are skipped
    likeCount = 2000, // upper bound; duplicate (user,video) pairs skipped
    commentCount = 1500,
  } = options;

  await mongoose.connect(`${mongoUri}/${DB_NAME}`);

  try {
    await Promise.all([
      User.deleteMany({}),
      Video.deleteMany({}),
      Subscription.deleteMany({}),
      Like.deleteMany({}),
      Comment.deleteMany({}),
    ]);

    /* ---- Users ---------------------------------------------------- */
    // Known anchor accounts kept so existing manual tests still work.
    const knownUsers = [
      { username: "alice", fullname: "Alice Channel" },
      { username: "bob", fullname: "Bob Viewer" },
      { username: "charlie", fullname: "Charlie Viewer" },
    ];

    const userData = [];
    const usernames = new Set();

    for (const u of knownUsers) {
      usernames.add(u.username);
      userData.push({
        username: u.username,
        email: `${u.username}@example.com`,
        fullname: u.fullname,
        avatar: `https://i.pravatar.cc/300?u=${u.username}`,
        coverImage: `https://picsum.photos/seed/${u.username}/1200/300`,
        password: "password123",
      });
    }

    // Generate the rest with guaranteed-unique usernames/emails.
    let i = 0;
    while (userData.length < userCount) {
      const base = pick(FIRST_NAMES);
      const username = `${base}_${i++}`;
      if (usernames.has(username)) continue;
      usernames.add(username);
      userData.push({
        username,
        email: `${username}@example.com`,
        fullname: `${base[0].toUpperCase()}${base.slice(1)} ${pick(LAST_NAMES)}`,
        avatar: `https://i.pravatar.cc/300?u=${username}`,
        coverImage: `https://picsum.photos/seed/${username}/1200/300`,
        password: "password123",
      });
    }

    // NOTE: User.create() (not insertMany) so the pre-save password
    // hashing hook runs for every user.
    const users = await User.create(userData);

    /* ---- Videos --------------------------------------------------- */
    const videoData = [];
    for (let v = 0; v < videoCount; v++) {
      const owner = pick(users);
      const title = `${pick(TITLE_ADJ)} ${pick(TITLE_TOPIC)} ${pick(TITLE_KIND)}`;
      videoData.push({
        videoFile: `https://example.com/videos/video${v + 1}.mp4`,
        thumbnail: `https://picsum.photos/seed/vid${v + 1}/800/450`,
        title,
        description: pick(DESCRIPTIONS),
        views: randInt(0, 100000),
        duration: randInt(30, 1800),
        isPublished: chance(0.85), // ~15% left unpublished
        owner: owner._id,
      });
    }
    const videos = await Video.insertMany(videoData);

    /* ---- Subscriptions (dedup + no self-subscribe) ---------------- */
    const subSeen = new Set();
    const subData = [];
    let subAttempts = 0;
    while (
      subData.length < subscriptionCount &&
      subAttempts < subscriptionCount * 20
    ) {
      subAttempts++;
      const subscriber = pick(users);
      const channel = pick(users);
      if (subscriber._id.equals(channel._id)) continue; // ObjectId-safe compare
      const key = `${subscriber._id}:${channel._id}`;
      if (subSeen.has(key)) continue;
      subSeen.add(key);
      subData.push({ subscriber: subscriber._id, channel: channel._id });
    }
    await Subscription.insertMany(subData);

    /* ---- Likes (dedup on user+video) ------------------------------ */
    const likeSeen = new Set();
    const likeData = [];
    let likeAttempts = 0;
    while (likeData.length < likeCount && likeAttempts < likeCount * 20) {
      likeAttempts++;
      const likedBy = pick(users);
      const video = pick(videos);
      const key = `${likedBy._id}:${video._id}`;
      if (likeSeen.has(key)) continue;
      likeSeen.add(key);
      likeData.push({ video: video._id, likedBy: likedBy._id });
    }
    await Like.insertMany(likeData);

    /* ---- Comments (duplicates are fine here) ---------------------- */
    const commentData = [];
    for (let c = 0; c < commentCount; c++) {
      const video = pick(videos);
      const owner = pick(users);
      commentData.push({
        content: pick(COMMENTS),
        video: video._id,
        owner: owner._id,
      });
    }
    await Comment.insertMany(commentData);

    console.log("Seeded data successfully:");
    console.log(`  users:         ${users.length}`);
    console.log(`  videos:        ${videos.length}`);
    console.log(`  subscriptions: ${subData.length}`);
    console.log(`  likes:         ${likeData.length}`);
    console.log(`  comments:      ${commentData.length}`);
  } finally {
    await mongoose.disconnect();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDummyData().catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
}

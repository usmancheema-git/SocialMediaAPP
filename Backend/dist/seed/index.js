import { faker } from "@faker-js/faker";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { User } from "../models/user.model";
import { Post } from "../models/post.model";
import { Comment } from "../models/comment.model";
import "dotenv/config";
const MONGODB_URI = process.env.DB_URL;
const NUMBER_OF_USERS = 100;
const NUMBER_OF_POSTS = 1000;
const NUMBER_OF_COMMENTS = 3000;
async function connectDB() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("MongoDB connected");
    }
    catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1);
    }
}
async function seedUsers() {
    console.log("Creating users...");
    const password = await bcrypt.hash("Password123", 10);
    const users = [];
    for (let i = 0; i < NUMBER_OF_USERS; i++) {
        users.push({
            username: faker.internet.username().toLowerCase() + i,
            email: faker.internet.email().toLowerCase(),
            password,
            bio: faker.lorem.sentence(),
            profilePicture: faker.image.avatar(),
            followers: [],
            following: [],
            posts: [],
        });
    }
    const createdUsers = await User.insertMany(users);
    console.log(`Created ${createdUsers.length} users`);
    return createdUsers;
}
async function seedPosts(users) {
    console.log("Creating posts...");
    const posts = [];
    for (let i = 0; i < NUMBER_OF_POSTS; i++) {
        const owner = users[Math.floor(Math.random() * users.length)];
        posts.push({
            content: faker.lorem.paragraph(),
            owner: owner._id,
            image: faker.datatype.boolean()
                ? faker.image.urlPicsumPhotos()
                : undefined,
        });
    }
    const createdPosts = await Post.insertMany(posts);
    console.log(`Created ${createdPosts.length} posts`);
    return createdPosts;
}
async function seedComments(users, posts) {
    console.log("Creating comments...");
    const comments = [];
    for (let i = 0; i < NUMBER_OF_COMMENTS; i++) {
        const user = users[Math.floor(Math.random() * users.length)];
        const post = posts[Math.floor(Math.random() * posts.length)];
        comments.push({
            comment: faker.lorem.sentence(),
            user: user._id,
            post: post._id,
        });
    }
    const createdComments = await Comment.insertMany(comments);
    console.log(`Created ${createdComments.length} comments`);
    return createdComments;
}
async function seedFollowers(users) {
    console.log("Creating follow relationships...");
    for (const user of users) {
        const numberOfFollowing = faker.number.int({
            min: 2,
            max: 10,
        });
        const following = new Set();
        while (following.size < numberOfFollowing) {
            const randomUser = users[Math.floor(Math.random() * users.length)];
            if (!randomUser._id.equals(user._id)) {
                following.add(randomUser._id.toString());
            }
        }
        const followingIds = Array.from(following).map((id) => new mongoose.Types.ObjectId(id));
        await User.findByIdAndUpdate(user._id, {
            $set: {
                following: followingIds,
            },
        });
        await User.updateMany({
            _id: {
                $in: followingIds,
            },
        }, {
            $addToSet: {
                followers: user._id,
            },
        });
    }
    console.log("Follow relationships created");
}
async function seed() {
    try {
        await connectDB();
        console.log("Clearing existing data...");
        await Comment.deleteMany({});
        await Post.deleteMany({});
        await User.deleteMany({});
        console.log("Existing data cleared");
        const users = await seedUsers();
        const posts = await seedPosts(users);
        await seedComments(users, posts);
        await seedFollowers(users);
        console.log("\n==============================");
        console.log("Database seeding completed!");
        console.log("==============================");
        console.log(`Users: ${users.length}`);
        console.log(`Posts: ${posts.length}`);
        console.log(`Comments: ${NUMBER_OF_COMMENTS}`);
        console.log("==============================\n");
        await mongoose.connection.close();
        process.exit(0);
    }
    catch (error) {
        console.error("Seeding failed:", error);
        await mongoose.connection.close();
        process.exit(1);
    }
}
seed();
//# sourceMappingURL=index.js.map
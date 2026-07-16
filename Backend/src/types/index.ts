import bcrypt from 'bcrypt'
import jwt, { SignOptions, Secret } from 'jsonwebtoken';
import { Document } from 'mongodb';
import mongoose from 'mongoose';


export interface IUser {
    username: string,
    email: string,
    password: string,
    bio?: string,
    profilePic: string
    post: mongoose.Types.ObjectId;
    followers: mongoose.Types.ObjectId;
    following: mongoose.Types.ObjectId;
    refreshToken?: string
}

export interface IUserMethods {
    isPasswordCorrect(password: string): Promise<boolean>
    generateAccessToken(): string,
    generateRefreshToken(): string,

}

export interface IUserDocument extends IUser, Document, IUserMethods { }



export interface IPost {
    content: string;
    image?: string;
    owner: mongoose.Types.ObjectId;
    comment: mongoose.Types.ObjectId[];
    likes: mongoose.Types.ObjectId[];
}


export interface IPostDocument extends IPost, Document{}


export interface IComment {
    post: mongoose.Types.ObjectId,
    comment: string,
    commentedBy: mongoose.Types.ObjectId
}

export interface ICommentDocument extends IComment, Document{}

export interface ILike {
    post    : mongoose.Types.ObjectId;
    likedBy : mongoose.Types.ObjectId[];
}

export interface ILikeDocument extends ILike, Document{}

import mongoose, { Model } from "mongoose";
import { timeStamp } from "node:console";
import { ICommentDocument } from "../types";

const commentSchema = new mongoose.Schema<ICommentDocument, Model<ICommentDocument>>(
    {
        
        comment: {
            type: String,
            required: true
        },

        post: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Post'
        },
        commentedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },


    },{
    timestamps: true
}
);


export const Comment = mongoose.model<ICommentDocument>('Comment',commentSchema);
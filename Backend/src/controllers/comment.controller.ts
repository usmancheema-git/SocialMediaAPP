import { Request, Response } from "express";
import '../utils/ApiResponse';
import { ApiError } from "../utils/ApiError";
import { Comment } from "../models/comment.model";
import { Post } from "../models/post.model";
import { ApiResponse } from "../utils/ApiResponse";
import mongoose from "mongoose";
export const createComment = async (req: Request, res: Response) => {
    try {
        const { postId } = req.params;
        const userId = req.user?._id;
        const { comment } = req.body;
        if (!userId) {
            throw new ApiError(404, 'owner id not  found');
        }

        if (!postId) {
            throw new ApiError(404, 'post id not found');
        }

        if (!comment || comment === "") {
            throw new ApiError(404, 'comment is required ');
        }

        const post = await Post.findById(postId);

        if (!post) {
            throw new ApiError(404, 'post id not found');
        }
        const createdComment = await Comment.create({
            comment,
            post: post.id,
            commentedBy: userId

        });

        post.comments.push(createdComment);
        post.save({ validateBeforeSave: false });

        return res.status(201).json(new ApiResponse(200, createdComment, 'Comment created successfuly'))

    } catch (error: unknown) {
        console.error("Error:", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
                errors: []
            })
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            errors: []
        });
    }
}


export const getCommentByPostId = async (req: Request, res: Response) => {
    try {
        const postId = req.params.postId;
        console.log(typeof postId.length);

        const comments = await Comment.find({
            post: postId

        })
        console.log(comments);

        return res.status(201).json(new ApiResponse(200, comments, 'Comment fetched successfuly'))

    } catch (error: unknown) {
        console.error("Error:", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
                errors: []
            })
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            errors: []
        });

    }
}



// export const deleteComment = async (req: Request, res: Response) => {
//     try {
        
//         const userId =  req.user?._id;
//         const {postid,commentId} = req.params;
//         // console.log(typeof postId.length);

//         if (!userId) {
//             throw new ApiError(404, 'owner id not  found');
//         }


//         if (!commentId) {
//             throw new ApiError(404, 'owner id not  found');
//         }

//         const post =    await Post.findById(postid);
        
//         if (!post) {
//             throw new ApiError(404, 'post not  found');
//         }
        
        
//         if (!post.owner.equals(userId)) {
//             // throw new ApiError(404, 'post not  found');
//             const comment = await Comment.findByIdAndDelete(commentId);
//         }

//         // const comments = await Comment.findOneAndDelete({
//         //     _id:commentId,
//         //     commentedBy:userId
//         // })
//         // console.log(comments);

//         return res.status(201).json(new ApiResponse(200 , 'Comment fetched successfuly'))

//     } catch (error: unknown) {
//         console.error("Error:", error);
//         if (error instanceof ApiError) {
//             return res.status(error.statusCode).json({
//                 success: false,
//                 message: error.message,
//                 errors: []
//             })
//         }

//         return res.status(500).json({
//             success: false,
//             message: "Internal Server Error",
//             errors: []
//         });

//     }
// }


export const deleteComment = async (req: Request, res: Response) => {
    try {
        const { commentId } = req.params;

        const userId = req.user?._id; 

        const deletedComment = await Comment.findOneAndDelete({
            _id: commentId,
            commentedBy: userId
        });

        if (!deletedComment) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this comment"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};
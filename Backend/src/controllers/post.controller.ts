import { ApiError } from "../utils/ApiError";
import { Request, Response } from "express";
import { v2 as cloudinary } from 'cloudinary';
import { uploadOnCloudinary } from "../utils/cloudinary";
import { User } from "../models/user.model";
import { Post } from "../models/post.model";
import { ApiResponse } from "../utils/ApiResponse";
import mongoose from "mongoose";

// createPost

// getAllPosts

// getPostById

// getUserPosts

// updatePost

// deletePost


export const createPost = async (req: Request, res: Response) => {
    try {
        let imageLocalPath: string | undefined;
        let image: string | undefined;
        let post: any;

        if (req.file?.path) {
            imageLocalPath = req.file.path;
            const uploadedImage = await uploadOnCloudinary(imageLocalPath);
            if (uploadedImage) {
                image = uploadedImage;
            }
        }

        const { content } = req.body;
        const userid = req.user?._id;

        if (!content) {
            throw new ApiError(400, ' hello content is missing');

        }
        const user = await User.findById(userid);
        if (!user) {
            throw new ApiError(404, 'user not found');
        }

        const postData: { content: string; owner: string | undefined; image?: string } = {
            content,
            owner: userid,
        };

        if (image) {
            postData.image = image;
        }

        post = await Post.create(postData);



        return res.status(201).json(new ApiResponse(201, { msg: post }, ' post created successfuly '));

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
};


export const getAllPosts = async (req: Request, res: Response) => {
    try {
        // const userid =  req.user?._id;
        const posts = await Post.find();
        return res.status(200).json(new ApiResponse(201, { msg: posts }, ' post fetched successfuly '));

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


export const getPostById = async (req: Request, res: Response) => {
    try {
        const { postid } = req.params;
        const posts = await Post.findById(postid);

        if (!posts) {
            throw new ApiError(404, "Post not found");
        }
        return res.status(200).json(new ApiResponse(200, { msg: posts }, ` post ${postid}fetched successfuly`));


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

export const getAllPostsForHome = async (req: Request, res: Response) => {
    try {

        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
        const skip = (page - 1) * limit;

        const userId = req.user?._id;
        if (!userId) {
        }

        const posts = await Post.aggregate([

            {
                $sort: { createdAt: -1 },
            },

            {
                $skip:skip
            },

            
            {
                $limit:limit
            },

            

            {
                $lookup: {
                    from: "users",
                    localField: "owner",
                    foreignField: "_id",
                    as: "owner",
                },
            },
            {
                $unwind: {
                    path: "$owner",
                    preserveNullAndEmptyArrays: true,
                },
            },
            {
                $project: {
                    "owner.password": 0,
                    "owner.refreshToken": 0,
                    "owner.__v": 0,
                },
            },
            {
                $lookup: {
                    from: "comments",
                    localField: "comments",
                    foreignField: "_id",
                    as: "comments",
                },
            },
            {
                $lookup: {
                    from: "users",
                    localField: "comments.commentedBy",
                    foreignField: "_id",
                    as: "commentUsers",
                },
            },
            {
                $addFields: {
                    comments: {
                        $map: {
                            input: "$comments",
                            as: "comment",
                            in: {
                                _id: "$$comment._id",
                                comment: "$$comment.comment",
                                createdAt: "$$comment.createdAt",
                                commentedBy: {
                                    $let: {
                                        vars: {
                                            user: {
                                                $arrayElemAt: [
                                                    {
                                                        $filter: {
                                                            input: "$commentUsers",
                                                            as: "user",
                                                            cond: {
                                                                $eq: ["$$user._id", "$$comment.commentedBy"],
                                                            },
                                                        },
                                                    },
                                                    0,
                                                ],
                                            },
                                        },
                                        in: {
                                            _id: "$$user._id",
                                            username: "$$user.username",
                                            profileImage: "$$user.profileImage",
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },

            //ONLY NEW PART (LIKES)
            {
                $addFields: {
                    commentsCount: {
                        $size: {
                            $ifNull: ["$comments", []]
                        }
                    },
                    likeCount: {
                        $size: {
                            $ifNull: ["$likes", []]
                        }
                    }
                }
            },

            {
                $project: {
                    commentUsers: 0,
                    __v: 0,
                    // keep likes if frontend needs it
                    // remove this line if you want full likes array
                    // likes: 1
                },
            },
            
        ]);

        // console.log(posts);

            console.log(posts);
            
        return res.status(200).json(new ApiResponse(200, { posts,pagination:{page,
                        limit,
                        count: posts.length,
                        hasMore: posts.length === limit,} }, 'post Fetched successfuly'));
        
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


// export const getuserPosts = async (req: Request, res: Response) => {
//     try {
//         const { username } = req.params;

//         if (!username) {
//             throw new ApiError(404, "Username not found");
//         }

//         const posts = await Post.aggregate([
//             {
//                 $lookup: {
//                     from: "users",
//                     localField: "owner",
//                     foreignField: "_id",
//                     as: "owner",
//                 },
//             },
//             {
//                 $unwind:{path: "$owner" ,    preserveNullAndEmptyArrays: true},

//             },
//             {
//                 $match: {
//                     "owner.username": username,
//                 },
//             },
//             {
//                 $project: {
//                     content: 1,
//                     image: 1,
//                     createdAt: 1,
//                     comments: 1,
//                     commentCount: {
//                         $size: "$comments",[]
//                     },
//                     owner: {
//                         _id: "$owner._id",
//                         username: "$owner.username",
//                         profileImage: "$owner.profileImage",
//                     },
//                 },
//             },
//             {
//                 $sort: {
//                     createdAt: -1,
//                 },
//             },
//         ]);

//         return res
//             .status(200)
//             .json(new ApiResponse(200, posts, "User posts fetched successfully"));
//     } catch (error: unknown) {
//         console.error(error);

//         if (error instanceof ApiError) {
//             return res.status(error.statusCode).json({
//                 success: false,
//                 message: error.message,
//                 errors: [],
//             });
//         }

//         return res.status(500).json({
//             success: false,
//             message: "Internal Server Error",
//             errors: [],
//         });
//     }
// };

export const getuserPosts = async (req: Request, res: Response) => {
    try {
        const { username } = req.params;

        if (!username) {
            throw new ApiError(404, "username not found");
        }


        const posts = await Post.aggregate([
            //Join owner
            {
                $lookup: {
                    from: "users",
                    localField: "owner",
                    foreignField: "_id",
                    as: "owner",
                },
            },
            { $unwind: "$owner" },

            //Match by username
            {
                $match: {
                    "owner.username": username,
                },
            },

            //Join comments
            {
                $lookup: {
                    from: "comments",
                    localField: "comments",
                    foreignField: "_id",
                    as: "comments",
                },
            },

            //Join comment users
            {
                $lookup: {
                    from: "users",
                    localField: "comments.commentedBy",
                    foreignField: "_id",
                    as: "commentUsers",
                },
            },

            // Shape comments
            {
                $addFields: {
                    comments: {
                        $map: {
                            input: "$comments",
                            as: "comment",
                            in: {
                                _id: "$$comment._id",
                                comment: "$$comment.comment",
                                createdAt: "$$comment.createdAt",
                                commentedBy: {
                                    $let: {
                                        vars: {
                                            user: {
                                                $arrayElemAt: [
                                                    {
                                                        $filter: {
                                                            input: "$commentUsers",
                                                            as: "user",
                                                            cond: {
                                                                $eq: ["$$user._id", "$$comment.commentedBy"],
                                                            },
                                                        },
                                                    },
                                                    0,
                                                ],
                                            },
                                        },
                                        in: {
                                            _id: "$$user._id",
                                            username: "$$user.username",
                                            profileImage: "$$user.profileImage",
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },

            // ensure likes always exists + counts
            {
                $addFields: {
                    likes: { $ifNull: ["$likes", []] },
                },
            },
            {
                $addFields: {
                    commentCount: { $size: "$comments" },
                    likeCount: { $size: "$likes" },
                },
            },

            // Final projection
            {
                $project: {
                    content: 1,
                    image: 1,
                    video: 1,
                    createdAt: 1,
                    commentCount: 1,
                    likeCount: 1,
                    likes: 1,
                    comments: 1,
                    owner: {
                        _id: "$owner._id",
                        username: "$owner.username",
                        profileImage: "$owner.profileImage",
                    },
                },
            },

            { $sort: { createdAt: -1 } },
        ]);


        return res
            .status(200)
            .json(new ApiResponse(200, posts, "user posts fetched successfully"));
    } catch (error: unknown) {
        console.error("Error: ", error);

        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
                errors: error.errors,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            errors: [],
        });
    }
};

export const updatePostContent = async (req: Request, res: Response) => {
    try {
        console.log("update route hit");
        const userid = req.user?._id;
        const { postid } = req.params;
        const { content } = req.body;

        if (!content || content === "") {
            throw new ApiError(404, 'content is required and it cannot be empty');
        }


        if (!userid) {
            throw new ApiError(404, 'owner not  found');
        }

        if (!postid) {
            throw new ApiError(404, 'post id not found');
        }

        const post = await Post.findById(postid);

        if (!post) {
            throw new ApiError(404, ' post not found');

        }

        if (!(post.owner._id.equals(userid))) {
            throw new ApiError(404, ' you are not uthorized to do this action');

        }

        post.content = content;
        post.save({ validateBeforeSave: false });
        return res.status(200).json(new ApiResponse(200, post, `  post updated successfuly`));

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


export const deletePost = async (req: Request, res: Response) => {
    try {
        const { postid } = req.params;
        const userid = req.user?._id;

        if (!userid) {
            throw new ApiError(404, ' owner not  found');
        }

        if (!postid) {
            throw new ApiError(404, 'post id not found');
        }

        const deletedpost = await Post.findByIdAndDelete({
            _id: postid,
            // owner: userid
        }
        );

        if (!deletedpost) {
            throw new ApiError(401, 'post not found');

        }

        if (!deletedpost.owner._id.equals(userid)) {
            throw new ApiError(401, ' you are not uthorized to perform  this action');

        }

        return res.status(200).json(new ApiResponse(200, null, "post deleted successfuly"));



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


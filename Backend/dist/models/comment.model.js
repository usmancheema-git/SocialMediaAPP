import mongoose from "mongoose";
const commentSchema = new mongoose.Schema({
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
}, {
    timestamps: true
});
export const Comment = mongoose.model('Comment', commentSchema);
//# sourceMappingURL=comment.model.js.map
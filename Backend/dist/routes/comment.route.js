import express from 'express';
import { createComment, getCommentByPostId, deleteComment } from '../controllers/comment.controller';
import { verifyJWT } from '../middlewares/Jwt.middleware';
const router = express.Router();
router.get("/test", (req, res) => {
    res.send("test");
});
router.route('/comments/:postId').post(verifyJWT, createComment);
router.route('/all/:postId').get(verifyJWT, getCommentByPostId);
router.route('/comments/:commentId').delete(verifyJWT, deleteComment);
export default router;
//# sourceMappingURL=comment.route.js.map
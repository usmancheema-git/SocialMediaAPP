import express from 'express';
import { 
    createPost,
    getPostById,
    getAllPostsForHome,
    getuserPosts,
    updatePostContent,
    deletePost
} from "../controllers/post.controller";
import { upload } from '../middlewares/multer.middleware';
import { verifyJWT } from '../middlewares/Jwt.middleware';
import { defaultMaxListeners } from 'node:events';
const router = express.Router();
router.use(verifyJWT);
router.get("/test", (req, res) => {
    console.log('lllalalla');
    
    res.json("route working");
});
router.patch("/update-post-content/:postid", (req, res) => {
    console.log("route matched");
    res.json({
        message: "route working",
        id: req.params.postid
    });
});
router.post("/create-post",verifyJWT , upload.single('image'),createPost);
router.get("/all-posts", verifyJWT , getAllPostsForHome);
router.get('/users-posts/:username',getuserPosts)
router.route('/update-post-content/:postid').patch(verifyJWT,updatePostContent);
router.route('/delete-post/:postid').delete(verifyJWT,deletePost);

router.get("/:postid", getPostById);

// router.get("/user/:userId", getUserPosts);
// router.patch("/:id", updatePost);
// router.delete("/:id", deletePost);

export default router;
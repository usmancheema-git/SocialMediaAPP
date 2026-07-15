import express from 'express';
const router = express.Router();
router.get("/test", (req, res) => {
    console.log('lllalalla');
    res.json("route working");
});
// router.route('').post(createComment)
export default router;
//# sourceMappingURL=comment.route.js.map
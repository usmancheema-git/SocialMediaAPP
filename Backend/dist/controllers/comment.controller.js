import '../utils/ApiResponse';
import { ApiError } from "../utils/ApiError";
export const createComment = async (req, res) => {
    try {
    }
    catch (error) {
        console.error("Error:", error);
        if (error instanceof ApiError) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
                errors: []
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            errors: []
        });
    }
};
//# sourceMappingURL=comment.controller.js.map
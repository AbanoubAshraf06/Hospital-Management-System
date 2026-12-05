export const csrfMiddleware = (req, res, next) => {
    const origin = req.get("Origin");
    const allowedOrigin = process.env.FRONTEND_URL;

    if (!allowedOrigin || origin !== allowedOrigin) {
        return res.status(403).json({
            message: "Request origin is not allowed"
        });
    }

    next();
};
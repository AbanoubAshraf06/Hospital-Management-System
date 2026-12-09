export class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}

export const errorMiddleware = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            message: err.message
        });
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Invalid JSON"
        });
    }

    if (process.env.NODE_ENV === "development") {
        console.error({
         name: err.name,
         code: err.code,
         message: err.message,
         stack: err.stack
        });
    } else {
        console.error("Unexpected error:", err.code || err.name);
    }

    return res.status(500).json({
        message: "Internal server error"
    });
};
import * as icuRoomsService from "./icu-rooms.service.js";

// Get All ICU Rooms
export const getAllICURooms = async (req, res, next) => {

    try {

        const rooms =
            await icuRoomsService.getAllICURooms();

        return res.status(200).json({
            message: "ICU rooms retrieved successfully",
            data: rooms
        });

    } catch (error) {

        next(error);
    }
};
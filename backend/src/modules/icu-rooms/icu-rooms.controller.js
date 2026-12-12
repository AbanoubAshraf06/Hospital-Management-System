import * as icuRoomsService
    from "./icu-rooms.service.js";


import {
    icuRoomParamsSchema
} from "./icu-rooms.schema.js";


// Get All ICU Rooms
export const getIcuRooms = async (req, res, next) => {

    try {

        const rooms =
            await icuRoomsService.getIcuRooms();

        return res.status(200).json({
            message: "ICU rooms retrieved successfully",
            data: rooms
        });

    } catch (error) {

        next(error);

    }
};


// Create ICU Room
export const createIcuRoom = async (req, res, next) => {

    try {

        const room =
            await icuRoomsService.createIcuRoom(req.body);

        return res.status(201).json({

            message: "ICU room created successfully",

            data: room

        });

    } catch (error) {

        next(error);

    }
};

// Update ICU Room
export const updateIcuRoom = async (req, res, next) => {

    try {

        const parsed =
            icuRoomParamsSchema.safeParse(req.params);


        if (!parsed.success) {

            return res.status(400).json({

                message: "Invalid ICU room ID"

            });
        }


        const { roomId } = parsed.data;


        await icuRoomsService.updateIcuRoom(
            roomId,
            req.body
        );


        return res.status(200).json({

            message: "ICU room updated successfully"

        });


    } catch (error) {

        next(error);

    }
};


// Delete ICU Room
export const deleteIcuRoom = async (req, res, next) => {

    try {

        const parsed =
            icuRoomParamsSchema.safeParse(req.params);


        if (!parsed.success) {

            return res.status(400).json({

                message: "Invalid ICU room ID"

            });
        }


        const { roomId } = parsed.data;


        await icuRoomsService.deleteIcuRoom(roomId);


        return res.status(200).json({

            message: "ICU room deleted successfully"

        });


    } catch (error) {

        next(error);

    }
};


// Get ICU Rooms for Doctor
export const getDoctorICURooms = async (
    req,
    res,
    next
) => {

    try {

        const rooms =
            await icuRoomsService.getDoctorICURooms();

        return res.status(200).json({

            message: "ICU rooms retrieved successfully",

            data: rooms

        });

    } catch (error) {

        next(error);

    }

};
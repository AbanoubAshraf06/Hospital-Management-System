import * as icuRoomsRepository
    from "./icu-rooms.repository.js";

import { AppError } from "../../middlewares/error.middleware.js";

// Get All ICU Rooms
export const getIcuRooms = async () => {

    const rooms =
        await icuRoomsRepository.getIcuRooms();

    return rooms.map(room => ({
        ...room,
        price_per_day: Number(room.price_per_day)
    }));
};


// Create ICU Room
export const createIcuRoom = async (data) => {

    const room =
        await icuRoomsRepository.createIcuRoom(data);

    if (!room) {

        throw new AppError(
            "ICU room already exists on this floor",
            409
        );
    }

    return {
        ...room,
        price_per_day: Number(room.price_per_day),
        nurses_count: 0,
        nurses: []
    };
};


// Update ICU Room
export const updateIcuRoom = async (roomId, data) => {

    const result =
        await icuRoomsRepository.updateIcuRoom(
            roomId,
            data
        );


    if (result === "ROOM_NOT_FOUND") {

        throw new AppError(
            "ICU room not found",
            404
        );
    }


    if (result === "INVALID_CAPACITY") {

        throw new AppError(
            "Capacity cannot be less than occupied beds",
            409
        );
    }


    if (result === "DUPLICATE_ROOM") {

        throw new AppError(
            "ICU room already exists on this floor",
            409
        );
    }
};

// Delete ICU Room
export const deleteIcuRoom = async (roomId) => {

    const result =
        await icuRoomsRepository.deleteIcuRoom(roomId);


    if (result === "ROOM_NOT_FOUND") {

        throw new AppError(
            "ICU room not found",
            404
        );
    }


    if (result === "ROOM_OCCUPIED") {

        throw new AppError(
            "ICU room cannot be deleted while it has occupied beds",
            409
        );
    }


    if (result === "HAS_ACTIVE_ADMISSIONS") {

        throw new AppError(
            "ICU room cannot be deleted while it has active admissions",
            409
        );
    }


    if (result === "CONCURRENT_UPDATE") {

        throw new AppError(
            "Data changed during deletion. Please refresh and try again",
            409
        );
    }
};




// Get ICU Rooms for Doctor
export const getDoctorICURooms = async () => {

    const rooms =
        await icuRoomsRepository.getDoctorICURooms();

    return rooms.map(room => ({

        ...room,

        price_per_day:
            Number(room.price_per_day)

    }));

};
import * as icuRoomsRepository from "./icu-rooms.repository.js";

// Get All ICU Rooms
export const getAllICURooms = async () => {

    return await icuRoomsRepository.getAllICURooms();
};
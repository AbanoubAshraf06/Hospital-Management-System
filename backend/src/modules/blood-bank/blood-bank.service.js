import * as bloodBankRepository from "./blood-bank.repository.js";

// Get All Blood Bags
export const getAllBloodBags = async () => {

    return await bloodBankRepository.getAllBloodBags();
};

// Register New Blood Bag
export const createBloodBag = async (data) => {

    return await bloodBankRepository.createBloodBag(data);
};
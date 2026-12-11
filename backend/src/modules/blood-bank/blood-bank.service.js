import * as bloodBankRepository from "./blood-bank.repository.js";

// Get All Blood Bags
export const getAllBloodBags = async () => {

    return await bloodBankRepository.getAllBloodBags();
};
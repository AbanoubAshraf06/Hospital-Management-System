import * as insuranceRepository from "./insurance.repository.js";

export const getAllInsurance = async () => {

    return await insuranceRepository.getAllInsurance();
};
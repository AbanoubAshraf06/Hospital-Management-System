import * as departmentsRepository from "./departments.repository.js";

export const getAllDepartments = async () => {

    return await departmentsRepository.getAllDepartments();
};
import * as departmentsRepository from "./departments.repository.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Departments
export const getAllDepartments = async () => {

    const departments =
        await departmentsRepository.getAllDepartments();

    return departments.map(department => ({

        ...department,

        price: Number(department.price)

    }));
};

// Create Department
export const createDepartment = async (data) => {

    try {

        await departmentsRepository.createDepartment(data);

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "department_name_key"
        ) {

            throw new AppError(
                "Department name already exists",
                409
            );
        }

        throw error;
    }
};

// Update Department
export const updateDepartment = async (departmentId, data) => {

    try {

        const result =
            await departmentsRepository.updateDepartment(
                departmentId,
                data
            );

        if (result === "DEPARTMENT_NOT_FOUND") {

            throw new AppError(
                "Department not found",
                404
            );
        }

        if (result === "DOCTOR_NOT_FOUND") {

            throw new AppError(
                "Doctor not found",
                404
            );
        }

        if (result === "INVALID_MANAGER_DEPARTMENT") {

            throw new AppError(
                "Manager must belong to the same department",
                409
            );
        }

    } catch (error) {

        if (
            error.code === "23505" &&
            error.constraint === "department_name_key"
        ) {

            throw new AppError(
                "Department name already exists",
                409
            );
        }

        if (
            error.code === "23505" &&
            error.constraint === "department_manager_dr_id_key"
        ) {

            throw new AppError(
                "Doctor is already managing another department",
                409
            );
        }

        throw error;
    }
};

// Get Department Doctors
export const getDepartmentDoctors = async (departmentId) => {

    const result =
        await departmentsRepository.getDepartmentDoctors(
            departmentId
        );

    if (!result) {

        throw new AppError(
            "Department not found",
            404
        );
    }

    return result.doctors;
};

// Delete Department
export const deleteDepartment = async (departmentId) => {

    const result =
        await departmentsRepository.deleteDepartment(
            departmentId
        );

    if (result === "NOT_FOUND") {

        throw new AppError(
            "Department not found",
            404
        );
    }

    if (result === "HAS_DOCTORS") {

        throw new AppError(
            "Department cannot be deleted while it has assigned doctors or a manager",
            409
        );
    }

    if (result === "HAS_PACKAGES") {

        throw new AppError(
            "Department cannot be deleted while linked to health packages",
            409
        );
    }
};
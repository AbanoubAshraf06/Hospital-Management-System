import * as departmentsService from "./departments.service.js";
import { departmentIdSchema } from "./departments.schema.js";
import { AppError } from "../../middlewares/error.middleware.js";

// Get All Departments
export const getAllDepartments = async (req, res, next) => {

    try {

        const departments =
            await departmentsService.getAllDepartments();

        return res.status(200).json({
            message: "Departments retrieved successfully",
            data: departments
        });

    } catch (error) {

        next(error);
    }
};

// Create Department
export const createDepartment = async (req, res, next) => {

    try {

        await departmentsService.createDepartment(req.body);

        return res.status(201).json({
            message: "Department created successfully"
        });

    } catch (error) {

        next(error);
    }
};

// Update Department
export const updateDepartment = async (req, res, next) => {

    try {

        const result = departmentIdSchema.safeParse(
            req.params.departmentId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid department ID",
                400
            );
        }

        await departmentsService.updateDepartment(
            result.data,
            req.body
        );

        return res.status(200).json({
            message: "Department updated successfully"
        });

    } catch (error) {

        next(error);
    }
};


// Get Department Doctors
export const getDepartmentDoctors = async (req, res, next) => {

    try {

        const result = departmentIdSchema.safeParse(
            req.params.departmentId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid department ID",
                400
            );
        }

        const doctors =
            await departmentsService.getDepartmentDoctors(
                result.data
            );

        return res.status(200).json({
            message: "Department doctors retrieved successfully",
            data: doctors
        });

    } catch (error) {

        next(error);
    }
};

// Delete Department
export const deleteDepartment = async (req, res, next) => {

    try {

        const result = departmentIdSchema.safeParse(
            req.params.departmentId
        );

        if (!result.success) {

            throw new AppError(
                "Invalid department ID",
                400
            );
        }

        await departmentsService.deleteDepartment(
            result.data
        );

        return res.status(200).json({
            message: "Department deleted successfully"
        });

    } catch (error) {

        next(error);
    }
};
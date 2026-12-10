import * as departmentsService from "./departments.service.js";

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
import * as statisticsService
    from "./statistics.service.js";

// Get Admin Statistics

export const getAdminStatistics = async (req, res, next) => {

    try {

        const statistics =
            await statisticsService.getAdminStatistics();


        return res.status(200).json({

            message: "Statistics retrieved successfully",

            data: statistics

        });


    } catch (error) {

        next(error);

    }

};
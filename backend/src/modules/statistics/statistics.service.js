import * as statisticsRepository
    from "./statistics.repository.js";

// Get Admin Statistics

export const getAdminStatistics = async () => {

    return await
        statisticsRepository.getAdminStatistics();

};
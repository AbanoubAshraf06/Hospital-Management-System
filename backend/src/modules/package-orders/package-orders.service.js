import * as packageOrdersRepository
    from "./package-orders.repository.js";


// Get All Unpaid Package Orders

export const getUnpaidPackageOrders = async () => {

    const orders =
        await packageOrdersRepository.getUnpaidPackageOrders();

    return orders.map(order => ({

        ...order,

        price: Number(order.price),

        total_sessions: Number(order.total_sessions),

        reward_discount_percent:
            order.reward_discount_percent === null
                ? null
                : Number(order.reward_discount_percent),

        insurance_percent:
            Number(order.insurance_percent),

        discount_percent:
            order.discount_percent === null
                ? null
                : Number(order.discount_percent),

        discount_amount:
            order.discount_amount === null
                ? null
                : Number(order.discount_amount),

        final_price:
            order.final_price === null
                ? null
                : Number(order.final_price)

    }));
};
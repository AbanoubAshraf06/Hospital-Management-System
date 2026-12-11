import * as paymentsRepository
    from "./payments.repository.js";

// Get All Payments
export const getAllPayments = async () => {

    const payments =
        await paymentsRepository.getAllPayments();

    return payments.map(payment => ({

        ...payment,

        paid_amount: Number(payment.paid_amount)

    }));

};
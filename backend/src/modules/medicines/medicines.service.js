import * as medicinesRepository from "./medicines.repository.js";


// Get All Medicines
export const getAllMedicines = async () => {

    const medicines = await medicinesRepository.getAllMedicines();

    return medicines.map(medicine => ({
        ...medicine,
        price: Number(medicine.price)
    }));
};
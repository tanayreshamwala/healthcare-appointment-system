import Doctor from '../models/Doctor.js';

/**
 * Create a new doctor
 */
export const createDoctor = async (req, res, next) => {
  try {
    const { name, specialization } = req.body;

    const doctor = await Doctor.create({
      name,
      specialization: specialization || ''
    });

    res.status(201).json({
      success: true,
      data: doctor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all doctors
 */
export const getDoctors = async (req, res, next) => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors
    });
  } catch (error) {
    next(error);
  }
};


import mongoose from 'mongoose';
import {
  Clinic,
  Doctor,
  Appointment,
  Patient,
  User,
} from '../models';

const toObjectId = (id: string) => new mongoose.Types.ObjectId(id);

export class AnalyticsService {
  static async getSuperAdminAnalytics() {
    const [
      totalClinics,
      activeClinics,
      pendingClinics,
      totalDoctors,
      totalAppointments,
      totalPatients,
      appointmentsByDay,
      clinicsByStatus,
    ] = await Promise.all([
      Clinic.countDocuments(),
      Clinic.countDocuments({ status: 'approved' }),
      Clinic.countDocuments({ status: 'pending' }),
      Doctor.countDocuments(),
      Appointment.countDocuments(),
      Patient.countDocuments(),
      this.getAppointmentsByDay(14),
      Clinic.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const revenueData = await this.getRevenueByDay(14);
    const patientGrowth = await this.getPatientGrowth(14, undefined, true);

    return {
      overview: {
        totalClinics,
        activeClinics,
        pendingClinics,
        totalDoctors,
        totalAppointments,
        totalPatients,
      },
      appointmentsByDay,
      revenueByDay: revenueData,
      patientGrowth,
      clinicsByStatus: clinicsByStatus.map((s) => ({
        status: s._id,
        count: s.count,
      })),
    };
  }

  static async getClinicAnalytics(clinicId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalDoctors,
      totalStaff,
      totalPatients,
      todayAppointments,
      completedToday,
      inQueueToday,
      appointmentsByDay,
      doctorStats,
    ] = await Promise.all([
      Doctor.countDocuments({ clinicId }),
      User.countDocuments({ clinicId, role: { $in: ['receptionist'] } }),
      Patient.countDocuments({ clinicId }),
      Appointment.countDocuments({
        clinicId,
        appointmentDate: { $gte: today, $lt: tomorrow },
      }),
      Appointment.countDocuments({
        clinicId,
        appointmentDate: { $gte: today, $lt: tomorrow },
        status: 'completed',
      }),
      Appointment.countDocuments({
        clinicId,
        appointmentDate: { $gte: today, $lt: tomorrow },
        status: 'in_queue',
      }),
      this.getAppointmentsByDay(14, clinicId),
      this.getDoctorStats(clinicId),
    ]);

    const revenueData = await this.getRevenueByDay(14, clinicId);
    const patientGrowth = await this.getPatientGrowth(14, clinicId, true);

    return {
      overview: {
        totalDoctors,
        totalStaff,
        totalPatients,
        todayAppointments,
        completedToday,
        inQueueToday,
      },
      appointmentsByDay,
      revenueByDay: revenueData,
      patientGrowth,
      doctorStats,
    };
  }

  static async getAppointmentsByDay(days: number, clinicId?: string) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);

    const match: Record<string, unknown> = {
      appointmentDate: { $gte: startDate },
    };
    if (clinicId) match.clinicId = toObjectId(clinicId);

    const data = await Appointment.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$appointmentDate' },
          },
          count: { $sum: 1 },
          revenue: { $sum: '$fee' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const result = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split('T')[0];
      const found = data.find((item) => item._id === key);
      result.push({
        date: key,
        appointments: found?.count || 0,
        revenue: found?.revenue || 0,
      });
    }
    return result;
  }

  static async getRevenueByDay(days: number, clinicId?: string) {
    const appointments = await this.getAppointmentsByDay(days, clinicId);
    return appointments.map((a) => ({
      date: a.date,
      revenue: a.revenue,
    }));
  }

  static async getPatientGrowth(days: number, clinicId?: string, cumulative = false) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days + 1);
    startDate.setHours(0, 0, 0, 0);

    const match: Record<string, unknown> = {
      createdAt: { $gte: startDate },
    };
    if (clinicId) match.clinicId = toObjectId(clinicId);

    const data = await Patient.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const result = [];
    let runningTotal = 0;
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split('T')[0];
      const found = data.find((item) => item._id === key);
      const daily = found?.count || 0;
      runningTotal += daily;
      result.push({
        date: key,
        patients: cumulative ? runningTotal : daily,
        newPatients: daily,
      });
    }
    return result;
  }

  static async getDoctorStats(clinicId: string) {
    const stats = await Appointment.aggregate([
      {
        $match: {
          clinicId: toObjectId(clinicId),
          status: 'completed',
        },
      },
      {
        $group: {
          _id: '$doctorId',
          appointments: { $sum: 1 },
          revenue: { $sum: '$fee' },
        },
      },
      { $sort: { appointments: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'doctors',
          localField: '_id',
          foreignField: '_id',
          as: 'doctor',
        },
      },
      { $unwind: '$doctor' },
      {
        $lookup: {
          from: 'users',
          localField: 'doctor.userId',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          doctorName: '$user.name',
          specialization: '$doctor.specialization',
          appointments: 1,
          revenue: 1,
        },
      },
    ]);

    return stats;
  }
}

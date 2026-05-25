import dotenv from 'dotenv';
import mongoose from 'mongoose';
import {
  User,
  Clinic,
  Branch,
  Doctor,
  Staff,
  Patient,
  Appointment,
  Prescription,
} from '../models';
import { generateAppointmentToken } from './tokenGenerator';

dotenv.config();

const firstNames = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Anita', 'Rohan', 'Kavya', 'Arjun', 'Meera'];
const lastNames = ['Sharma', 'Patel', 'Singh', 'Desai', 'Mehta', 'Reddy', 'Iyer', 'Gupta', 'Joshi', 'Nair'];
const cities = [
  { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
  { city: 'Delhi', state: 'Delhi', pincode: '110001' },
  { city: 'Bangalore', state: 'Karnataka', pincode: '560001' },
  { city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' },
  { city: 'Hyderabad', state: 'Telangana', pincode: '500001' },
];
const specializations = [
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Pediatrician',
  'Orthopedic',
  'Gynecologist',
];
const statuses = ['in_queue', 'in_progress', 'completed', 'cancelled'] as const;

const randomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomMobile = (base: number) => String(9000000000 + base).slice(0, 10);

const seed = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clinicx';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding...');

  await Promise.all([
    User.deleteMany({}),
    Clinic.deleteMany({}),
    Branch.deleteMany({}),
    Doctor.deleteMany({}),
    Staff.deleteMany({}),
    Patient.deleteMany({}),
    Appointment.deleteMany({}),
    Prescription.deleteMany({}),
  ]);

  // Super Admin
  await User.create({
    mobile: '9999999999',
    name: 'Super Admin',
    email: 'superadmin@clinicx.ai',
    role: 'super_admin',
    isActive: true,
  });

  const clinicDefs = [
    { name: 'HealthCare Plus Clinic', status: 'approved' as const, mobile: 9876543210 },
    { name: 'Apollo Wellness Center', status: 'approved' as const, mobile: 9876543220 },
    { name: 'City Care Hospital', status: 'approved' as const, mobile: 9876543230 },
    { name: 'New Life Medical Center', status: 'pending' as const, mobile: 9876543240 },
    { name: 'Sunrise Diagnostics', status: 'on_hold' as const, mobile: 9876543250 },
    { name: 'Metro Health Hub', status: 'rejected' as const, mobile: 9876543260 },
  ];

  let mobileCounter = 0;
  const allDoctors: { doc: typeof Doctor.prototype; userId: mongoose.Types.ObjectId }[] = [];
  const allPatients: (typeof Patient.prototype)[] = [];
  const allReceptionists: mongoose.Types.ObjectId[] = [];

  for (let c = 0; c < clinicDefs.length; c++) {
    const def = clinicDefs[c];
    const loc = cities[c % cities.length];
    const adminMobile = randomMobile(1000 + c * 10);

    const admin = await User.create({
      mobile: adminMobile,
      name: `Dr. ${randomItem(firstNames)} ${randomItem(lastNames)}`,
      email: `admin${c}@clinic.com`,
      role: 'clinic_admin',
      isActive: true,
    });

    const clinic = await Clinic.create({
      name: def.name,
      email: `info@${def.name.toLowerCase().replace(/\s/g, '')}.com`,
      phone: adminMobile,
      address: `${100 + c} Medical Street`,
      city: loc.city,
      state: loc.state,
      pincode: loc.pincode,
      status: def.status,
      adminId: admin._id,
      description: `Leading healthcare provider in ${loc.city}`,
      registrationNumber: `CLN-2024-${String(c + 1).padStart(3, '0')}`,
    });

    admin.clinicId = clinic._id;
    await admin.save();

    const branches = [];
    for (let b = 0; b < 2; b++) {
      branches.push(
        await Branch.create({
          clinicId: clinic._id,
          name: b === 0 ? 'Main Branch' : `Branch ${b + 1}`,
          address: `${200 + b} Health Road, ${loc.city}`,
          city: loc.city,
          phone: randomMobile(2000 + c * 20 + b),
          isActive: def.status === 'approved',
        })
      );
    }

    if (def.status !== 'approved') continue;

    for (let d = 0; d < 3; d++) {
      const docMobile = randomMobile(3000 + mobileCounter++);
      const docUser = await User.create({
        mobile: docMobile,
        name: `Dr. ${randomItem(firstNames)} ${randomItem(lastNames)}`,
        email: `doctor${mobileCounter}@clinic.com`,
        role: 'doctor',
        clinicId: clinic._id,
        branchId: branches[d % 2]._id,
        isActive: true,
      });

      const doctor = await Doctor.create({
        userId: docUser._id,
        clinicId: clinic._id,
        branchId: branches[d % 2]._id,
        specialization: specializations[d % specializations.length],
        qualification: 'MBBS, MD',
        experience: 5 + d * 3,
        consultationFee: 400 + d * 150,
        isAvailable: true,
      });
      allDoctors.push({ doc: doctor, userId: docUser._id });
    }

    const recMobile = randomMobile(4000 + c);
    const receptionist = await User.create({
      mobile: recMobile,
      name: `${randomItem(firstNames)} ${randomItem(lastNames)}`,
      email: `reception${c}@clinic.com`,
      role: 'receptionist',
      clinicId: clinic._id,
      branchId: branches[0]._id,
      isActive: true,
    });
    allReceptionists.push(receptionist._id);

    await Staff.create({
      userId: receptionist._id,
      clinicId: clinic._id,
      branchId: branches[0]._id,
      designation: 'Front Desk Executive',
      department: 'Reception',
      isActive: true,
    });

    await Staff.create({
      userId: (
        await User.create({
          mobile: randomMobile(5000 + c),
          name: `${randomItem(firstNames)} Staff`,
          role: 'receptionist',
          clinicId: clinic._id,
          isActive: true,
        })
      )._id,
      clinicId: clinic._id,
      designation: 'Nursing Staff',
      department: 'Operations',
      isActive: true,
    });

    for (let p = 0; p < 12; p++) {
      const regDate = new Date();
      regDate.setDate(regDate.getDate() - (p % 14));
      regDate.setHours(9 + (p % 8), 0, 0, 0);

      const patient = await Patient.create({
        clinicId: clinic._id,
        name: `${randomItem(firstNames)} ${randomItem(lastNames)}`,
        mobile: randomMobile(6000 + mobileCounter++),
        email: `patient${mobileCounter}@email.com`,
        age: 18 + Math.floor(Math.random() * 50),
        gender: randomItem(['male', 'female', 'other'] as const),
        address: `${p + 1} Patient Lane, ${loc.city}`,
        bloodGroup: randomItem(['A+', 'B+', 'O+', 'AB+', 'A-']),
        medicalHistory: p % 3 === 0 ? 'Hypertension' : undefined,
        registeredBy: receptionist._id,
        createdAt: regDate,
        updatedAt: regDate,
      });
      allPatients.push(patient);
    }
  }

  // Appointments — last 14 days for analytics
  let apptCount = 0;
  for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
    const date = new Date();
    date.setDate(date.getDate() - dayOffset);
    date.setHours(0, 0, 0, 0);

    const dayAppointments = 4 + Math.floor(Math.random() * 8);
    for (let a = 0; a < dayAppointments; a++) {
      const patient = randomItem(allPatients);
      const doctorEntry = allDoctors.find((d) => d.doc.clinicId.equals(patient.clinicId)) || allDoctors[0];
      const isToday = dayOffset === 0;
      let status: (typeof statuses)[number] = 'completed';
      if (isToday) {
        if (a === 0) status = 'in_queue';
        else if (a === 1) status = 'in_progress';
        else if (a === 2) status = 'in_queue';
        else status = randomItem(['completed', 'completed', 'cancelled']);
      }

      const appt = await Appointment.create({
        clinicId: patient.clinicId,
        branchId: doctorEntry.doc.branchId,
        patientId: patient._id,
        doctorId: doctorEntry.doc._id,
        token: generateAppointmentToken(apptCount),
        queueNumber: a + 1,
        appointmentDate: date,
        status,
        symptoms: randomItem(['Fever', 'Headache', 'Back pain', 'Routine checkup', 'Cough']),
        fee: doctorEntry.doc.consultationFee,
        createdBy: randomItem(allReceptionists),
        completedAt: status === 'completed' ? new Date(date.getTime() + 3600000) : undefined,
      });
      apptCount++;

      if (status === 'completed' && a % 2 === 0) {
        await Prescription.create({
          appointmentId: appt._id,
          patientId: patient._id,
          doctorId: doctorEntry.doc._id,
          clinicId: patient.clinicId,
          diagnosis: 'Acute condition — monitored',
          medicines: [
            { name: 'Paracetamol', dosage: '500mg', frequency: 'Twice daily', duration: '5 days' },
            { name: 'Vitamin C', dosage: '1 tab', frequency: 'Once daily', duration: '7 days' },
          ],
          instructions: 'Rest and hydrate well',
        });
      }
    }
  }

  // Firebase test phone users (must match Console → Phone numbers for testing)
  const approvedClinic = await Clinic.findOne({ status: 'approved' });
  const mainBranch = approvedClinic
    ? await Branch.findOne({ clinicId: approvedClinic._id, name: 'Main Branch' })
    : null;

  if (approvedClinic) {
    await User.create({
      mobile: '8919557880',
      name: 'Ajay Demo',
      email: 'ajay.demo@clinicx.ai',
      role: 'clinic_admin',
      clinicId: approvedClinic._id,
      branchId: mainBranch?._id,
      isActive: true,
    });
  }

  const counts = await Promise.all([
    User.countDocuments(),
    Clinic.countDocuments(),
    Branch.countDocuments(),
    Doctor.countDocuments(),
    Staff.countDocuments(),
    Patient.countDocuments(),
    Appointment.countDocuments(),
    Prescription.countDocuments(),
  ]);

  console.log('\n✅ Database seeded with rich demo data!\n');
  console.log('Collections:');
  console.log(`  users:          ${counts[0]}`);
  console.log(`  clinics:        ${counts[1]}`);
  console.log(`  branches:       ${counts[2]}`);
  console.log(`  doctors:        ${counts[3]}`);
  console.log(`  staff:          ${counts[4]}`);
  console.log(`  patients:       ${counts[5]}`);
  console.log(`  appointments:   ${counts[6]}`);
  console.log(`  prescriptions:  ${counts[7]}`);
  console.log('\nFirebase test phones (add same numbers in Firebase Console):');
  console.log('  Super Admin:     +91 9999999999  → OTP 123456');
  console.log('  Clinic Admin:    +91 8919557880  → OTP 123456');
  console.log('  Click Save in Firebase after adding test numbers!\n');

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

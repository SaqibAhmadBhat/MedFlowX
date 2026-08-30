require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');
const connectDB = require('./config/db');

async function createAdmin() {
  await connectDB();

  const adminEmail = process.env.ADMIN_EMAIL || "admin@medflowx.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@12345";
  const firstName = process.env.ADMIN_FIRST_NAME || "System";
  const lastName = process.env.ADMIN_LAST_NAME || "Administrator";

  try {
    const existingAdmin = await Admin.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log(`[MedFlowX] Admin already exists with email: ${adminEmail}`);
      process.exit(0);
    }

    const admin = new Admin({
      firstName,
      lastName,
      email: adminEmail,
      password: adminPassword,
      role: "admin"
    });

    await admin.save();
    console.log(`[MedFlowX] Superadmin created successfully!`);
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
  } catch (error) {
    console.error('[MedFlowX Error] Error creating admin:', error);
  } finally {
    await mongoose.connection.close();
  }
}

createAdmin();

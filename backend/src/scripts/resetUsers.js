import pool from "../config/db.js";

try {
  await pool.query("DROP TABLE IF EXISTS guide_bookings");
  await pool.query("DROP TABLE IF EXISTS guide_profiles");
  await pool.query("DROP TABLE IF EXISTS password_resets");
  await pool.query("DROP TABLE IF EXISTS saved_itineraries");
  await pool.query("DROP TABLE IF EXISTS users");
  console.log(
    "All user, guide, password reset, and itinerary tables dropped. Restart the server to create them again."
  );
} finally {
  await pool.end();
}

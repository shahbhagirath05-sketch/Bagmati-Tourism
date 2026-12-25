import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createPasswordResetsTable } from "../models/passwordResetModel.js";
import { createItinerariesTable } from "../models/itineraryModel.js";
import { createGuideTables } from "../models/guideModel.js";
import {
  createDestinationsTable,
  seedDestinationsIfEmpty,
} from "../models/destinationModel.js";
import { createDocumentsTable } from "../models/documentModel.js";
import { createReviewsTable } from "../models/reviewModel.js";
import { seedAdmin } from "./seedAdmin.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createPasswordResetsTable();
  await createItinerariesTable();
  await createGuideTables();
  await createDestinationsTable();
  await createDocumentsTable();
  await createReviewsTable();
  await seedDestinationsIfEmpty();
  await seedAdmin();
}

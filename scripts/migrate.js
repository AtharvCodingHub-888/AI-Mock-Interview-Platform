import { neon } from '@neondatabase/serverless';

const dbUrl = process.env.NEXT_PUBLIC_DRIZZLE_DB_URL || process.env.DATABASE_URL || 'postgresql://AI-Interview_owner:b8jMZOrFCmA5@ep-lucky-pond-a1f1ha95.ap-southeast-1.aws.neon.tech/AI-Interview?sslmode=require';

async function migrate() {
  console.log("Connecting to database at:", dbUrl.replace(/:[^:@]+@/, ':****@'));
  const sql = neon(dbUrl);

  try {
    console.log("Creating table 'MockInterview' if not exists...");
    await sql`
      CREATE TABLE IF NOT EXISTS "MockInterview" (
        "id" SERIAL PRIMARY KEY,
        "jsonMockResp" TEXT NOT NULL,
        "jobPosition" VARCHAR NOT NULL,
        "jobDesc" VARCHAR NOT NULL,
        "jobExperience" VARCHAR NOT NULL,
        "createdBy" VARCHAR NOT NULL,
        "createdAt" VARCHAR,
        "mockId" VARCHAR NOT NULL
      );
    `;

    console.log("Creating table 'userAnswer' if not exists...");
    await sql`
      CREATE TABLE IF NOT EXISTS "userAnswer" (
        "id" SERIAL PRIMARY KEY,
        "mockId" VARCHAR NOT NULL,
        "question" VARCHAR NOT NULL,
        "correctAns" TEXT,
        "userAns" TEXT,
        "feedback" TEXT,
        "rating" VARCHAR,
        "userEmail" VARCHAR,
        "createdAt" VARCHAR
      );
    `;

    console.log("Checking tables in database...");
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public';
    `;
    console.log("Tables in database:", tables.map(t => t.table_name));

    console.log("Migration successful!");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrate();

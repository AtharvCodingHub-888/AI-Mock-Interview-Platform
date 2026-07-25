const { neon } = require('@neondatabase/serverless');
const sql = neon('postgresql://neondb_owner:npg_aLKEYxq8zh7w@ep-wandering-glitter-az02nu6p.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require');

async function cleanupDb() {
  try {
    // Delete entries where jsonMockResp does not start with '[' (meaning it's not a JSON array of questions)
    const result = await sql`DELETE FROM "MockInterview" WHERE "jsonMockResp" NOT LIKE '[%'`;
    console.log('Cleaned up invalid MockInterview entries:', result);
  } catch (error) {
    console.error('DB ERROR:', error.message);
  }
}

cleanupDb();

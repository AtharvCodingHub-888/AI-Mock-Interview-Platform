const { neon } = require('@neondatabase/serverless');
const sql = neon('postgresql://neondb_owner:npg_aLKEYxq8zh7w@ep-wandering-glitter-az02nu6p.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require');

async function testConnection() {
  try {
    const result = await sql`SELECT "jsonMockResp" FROM "MockInterview" ORDER BY id DESC LIMIT 1`;
    console.log('Latest jsonMockResp:', result[0]?.jsonMockResp);
  } catch (error) {
    console.error('DB ERROR:', error.message);
  }
}

testConnection();

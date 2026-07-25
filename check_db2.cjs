const { neon } = require('@neondatabase/serverless');
const sql = neon('postgresql://neondb_owner:npg_aLKEYxq8zh7w@ep-wandering-glitter-az02nu6p.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require');

async function testConnection() {
  try {
    const result = await sql`SELECT id, "jsonMockResp" FROM "MockInterview"`;
    result.forEach(row => {
      console.log(`ID: ${row.id}`);
      if (!row.jsonMockResp.trim().startsWith('[')) {
        console.log(`INVALID ROW FOUND! Deleting ID: ${row.id}`);
        sql`DELETE FROM "MockInterview" WHERE id = ${row.id}`.then(() => console.log('Deleted.'));
      }
    });
  } catch (error) {
    console.error('DB ERROR:', error.message);
  }
}

testConnection();

import { Client } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectionString = process.env.DATABASE_URL;
console.log('Connecting to:', connectionString ? connectionString.split('@')[1] : 'undefined');

async function test() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to database successfully!');

    // Query all members
    const resM = await client.query(`
      SELECT id, name, "joinDate", "expiryDate", "nextDueDate", status, plan
      FROM members;
    `);
    console.log('\nMembers list:');
    resM.rows.forEach(m => {
      console.log(`ID: ${m.id}, Name: ${m.name}, Plan: ${m.plan}, JoinDate: ${m.joinDate}, ExpiryDate: ${m.expiryDate}, NextDueDate: ${m.nextDueDate}, Status: ${m.status}`);
    });

    // Query payments
    const resP = await client.query(`
      SELECT id, "member_id", amount, date, status, expected_amount
      FROM payments;
    `);
    console.log('\nPayments list:');
    resP.rows.forEach(p => {
      console.log(`ID: ${p.id}, MemberID: ${p.member_id}, Amount: ${p.amount}, Date: ${p.date}, Status: ${p.status}, ExpectedAmount: ${p.expected_amount}`);
    });

  } catch (err) {
    console.error('Error occurred:', err);
  } finally {
    await client.end();
  }
}

test();

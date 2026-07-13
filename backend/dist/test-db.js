"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
dotenv.config({ path: path.join(__dirname, '../.env') });
const connectionString = process.env.DATABASE_URL;
console.log('Connecting to:', connectionString ? connectionString.split('@')[1] : 'undefined');
async function test() {
    const client = new pg_1.Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });
    try {
        await client.connect();
        console.log('Connected to database successfully!');
        const resM = await client.query(`
      SELECT id, name, "joinDate", "expiryDate", "nextDueDate", status, plan
      FROM members;
    `);
        console.log('\nMembers list:');
        resM.rows.forEach(m => {
            console.log(`ID: ${m.id}, Name: ${m.name}, Plan: ${m.plan}, JoinDate: ${m.joinDate}, ExpiryDate: ${m.expiryDate}, NextDueDate: ${m.nextDueDate}, Status: ${m.status}`);
        });
        const resP = await client.query(`
      SELECT id, "member_id", amount, date, status, expected_amount
      FROM payments;
    `);
        console.log('\nPayments list:');
        resP.rows.forEach(p => {
            console.log(`ID: ${p.id}, MemberID: ${p.member_id}, Amount: ${p.amount}, Date: ${p.date}, Status: ${p.status}, ExpectedAmount: ${p.expected_amount}`);
        });
    }
    catch (err) {
        console.error('Error occurred:', err);
    }
    finally {
        await client.end();
    }
}
test();
//# sourceMappingURL=test-db.js.map
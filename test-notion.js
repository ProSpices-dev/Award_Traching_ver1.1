const { Client } = require('@notionhq/client');
require('dotenv').config();

const notion = new Client({ auth: process.env.NOTION_API_KEY });

async function check() {
  try {
    console.log('Testing Notion Connection...');
    const db = await notion.databases.retrieve({ database_id: process.env.NOTION_DATABASE_ID });
    console.log('✅ Success! Database found:', db.title[0].plain_text);
    console.log('Properties:', Object.keys(db.properties).join(', '));
  } catch (err) {
    console.error('❌ Failed:', err.message);
  }
}

check();

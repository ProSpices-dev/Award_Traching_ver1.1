const { Client } = require('@notionhq/client');
require('dotenv').config();

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const databaseId = process.env.NOTION_DATABASE_ID;

async function upgrade() {
  try {
    console.log('🚀 Upgrading Notion Database Schema to V2.0...');
    
    await notion.databases.update({
      database_id: databaseId,
      properties: {
        'Budget': { number: { format: 'dollar' } },
        'Category': { select: { options: [] } },
        'Award History': { rich_text: {} },
        'Competitor Activity': { rich_text: {} },
        'Fact Sheet': { rich_text: {} },
        'Related Links': { url: {} }
      }
    });

    console.log('✅ Success! Your Awards Database is now V2.0 compatible!');
    console.log('New columns added: Budget, Category, Award History, Competitor Activity, Fact Sheet, Related Links.');
  } catch (err) {
    console.error('❌ Error upgrading database:', err.message);
  }
}

upgrade();

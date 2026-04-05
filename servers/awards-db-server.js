#!/usr/bin/env node

/**
 * MCP Server for Awards Database — v2.0
 * Schema-aligned with the live Notion Awards Tracker database.
 * Database ID: a492de05-03f3-4451-9865-4c705812e0b0
 *
 * Property reference (exact Notion names):
 *   Title       → "Award Name"         (title)
 *   Status      → "Status"             (select)
 *   Submission  → "Submission"         (select)
 *   Phase       → "Phase"              (select)
 *   Priority    → "Priority Tier"      (select)
 *   Business    → "Business"           (select)
 *   Sign Off    → "Sign Off"           (select)
 *   BA Confirm  → "BA Confirmation"    (select)
 *   AwardEvent  → "Award Event"        (select)
 *   AssignEmail → "Assignment Email"   (select)
 *   Shortlist   → "Shortlist Announcement" (select)
 *   Winner Ann  → "Winner Announcement"    (select)
 *   CertTrophy  → "Cert & Trophy"     (select)
 *   WonBefore   → "Won Before"         (select)
 *   Deadline    → "Entry Deadline"     (date)
 *   EventDate   → "Event Date"         (date)
 *   LastSynced  → "Last Synced"        (date)
 *   Budget      → "Budget"             (number)
 *   BudgetSAR   → "Budget (SAR)"      (number)
 *   NegPrice    → "Negotiated Price"  (number)
 *   Website     → "Award Website"      (url)
 *   GitHubURL   → "GitHub Issue URL"   (url)
 *   Email       → "Organizer Email"    (email)
 *   AssignedTo  → "Assigned To"        (person)
 *   ClientApproved → "Client Approved" (checkbox)
 *   EntrySubmitted → "Entry Submitted" (checkbox)
 *   InvoicePaid    → "Invoice Paid"    (checkbox)
 *   OrgContacted   → "Organizer Contacted" (checkbox)
 *   PressRelease   → "Press Release Done"  (checkbox)
 *   Categories     → "Categories"     (rich_text)
 *   FeeNotes       → "Fee Notes"      (rich_text)
 *   GitHubIssue#   → "GitHub Issue #" (rich_text)
 *   GitHubLabels   → "GitHub Labels"  (rich_text)
 *   Notes          → "Notes"          (rich_text)
 *   Organizer      → "Organizer"      (rich_text)
 *   SubDeadline    → "Submission Deadline" (rich_text)
 */

const http = require('http');
const { Client } = require('@notionhq/client');
const { Octokit } = require('@octokit/rest');

const PORT = process.env.PORT || 3001;

const notion = new Client({ auth: process.env.NOTION_API_KEY });
const github = new Octokit({ auth: process.env.GITHUB_TOKEN });

const GITHUB_REPO = process.env.GITHUB_REPO || 'ProSpices-dev/Award_Traching_ver1.1';
const DATABASE_ID = process.env.NOTION_DATABASE_ID || 'a492de05-03f3-4451-9865-4c705812e0b0';
const [OWNER, REPO] = GITHUB_REPO.split('/');

// ─── Schema Helpers ──────────────────────────────────────────────────────────

/**
 * Extract a clean summary object from a raw Notion page object.
 * Always uses the correct internal property names.
 */
function mapPageToAward(page) {
  const p = page.properties || {};
  return {
    id: page.id,
    url: page.url,

    // Core
    awardName:     p['Award Name']?.title?.[0]?.plain_text || 'Untitled',
    status:        p['Status']?.select?.name || null,
    submission:    p['Submission']?.select?.name || null,
    phase:         p['Phase']?.select?.name || null,
    priorityTier:  p['Priority Tier']?.select?.name || null,
    business:      p['Business']?.select?.name || null,

    // Workflow flags
    signOff:        p['Sign Off']?.select?.name || null,
    baConfirmation: p['BA Confirmation']?.select?.name || null,
    awardEvent:     p['Award Event']?.select?.name || null,
    assignmentEmail: p['Assignment Email']?.select?.name || null,
    shortlistAnnouncement: p['Shortlist Announcement']?.select?.name || null,
    winnerAnnouncement:    p['Winner Announcement']?.select?.name || null,
    certAndTrophy:  p['Cert & Trophy']?.select?.name || null,
    wonBefore:      p['Won Before']?.select?.name || null,

    // Dates
    entryDeadline: p['Entry Deadline']?.date?.start || null,
    eventDate:     p['Event Date']?.date?.start || null,
    lastSynced:    p['Last Synced']?.date?.start || null,

    // Financials
    budget:           p['Budget']?.number || null,
    budgetSAR:        p['Budget (SAR)']?.number || null,
    negotiatedPrice:  p['Negotiated Price']?.number || null,

    // Links & contact
    awardWebsite:  p['Award Website']?.url || null,
    githubIssueUrl: p['GitHub Issue URL']?.url || null,
    organizerEmail: p['Organizer Email']?.email || null,

    // Checkboxes
    clientApproved:     p['Client Approved']?.checkbox || false,
    entrySubmitted:     p['Entry Submitted']?.checkbox || false,
    invoicePaid:        p['Invoice Paid']?.checkbox || false,
    organizerContacted: p['Organizer Contacted']?.checkbox || false,
    pressReleaseDone:   p['Press Release Done']?.checkbox || false,

    // Rich text
    categories:          p['Categories']?.rich_text?.[0]?.plain_text || null,
    feeNotes:            p['Fee Notes']?.rich_text?.[0]?.plain_text || null,
    githubIssueNumber:   p['GitHub Issue #']?.rich_text?.[0]?.plain_text || null,
    githubLabels:        p['GitHub Labels']?.rich_text?.[0]?.plain_text || null,
    notes:               p['Notes']?.rich_text?.[0]?.plain_text || null,
    organizer:           p['Organizer']?.rich_text?.[0]?.plain_text || null,
    submissionDeadline:  p['Submission Deadline']?.rich_text?.[0]?.plain_text || null,

    // Meta
    createdAt: page.created_time,
    updatedAt: page.last_edited_time,
  };
}

/**
 * Build a Notion properties payload from a flat params object.
 * Only includes fields that are explicitly provided.
 */
function buildProperties(params) {
  const props = {};

  if (params.awardName)
    props['Award Name'] = { title: [{ text: { content: params.awardName } }] };

  // Select fields
  const selectFields = [
    ['status',               'Status'],
    ['submission',           'Submission'],
    ['phase',                'Phase'],
    ['priorityTier',         'Priority Tier'],
    ['business',             'Business'],
    ['signOff',              'Sign Off'],
    ['baConfirmation',       'BA Confirmation'],
    ['awardEvent',           'Award Event'],
    ['assignmentEmail',      'Assignment Email'],
    ['shortlistAnnouncement','Shortlist Announcement'],
    ['winnerAnnouncement',   'Winner Announcement'],
    ['certAndTrophy',        'Cert & Trophy'],
    ['wonBefore',            'Won Before'],
  ];
  for (const [key, notionKey] of selectFields) {
    if (params[key] !== undefined) props[notionKey] = { select: { name: params[key] } };
  }

  // Date fields
  if (params.entryDeadline) props['Entry Deadline'] = { date: { start: params.entryDeadline } };
  if (params.eventDate)     props['Event Date']     = { date: { start: params.eventDate } };
  if (params.lastSynced)    props['Last Synced']    = { date: { start: params.lastSynced } };

  // Numbers
  if (params.budget          !== undefined) props['Budget']           = { number: params.budget };
  if (params.budgetSAR       !== undefined) props['Budget (SAR)']     = { number: params.budgetSAR };
  if (params.negotiatedPrice !== undefined) props['Negotiated Price'] = { number: params.negotiatedPrice };

  // URLs
  if (params.awardWebsite)   props['Award Website']    = { url: params.awardWebsite };
  if (params.githubIssueUrl) props['GitHub Issue URL'] = { url: params.githubIssueUrl };

  // Email
  if (params.organizerEmail) props['Organizer Email'] = { email: params.organizerEmail };

  // Checkboxes
  const checkboxFields = [
    ['clientApproved',     'Client Approved'],
    ['entrySubmitted',     'Entry Submitted'],
    ['invoicePaid',        'Invoice Paid'],
    ['organizerContacted', 'Organizer Contacted'],
    ['pressReleaseDone',   'Press Release Done'],
  ];
  for (const [key, notionKey] of checkboxFields) {
    if (params[key] !== undefined) props[notionKey] = { checkbox: Boolean(params[key]) };
  }

  // Rich text
  const richTextFields = [
    ['categories',         'Categories'],
    ['feeNotes',           'Fee Notes'],
    ['githubIssueNumber',  'GitHub Issue #'],
    ['githubLabels',       'GitHub Labels'],
    ['notes',              'Notes'],
    ['organizer',          'Organizer'],
    ['submissionDeadline', 'Submission Deadline'],
  ];
  for (const [key, notionKey] of richTextFields) {
    if (params[key] !== undefined)
      props[notionKey] = { rich_text: [{ text: { content: String(params[key]) } }] };
  }

  return props;
}

// ─── MCP Server ──────────────────────────────────────────────────────────────

class MCPServer {
  constructor(port) {
    this.port = port;
    this.server = null;
  }

  start() {
    this.server = http.createServer((req, res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Content-Type', 'application/json');

      if (req.method === 'GET' && (req.url === '/health' || req.url === '/')) {
        res.writeHead(200);
        res.end(JSON.stringify({
          status: 'ok',
          timestamp: new Date().toISOString(),
          database: DATABASE_ID,
          repo: GITHUB_REPO,
          version: '2.0.0',
        }));
        return;
      }

      if (req.method === 'OPTIONS') { res.writeHead(200); res.end(); return; }

      let body = '';
      req.on('data', (chunk) => { body += chunk.toString(); });
      req.on('end', async () => {
        try {
          if (!body) { res.writeHead(400); res.end(JSON.stringify({ error: 'Empty request body' })); return; }
          const request = JSON.parse(body);
          const response = await this.handleRequest(request);
          res.writeHead(200);
          res.end(JSON.stringify(response));
        } catch (error) {
          console.error('MCP Error:', error);
          res.writeHead(500);
          res.end(JSON.stringify({ jsonrpc: '2.0', error: { code: -32603, message: error.message }, id: null }));
        }
      });
    });

    this.server.listen(this.port, () => {
      console.log(`🎯 MCP Awards Server v2.0 → port ${this.port}`);
      console.log(`📊 Database: ${DATABASE_ID}`);
      console.log(`🐙 Repo: ${GITHUB_REPO}`);
    });
  }

  async handleRequest({ method, params, id }) {
    const dispatch = {
      // Read
      list_awards:           () => this.listAwards(params),
      get_award:             () => this.getAward(params),
      get_upcoming_deadlines:() => this.getUpcomingDeadlines(params),
      get_pipeline_summary:  () => this.getPipelineSummary(),

      // Write
      create_award:          () => this.createAward(params),
      update_award:          () => this.updateAward(params),
      update_status:         () => this.updateStatus(params),
      stamp_last_synced:     () => this.stampLastSynced(params),

      // GitHub
      sync_github_issues:    () => this.syncGitHubIssues(),
      post_github_comment:   () => this.postGitHubComment(params),

      // Meta
      health:                () => ({ status: 'ok', timestamp: new Date().toISOString() }),
    };

    const handler = dispatch[method];
    if (!handler) {
      return { jsonrpc: '2.0', error: { code: -32601, message: `Method not found: ${method}` }, id };
    }

    return { jsonrpc: '2.0', result: await handler(), id };
  }

  // ── Read Methods ─────────────────────────────────────────────────────────

  async listAwards(params = {}) {
    const filters = [];

    // Filter by status
    if (params.status) {
      filters.push({ property: 'Status', select: { equals: params.status } });
    }
    // Filter by phase
    if (params.phase) {
      filters.push({ property: 'Phase', select: { equals: params.phase } });
    }
    // Filter by priority
    if (params.priorityTier) {
      filters.push({ property: 'Priority Tier', select: { equals: params.priorityTier } });
    }
    // Filter by business
    if (params.business) {
      filters.push({ property: 'Business', select: { equals: params.business } });
    }
    // Only with deadlines
    if (params.hasDeadline) {
      filters.push({ property: 'Entry Deadline', date: { is_not_empty: true } });
    }

    const queryParams = {
      database_id: DATABASE_ID,
      sorts: params.sorts || [{ timestamp: 'last_edited_time', direction: 'descending' }],
    };
    if (filters.length === 1) queryParams.filter = filters[0];
    else if (filters.length > 1) queryParams.filter = { and: filters };

    const response = await notion.databases.query(queryParams);
    return response.results.map(mapPageToAward);
  }

  async getAward({ id } = {}) {
    if (!id) throw new Error('Award page ID required');
    const page = await notion.pages.retrieve({ page_id: id });
    return mapPageToAward(page);
  }

  /**
   * Returns awards with entry deadlines within `days` days (default 60).
   * Adds a `daysLeft` and `urgency` field to each result.
   */
  async getUpcomingDeadlines(params = {}) {
    const days = params.days ?? 60;
    const now = new Date();
    const cutoff = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    const response = await notion.databases.query({
      database_id: DATABASE_ID,
      filter: {
        and: [
          { property: 'Entry Deadline', date: { is_not_empty: true } },
          { property: 'Entry Deadline', date: { on_or_before: cutoff.toISOString().split('T')[0] } },
          { property: 'Status', select: { does_not_equal: '🏆 Won' } },
          { property: 'Status', select: { does_not_equal: '❌ Not Won' } },
          { property: 'Status', select: { does_not_equal: '📤 Submitted' } },
        ],
      },
      sorts: [{ property: 'Entry Deadline', direction: 'ascending' }],
    });

    return response.results.map((page) => {
      const award = mapPageToAward(page);
      const deadline = new Date(award.entryDeadline);
      const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
      return {
        ...award,
        daysLeft,
        urgency:
          daysLeft <= 0  ? 'OVERDUE' :
          daysLeft <= 7  ? 'URGENT' :
          daysLeft <= 30 ? 'APPROACHING' :
                           'HEADS_UP',
      };
    });
  }

  /**
   * Returns a high-level pipeline summary grouped by Status and Priority Tier.
   */
  async getPipelineSummary() {
    const response = await notion.databases.query({ database_id: DATABASE_ID });
    const awards = response.results.map(mapPageToAward);

    const byStatus = {};
    const byPriority = {};
    const byBusiness = {};
    let totalBudget = 0;
    let budgetCount = 0;

    for (const a of awards) {
      byStatus[a.status || 'Unknown'] = (byStatus[a.status || 'Unknown'] || 0) + 1;
      byPriority[a.priorityTier || 'Unknown'] = (byPriority[a.priorityTier || 'Unknown'] || 0) + 1;
      byBusiness[a.business || 'Unknown'] = (byBusiness[a.business || 'Unknown'] || 0) + 1;
      if (a.budget) { totalBudget += a.budget; budgetCount++; }
    }

    return {
      total: awards.length,
      byStatus,
      byPriority,
      byBusiness,
      totalBudget,
      averageBudget: budgetCount ? Math.round(totalBudget / budgetCount) : 0,
      generatedAt: new Date().toISOString(),
    };
  }

  // ── Write Methods ─────────────────────────────────────────────────────────

  async createAward(params) {
    if (!params.awardName) throw new Error('"awardName" is required');
    if (!params.status) params.status = '🔍 Research';

    const properties = buildProperties(params);
    const page = await notion.pages.create({ parent: { database_id: DATABASE_ID }, properties });
    return mapPageToAward(page);
  }

  async updateAward(params) {
    if (!params.id) throw new Error('"id" (Notion page ID) is required');
    const { id, ...rest } = params;
    const properties = buildProperties(rest);
    if (Object.keys(properties).length === 0) throw new Error('No fields to update');
    await notion.pages.update({ page_id: id, properties });
    return { id, updated: true, fields: Object.keys(properties) };
  }

  /**
   * Convenience method — update only the Status field, with validation.
   */
  async updateStatus({ id, status } = {}) {
    if (!id)     throw new Error('"id" required');
    if (!status) throw new Error('"status" required');

    const VALID_STATUSES = [
      '🔍 Research', '✅ Approved', '📧 Contacted Organizer',
      '✍️ Entry In Progress', '📤 Submitted', '🏅 Shortlisted',
      '🏆 Won', '❌ Not Won',
    ];
    if (!VALID_STATUSES.includes(status)) {
      throw new Error(`Invalid status. Valid values: ${VALID_STATUSES.join(', ')}`);
    }

    await notion.pages.update({ page_id: id, properties: { Status: { select: { name: status } } } });
    return { id, status, updated: true };
  }

  /**
   * Stamps today's date into the "Last Synced" field for one or more awards.
   */
  async stampLastSynced({ ids } = {}) {
    if (!ids || !ids.length) throw new Error('"ids" array required');
    const today = new Date().toISOString().split('T')[0];
    const results = [];
    for (const id of ids) {
      await notion.pages.update({ page_id: id, properties: { 'Last Synced': { date: { start: today } } } });
      results.push({ id, lastSynced: today });
    }
    return { stamped: results.length, results };
  }

  // ── GitHub Methods ────────────────────────────────────────────────────────

  async syncGitHubIssues() {
    const issues = await github.issues.listForRepo({ owner: OWNER, repo: REPO, state: 'all' });
    const results = [];

    for (const issue of issues.data) {
      const existing = await notion.databases.query({
        database_id: DATABASE_ID,
        filter: { property: 'GitHub Issue #', rich_text: { contains: issue.number.toString() } },
      });

      if (existing.results.length === 0) {
        const created = await this.createAward({
          awardName: issue.title,
          githubIssueNumber: `#${issue.number}`,
          githubIssueUrl: issue.html_url,
          status: '🔍 Research',
          notes: issue.body?.slice(0, 1500) || '',
        });
        results.push({ action: 'created', issue: issue.number, notionId: created.id });
      } else {
        results.push({ action: 'skipped', issue: issue.number, reason: 'already exists' });
      }
    }

    return { synced: results.length, results };
  }

  async postGitHubComment({ issueNumber, body } = {}) {
    if (!issueNumber) throw new Error('"issueNumber" required');
    if (!body)        throw new Error('"body" (comment text) required');

    const numericIssue = parseInt(String(issueNumber).replace('#', ''), 10);
    const res = await github.issues.createComment({ owner: OWNER, repo: REPO, issue_number: numericIssue, body });
    return { commentId: res.data.id, url: res.data.html_url };
  }
}

// ─── Start ────────────────────────────────────────────────────────────────────

const mcp = new MCPServer(PORT);
mcp.start();

process.on('SIGTERM', () => {
  console.log('Shutting down gracefully…');
  mcp.server.close(() => { console.log('Server closed'); process.exit(0); });
});

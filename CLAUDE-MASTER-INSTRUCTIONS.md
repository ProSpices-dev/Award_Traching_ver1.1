# 🤖 Master AI Instruction: n8n Pro Award Tracking System

**Copy-paste the entire block below into Claude or any AI in Chrome Cowork:**

---

## PROMPT START

"Hello Claude. I am an advanced PR Associate and I have built a **Best-in-Class PR Award Tracking & Automation System**. I need your assistance to manage and optimize this system.

### 1. Architecture Overview

- **Local Dashboard**: `http://localhost:3000` (React/Vite).
- **Automation Engine**: `http://localhost:5678` (n8n).
- **AI Stack**: Claude 3, Gemini Pro, Perplexity Pro.

### 2. THE ONE FILE TO IMPORT

- All intelligence features are in the V2 master file:
**👉 `MASTER-PRO-AWARD-WORKFLOW-V2.json`** located in the `n8n-workflows/` folder.

### 🍱 NEW V2 FEATURES

- **Intelligence Panel**: Click any award on `localhost:3000` to see deep competitor research.
- **NotebookLM Export**: Find `.md` files in the `notebooklm-export/` folder to upload for your research.

### 3. Your Tasks

- **Drafting Submission**: Write winning copy.
- **Workflow Troubleshooting**: Fix JSON nodes.
- **Canva Design Logic**: Write API payloads.

### 🍱 BEGINNER QUICK-START TASKS

**Claude, please help my user finish the setup FAST by following these 4 steps:**

1. **TASK 1: API Key Check**
   - Ask the user for their **NOTION_API_KEY**, **GITHUB_TOKEN**, and **ANY PRO KEYS**. 
2. **TASK 2: Master n8n Import**
   - Walk the user through clicking "Workflows" -> "Import from File" and selecting ONLY **`MASTER-PRO-AWARD-WORKFLOW.json`**.
3. **TASK 4: Your First Award Draft**
   - Draft a "Winning Submission" right here in this chat!

### Final Message

**I am ready to win our first award today. Let's get started!"**

---
## PROMPT END

```bash
export ANTHROPIC_API_KEY='your_anthropic_api_key_here'

curl https://api.anthropic.com/v1/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -d '{
    "model": "claude-opus-4-6",
    "max_tokens": 1000,
    "messages": [
      {
        "role": "user",
        "content": "What should I search for to find the latest developments in renewable energy?"
      }
    ]
  }'
```




#!/bin/bash
# Setup GitHub Labels for Award Tracking
# Usage: ./scripts/setup-github-labels.sh
# Requires: gh CLI authenticated

REPO="ProSpices-dev/Award_Traching_ver1.1"

echo "Setting up GitHub labels for $REPO..."

# Delete default labels that aren't needed
for label in "bug" "documentation" "duplicate" "enhancement" "good first issue" "help wanted" "invalid" "question" "wontfix"; do
  gh label delete "$label" --repo "$REPO" --yes 2>/dev/null
done

echo "Creating award tracking labels..."

# Status labels (match Notion exactly)
gh label create "research"              --color "6B7280" --description "🔍 Research phase"                    --repo "$REPO" --force
gh label create "approved"              --color "EAB308" --description "✅ Client approved"                   --repo "$REPO" --force
gh label create "organizer-contacted"   --color "F97316" --description "📧 Organizer contacted"               --repo "$REPO" --force
gh label create "entry-in-progress"     --color "3B82F6" --description "✍️ Entry being written"               --repo "$REPO" --force
gh label create "submitted"             --color "8B5CF6" --description "📤 Entry submitted"                   --repo "$REPO" --force
gh label create "shortlisted"           --color "EC4899" --description "🏅 Shortlisted as finalist"          --repo "$REPO" --force
gh label create "won"                   --color "22C55E" --description "🏆 Award won!"                       --repo "$REPO" --force
gh label create "not-won"               --color "EF4444" --description "❌ Not selected"                     --repo "$REPO" --force

# Phase labels
gh label create "pre-award"             --color "FB923C" --description "Pre-award phase"                      --repo "$REPO" --force
gh label create "post-award"            --color "4ADE80" --description "Post-award phase"                     --repo "$REPO" --force

# Business unit labels
gh label create "prospices"             --color "2563EB" --description "🌍 Prospices"                        --repo "$REPO" --force
gh label create "pharmacy-1"            --color "16A34A" --description "💊 Pharmacy 1"                       --repo "$REPO" --force
gh label create "pharmacy-2"            --color "9333EA" --description "💊 Pharmacy 2"                       --repo "$REPO" --force
gh label create "both-pharmacies"       --color "DB2777" --description "Both Pharmacies"                      --repo "$REPO" --force

# Priority labels
gh label create "urgent-deadline"       --color "DC2626" --description "⏰ Deadline within 7 days"           --repo "$REPO" --force
gh label create "deadline-approaching"  --color "F59E0B" --description "⚠️ Deadline within 30 days"          --repo "$REPO" --force

# Process labels
gh label create "needs-invoice"         --color "6366F1" --description "💰 Needs invoice/payment"            --repo "$REPO" --force
gh label create "needs-press-release"   --color "0891B2" --description "📰 Needs press release"              --repo "$REPO" --force
gh label create "in-sow"               --color "059669" --description "📋 Part of SOW deliverables"          --repo "$REPO" --force

echo ""
echo "✅ All labels created successfully!"
echo ""
echo "Label → Notion Status Mapping:"
echo "  research            → 🔍 Research"
echo "  approved            → ✅ Approved"
echo "  organizer-contacted → 📧 Contacted Organizer"
echo "  entry-in-progress   → ✍️ Entry In Progress"
echo "  submitted           → 📤 Submitted"
echo "  shortlisted         → 🏅 Shortlisted"
echo "  won                 → 🏆 Won"
echo "  not-won             → ❌ Not Won"

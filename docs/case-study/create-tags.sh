#!/bin/sh
# One-time: create the case-study git tags (see README.md) and push them to GitHub.
# Run from the repo root on your Mac:  sh docs/case-study/create-tags.sh
set -e
git fetch origin
t() { git rev-parse -q --verify "refs/tags/$1" >/dev/null || git tag -a "$1" "$2" -m "$3"; }
t ds-00-hand-coded-script f2743994a472710c6427b741c8a56e2c894dc12f "Hand-written token script practice (loops, recursion) before AI wrote the code"
t ds-01-tokens b5d1bf35fce04b0551cd1dcc1966f1d0a36e8194 "Token build: both brands' CSS from Figma tokens"
t ds-02-components f0886978ef356fab7b64a78503008401dfd67b8f "Six components and Storybook, Carbon-style stories"
t ds-03-ai-setup 4181817fb36721e1942dcafef74c3b34a278ef35 "AI prototyping setup: CLAUDE.md rules, Storybook MCP"
t proto-01-notification-settings 05189a71850ec709354dfa0a3b2a455677f5bea5 "First AI screen: notification settings"
t proto-02-dashboard-first cfb71a8a4e4778e2552877f30ff4281314296038 "Market dashboard, first version"
t proto-03-dense-pass 4306b131403a88def795151e5ff937976fabf31f "Prototype viewer and dense dashboard pass"
t proto-04-redesign 95a0e54f35fb6f0344f2c00b631bd42231926cda "Dashboard redesign: depth, app chrome, data colors"
t proto-05-dark-mode 3f3392fb6e7842439427616b5448c393c4b06123 "Dark mode as a second theme axis"
t proto-06-restyle f0c72ec6deb9c3d49f68aa400091786a54d3ad4a "Fintech restyle plus review fixes"
git push origin --tags
echo "Tags on GitHub:"; git ls-remote --tags origin | grep -c "refs/tags/[dp][sr]" || true

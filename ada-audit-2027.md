# 2027 ADA Title II Public PDF Accessibility Audit — US Federal & Public University Benchmark | PhysMat Lab
> Canonical URL: https://physmatlab.com/ada-audit-2027.html
> Summary: Reproducible ISO 14289-1 (PDF/UA-1) structural accessibility audit of flagship US federal (.gov) and top US public university (.edu) PDFs ahead of the April 26, 2027 DOJ ADA Title II deadline, plus 22s veraPDF 1.30.4 automated remediation benchmarks.
DOJ ADA Title II: Phase 1 (≥50k Universities · Apr 24, 2026 In Force) · Phase 2 (Apr 26, 2027)

美国司法部 ADA Title II：大型公立高校 2026-04-24 已生效 · 中小院校 2027-04-26 强制大限

22s PDF/UA-1 Remediator

22 秒 PDF/UA-1 修复器

WASM Workbench

本地 WASM 工作台

17-Tool MCP

17 路远程 MCP

Apify Batch Auditor ↗

Apify 批量扫站 ↗

2027 ADA Title II Public PDF Benchmark.

2027 ADA Title II 公开 PDF 合规实测榜。

With DOJ ADA Title II Phase 1 (≥50k population public universities: April 24, 2026) already in force and Phase 2 (April 26, 2027) approaching, we audited 15 public

.gov

and

.edu

PDFs against ISO 14289-1 (PDF/UA-1) and verified 20-second automated remediation via independent

veraPDF 1.30.4

面对美国司法部 ADA Title II 第一阶段（大型公立高校 2026-04-24 已生效）与第二阶段（2027-04-26 强制大限），我们对 15 份公开联邦政府与公立大学官方 PDF 执行 ISO 14289-1 结构审计，并用独立权威工具

veraPDF 1.30.4

实测 20 秒自动修复违背。

Audit Your PDF Free (Zero-Upload + Free 1-Page veraPDF Fix) →

零上传免费审计你的 PDF（含免费 1 页 veraPDF 实修）→

Run Bulk Site Audit on Apify ($0.02/PDF)

在 Apify 批量扫站 ($0.02/PDF)

Download Free n8n Workflow JSON

下载免费 n8n 自动化工作流

Raw Reproducible JSON Dataset ↗

查看原始可复现 JSON 数据集 ↗

--

Public .gov & .edu PDFs Audited

--

Failing Structural Pre-Flight (<90/100)

--

Critical Non-Compliant (<60/100)

446 → 0

IRS Form W-9 via veraPDF 1.30.4 (21.0s)

All Audited

Federal (.gov)

Public Universities (.edu)

Critical (<60)

Institution & Public PDF (Click to Verify Original)

Sector

Pages

Score

Detected ISO 14289-1 Structural Gaps

Est. Manual Agency Cost ($5/p)

Loading live benchmark dataset...

VERAPDF 1.30.4 · 106/106 ISO 14289-1 PASS

Verified Automated Remediation Proofs (veraPDF 1.30.4)

Every benchmark below ran unmodified through our deterministic structural pre-remediation pipeline and was independently verified by open-source

veraPDF 1.30.4

(PDF/UA-1 profile, 106 rules):

1) University of Florida (4 pages, official registrar Summer2026DTE.pdf)

Before:  6 failed rules / 116 failed checks

After:   0 failed rules /   0 failed checks (106/106 PASS · 100% Compliant)

2) Georgia Tech (2 pages, official registrar Out-of-Country form PDF)

Before:  9 failed rules / 343 failed checks

After:   3 failed rules /   9 failed checks (103/106 PASS · 97.4% auto-cleared)

3) US IRS Form W-9 (6 pages, official fw9.pdf)

Before: 10 failed rules / 446 failed checks

After:   0 failed rules /   0 failed checks (106/106 PASS, 21.0s)

4) US SEC Form 10-K (19 pages, official form10-k.pdf)

Before:  7 failed rules / 227 failed checks

After:   0 failed rules /   0 failed checks (106/106 PASS, 22.8s · /CIDSet fixed)

ZERO-BROWSER AUTOMATION · MCP / APIFY / N8N

Automate Across 10,000+ PDFs (Zero-Browser MCP / Apify / n8n)

Run our binary zero-browser auditor directly from Claude, Cursor, n8n, or Clay without headless Chrome overhead:

# 1) Remote MCP Tool #17 (Zero-Login Streamable HTTP)

POST https://api.physmatlab.com/mcp

{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{

"name":"audit_pdf_ada_compliance",

"arguments":{"pdf_url":"https://www.irs.gov/pub/irs-pdf/fw9.pdf"}

}}

# 2) Bulk Website Crawl & Audit (Apify Pay-Per-Event $0.02/PDF)

https://apify.com/grounded_nominee/pdf-ada-wcag-audit-mcp

# 3) Agency White-Label Wholesale Pre-Remediation API

Contact: hello@physmatlab.com | https://physmatlab.com/pdf-ada.html

Methodology & Honest Technical Boundaries

Strictly Objective Machine Measurements:

Every document listed above is a publicly downloadable file hosted directly by the respective institution. Scores reflect deterministic binary inspection of required ISO 14289-1 (PDF/UA-1) & WCAG 2.1 AA structural markers:

/StructTreeRoot

(tagged PDF),

/MarkInfo /Marked true

, primary

/Lang

/Title

/DisplayDocTitle true

, XMP

pdfuaid:part

, legacy

/CIDSet

Clause 7.21.4.2-2 risk, and

/Alt

presence on embedded images.

Scope Honesty (No "Magic Overlay" Claims):

Passing automated structural validation (

veraPDF 1.30.4

106/106 PASS) eliminates 80%–95% of repetitive mechanical remediation labor (structure tree rebuilds, language/title metadata, font CMap &

/CIDSet

repairs), but human screen-reader QA (NVDA / JAWS / VoiceOver) remains essential for domain-specific semantic alt-text accuracy and nuanced multi-column reading order on high-stakes documents. Our pipeline is engineered as an ultra-fast upstream pre-remediation engine — both for self-serve compliance teams and white-label accessibility agencies.
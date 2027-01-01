# FacturX SDK — Offline EN 16931, XRechnung 3.0.2 & Factur-X 1.07 Validator
> Canonical URL: https://physmatlab.com/eu-einvoice.html
> Summary: Validate XRechnung 3.0.2, Factur-X 1.07 / ZUGFeRD 2.3, and Peppol BIS 3.0 completely offline. Precompiled EN 16931 rules + PDF/A-3b XMP checks. $0 per invoice royalty. $79 once.
FacturX SDK

EN 16931-1

Profiles

SDK

Pricing

中文 / EN

Buy · $79

Offline EU E-Invoicing Engine

EN 16931 validation for EU software.

XRechnung 3.0.2, Factur-X 1.07 & Peppol BIS 3.0. Zero uploads, $0/invoice royalty.

XRechnung 3.0.2

Factur-X 1.07

BR-CO-15 Fail

Drop .xml / .pdf

PASS · 0 FATAL

CO-15 · CO-16 · DE-15

Trace ↓

Preview & PDF/A-3b

Edit BT-Fields

UBL 2.1

INV-2027-00418

XRechnung 3.0.2

B2G · BT-10

BT-112 Gross

EUR 2,915.50

Seller · BT-27 / BT-31

Nordlicht GmbH

DE298471532

Buyer · BT-44 / BT-10

Bundeskasse Halle

991-12345-67

BT-109 Net

2,450.00

BT-110 VAT

465.50

BT-84 IBAN

MOD-97 OK

CustomizationID

urn:cen.eu:en16931:2017#

compliant#

urn:xeinkauf.de:kosit:xrechnung_3.0

MATCH

PDF/A-3b / AF

N/A — pure XML (no PDF container)

N/A

XMP Packet

N/A — veraPDF applies to PDF/A-3b

N/A

Profile & URN

BT-24

XRechnung 3.0.2 — urn:xeinkauf.de:kosit:xrechnung_3.0

Factur-X 1.07 / ZUGFeRD 2.3 — urn:factur-x.eu:1p0:en16931

Peppol BIS Billing 3.0 — urn:fdc:peppol.eu:2017:poacc:billing:3.0

Invoice ID

BT-1

Issue Date

BT-2

Currency

BT-5

EUR

PLN

SEK

DKK

Buyer Ref / Leitweg-ID

BT-10

Seller Name

BT-27

Seller VAT ID

BT-31

Buyer Name

BT-44

Buyer VAT ID

BT-48

Payment IBAN

BT-84

Net Total

BT-109

VAT Rate

BT-119

19% · DE Standard

20% · FR / AT

21% · BE / NL / ES

7% · DE Reduced

0% · Reverse Charge

VAT Total

BT-110

Gross Total

BT-112

Amount Due for Payment

BT-115

specimen_xrechnung_302.xml

0 KB uploaded

Rule Trace

XML & XPath

PASS · 0 FATAL

Rule / BT

Diagnostic & XPath (click to jump)

Status

UBL 2.1

CII D16B

Copy XML

Download XML

Audit JSON

KoSIT 3.0.2 AOT rules · 38 ms p95

4/4 applicable checks green

Pinned CIUS & Container Coverage

Auto-routes validation rulesets directly from BT-24 CustomizationID URNs. Official KoSIT, CEN, and OpenPeppol Schematron rules are precompiled ahead of time (AOT) so there is zero 250 MB JVM cold start.

Standard / Profile

Exact BT-24 CustomizationID URN

Syntax

Container

Ruleset

XRechnung 3.0.2

urn:cen.eu:en16931:2017#compliant#urn:xeinkauf.de:kosit:xrechnung_3.0

UBL 2.1 / CII

XML

KoSIT · BR-DE-1..31 · BR-CO-15/16

Factur-X 1.07 / ZUGFeRD 2.3

urn:cen.eu:en16931:2017#conformant#urn:factur-x.eu:1p0:en16931

CII D16B

PDF/A-3b + XMP

EN 16931 + veraPDF /AF /Alternative

Peppol BIS Billing 3.0

urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0

UBL 2.1

XML (EAS)

OpenPeppol + BR-CO-15/16/17

FR PA / PPF Readiness

urn:cen.eu:en16931:2017#conformant#urn:factur-x.eu:1p0:extended

CII / UBL

PDF/A-3b / XML

FNFE-MPE 2026–2027

Embed Offline in Five Lines

Deterministic XSD, Schematron, and PDF/A-3b verification inside your own ERP boundary with structured ALLOW / BLOCK JSON.

Node / TS

WASM

Go

Rust

CLI

Copy Snippet
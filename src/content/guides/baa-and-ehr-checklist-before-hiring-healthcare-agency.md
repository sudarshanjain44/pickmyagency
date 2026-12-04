---
slug: baa-and-ehr-checklist-before-hiring-healthcare-agency
title: "The BAA & EHR Checklist: 7 Questions to Ask Before Hiring a Healthcare Dev Agency"
description: "Why generic B2B agency reviews fail digital health buyers—and how to verify Business Associate Agreements, HL7/FHIR depth, and cloud compliance before signing."
vertical: healthcare
publishedAt: "2026-12-01"
readTime: "6 min read"
faqs:
  - question: "Does a healthcare software agency always need to sign a BAA?"
    answer: "If the agency or any of its engineers, staging servers, or logs ever touch real Protected Health Information (PHI), yes—they are legally a Business Associate under HIPAA and must sign a BAA. If they only write code using synthetic data inside your own VPC without ever accessing PHI, some teams operate without a vendor BAA, though most health systems still require one."
  - question: "What is the biggest hidden cost in EHR integration projects?"
    answer: "Sandbox vs. production approval timelines and marketplace fees (such as Epic App Orchard or athenahealth Marketplace) alongside edge-case data mapping for custom clinic workflows."
---

Generic B2B directories rank agencies by marketing polish and broad client stars. In digital health, hiring the wrong studio doesn't just waste budget—it can block hospital pilots, fail security reviews, or create HIPAA liability.

Use these **7 technical and legal checks** before shortlisting any healthcare software or EHR integration partner:

## 1. Confirm BAA Readiness Upfront
Ask directly: *"Will your legal entity sign a Business Associate Agreement (BAA), and does that extend to any subcontractors?"*

If an agency claims *"we build on AWS so AWS covers HIPAA,"* treat that as a red flag. HIPAA is a shared responsibility: cloud infrastructure eligibility does not replace encrypted application architecture, audit logging, and contractual liability.

## 2. Separate Synthetic Prototypes from Production EHR Access
Ask to speak with an engineer who has shipped an integration to your target EHR (**Epic**, **athenahealth**, **Oracle Health/Cerner**, or **Elation**). Specifically verify:
* Have they taken an app through **Epic App Orchard** or **athenahealth Marketplace** review?
* Do they build natively on **FHIR R4 / SMART on FHIR**, or rely solely on legacy HL7 v2 feeds?
* How do they handle OAuth 2.0 scopes (patient-facing vs. system-to-system)?

## 3. Audit Cloud & Data Residency Rules
Many US healthcare payers and clinic groups mandate **US-only engineering access** for production environments containing PHI. Confirm whether the agency's developers are US-onshore, nearshore, or offshore—and how staging environments use anonymized/synthetic data.

## 4. Check the 4 Core Technical Safeguards
Every sprint-one HIPAA architecture should include:
* **Encryption at rest (AES-256) and in transit (TLS 1.2/1.3)**
* **Role-Based Access Control (RBAC)** and enforced **MFA**
* **Immutable audit logs** recording every PHI read, export, or modification
* **Automated backup & breach-notification runbooks**

## 5. Understand Realistic Budget Tiers
* **\$25k–\$50k:** Focused telehealth MVP or read-only SMART on FHIR integration
* **\$50k–\$150k:** Full patient/clinician platform + bidirectional EHR sync
* **\$150k+:** Multi-EHR enterprise workflows, FDA SaMD, or HITRUST-aligned builds

---

Ready to compare specialists? Browse our [Healthcare & EHR Integration Directory](/healthcare/) or [request 3 tailored agency matches](/match/?vertical=healthcare).

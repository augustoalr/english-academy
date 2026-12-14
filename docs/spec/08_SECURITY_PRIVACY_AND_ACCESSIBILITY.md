# Security, Privacy, Child Safety and Accessibility

**Version:** 1.0 | **Status:** Required design baseline; obtain legal review before launch

## 1. Security principles

- Least privilege.
- Server-side authorization.
- Secure session handling.
- Strong protection of administrative actions.
- No secrets in frontend bundles or repositories.
- Input validation on client and server.
- Rate limiting for authentication and assessment submission.
- Dependency updates and vulnerability review.
- Backups and documented recovery procedure.

## 2. Authentication and authorization

- Use managed authentication where possible.
- Verify email/account recovery flows.
- Protect admin routes and operations with server-side role checks.
- Do not trust client-supplied `user_id` for ownership.
- Learners must not be able to change role, entitlement, assessment score or progress for another user.
- Audit role changes, content publication, refunds and entitlement overrides.

## 3. Personal data minimization

Collect only what is needed to provide the service:
- account identifier and email;
- optional display name;
- learning progress;
- subscription/transaction references;
- support requests.

Avoid collecting precise location, sensitive demographic data or unnecessary profile details. Define retention, export and deletion processes before launch.

## 4. Minors and all-age positioning

The intended audience includes multiple age groups, but a public product for minors requires additional safeguards and legal review before launch:
- age-appropriate onboarding and content;
- parental consent/authorization where required by applicable law;
- restrictions on public profiles, messaging and social discovery;
- minimal personal data collection;
- clear reporting and support routes;
- child-appropriate advertising and analytics practices;
- regional privacy-law review.

Do not launch child-directed features merely because the product is educational. Until the policy is defined, avoid collecting a learner's birth date unless legally and operationally necessary.

## 5. Payments

- Use a reputable payment provider and hosted/secure payment components.
- Do not store raw card numbers or CVV.
- Verify webhook signatures.
- Make webhook processing idempotent.
- Reconcile provider state with internal entitlements.
- Define grace periods, cancellations, failed payments, refunds and chargebacks.
- Keep payment provider secrets server-side.

## 6. Accessibility

Engineering target: WCAG 2.2 AA.
- Semantic headings and landmarks.
- Full keyboard navigation.
- Visible focus indicators.
- Accessible labels and error messages.
- Adequate contrast.
- Do not rely on colour alone.
- Captions/transcripts for audio.
- Text alternatives for meaningful images.
- Respect reduced-motion preferences.
- Avoid forced timers unless pedagogically justified.
- Responsive layout and usable touch targets.

## 7. Audio and content rights

Maintain a rights register for all audio, images and readings:
- creator/owner;
- license/contract;
- permitted use;
- territory and duration;
- attribution requirements;
- consent for identifiable voices;
- source and asset version.

Do not scrape copyrighted coursebook or platform content.

## 8. Incident readiness

Document:
- how to revoke compromised credentials;
- how to disable an affected integration;
- how to restore database backups;
- how to notify affected users/regulators where required;
- how to preserve audit evidence;
- who is responsible for incident response.

## 9. Legal review

Before launch, obtain qualified review for applicable privacy, consumer protection, subscription cancellation, tax, payment, child safety, accessibility and intellectual-property obligations in the markets served. This document is an engineering baseline, not legal advice.

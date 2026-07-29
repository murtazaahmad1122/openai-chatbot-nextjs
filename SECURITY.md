# Security Policy

## Reporting a vulnerability

Please do not publish security vulnerabilities in a public issue. Contact the
repository owner privately through the contact information on the GitHub
profile.

Include the affected route or component, reproduction steps, expected impact,
and any suggested mitigation.

## Secrets

This repository must never contain real OpenAI keys, MongoDB credentials,
session secrets, or administrator passwords. Use `.env.local` for local secrets
and `.env.example` only for safe placeholders.

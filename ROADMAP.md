# Product and Engineering Roadmap

This roadmap describes realistic next steps for evolving the portfolio project
into a production-ready AI platform.

## Phase 1 - Quality and automated testing

- [ ] Unit tests for services, serializers, and validation schemas
- [ ] Repository integration tests using a dedicated MongoDB test database
- [ ] API tests for authentication, authorization, and chat ownership
- [x] Initial Cypress coverage for authentication, route protection, and responsive UI
- [ ] Expanded browser tests for streaming, history, and admin workflows
- [x] Continuous integration for lint, production builds, and Cypress tests

## Phase 2 - Authentication hardening

- [ ] Email verification
- [ ] Secure password reset flow
- [ ] Session revocation and active-device management
- [ ] Login throttling and account lockout rules
- [ ] Optional OAuth providers
- [ ] Optional multi-factor authentication

## Phase 3 - AI capabilities

- [ ] Model and response-style preferences
- [ ] Conversation renaming and search
- [ ] File and image input
- [ ] Structured outputs
- [ ] Tool and function calling
- [ ] Retrieval-augmented generation with citations
- [ ] Usage and token reporting

## Phase 4 - Platform operations

- [ ] Distributed rate limiting
- [ ] Structured application logs
- [ ] Error monitoring and alerting
- [ ] Request tracing and performance metrics
- [ ] Database backup and recovery procedures
- [ ] Content moderation and abuse controls
- [ ] Privacy controls and account deletion

## Phase 5 - Deployment

- [x] Multi-stage production Docker image
- [x] Docker Compose application and MongoDB environment
- [x] Container and database health checks
- [ ] Managed MongoDB deployment
- [ ] Secret management through the hosting platform
- [ ] Preview deployments for pull requests
- [ ] Production health checks
- [ ] Custom domain and HTTPS

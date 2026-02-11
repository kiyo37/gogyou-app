# Architecture

This repository provides an MVP focused on low-cost public validation.

## Request Flow
1. User submits answers from `/diagnose/`.
2. Lambda scores answers using `config.json` from S3.
3. Lambda stores result in DynamoDB.
4. Frontend loads result by `result_id`.
5. Logged-in users can load history from `/me/history`.

## Data Model
Table: `results`
- `result_id` (PK)
- `created_at`
- `anon_id`
- `user_id` (optional)
- `answers`
- `mbti`
- `scores`
- `text`

GSI: `gsi_user_created`
- PK: `user_id`
- SK: `created_at`

## Security
- Google OAuth credentials are read from SSM Parameter Store.
- `/me/*` routes are protected by API Gateway JWT authorizer.
- Public routes are anonymous.
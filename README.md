# gogyou-app

MBTIの4軸の考え方と陰陽五行の発想を組み合わせた、公開向け性格診断MVPです。

## 技術構成
- フロントエンド: Next.js 14 App Router（`output: "export"`）
- API: API Gateway HTTP API + Lambda（Node.js 20）
- データ: DynamoDB + S3（`config.json`）
- 認証: Cognito Hosted UI + Google IdP
- IaC: Terraform

## ディレクトリ
- `frontend/`
- `backend/lambda/`
- `infra/`
- `config/config.json`

## 実行対象
- 本番デプロイ対象のLambdaコードは `backend/lambda/` のみ
- `backend/src/` は旧スキャフォールド（デプロイ対象外）

## 事前準備
- Terraform 1.5以上
- AWS CLI
- AWS認証情報（`aws configure` 等）
- Node.js 20以上 + npm
  - `terraform apply` 中に `npm install` を実行します
- SSM Parameter Store に以下を作成
  - `/${project}/${stage}/oauth/google/client_id`
  - `/${project}/${stage}/oauth/google/client_secret`

## デプロイ手順
1. `infra/terraform.tfvars.example` をコピーして `infra/terraform.tfvars` を作成
2. 値を環境に合わせて編集
3. Terraform実行

```bash
cd infra
terraform init
terraform apply
```

## `terraform.tfvars` 例
```hcl
project                       = "gogyou"
stage                         = "dev"
region                        = "ap-northeast-1"
google_client_id_ssm_path     = "/gogyou/dev/oauth/google/client_id"
google_client_secret_ssm_path = "/gogyou/dev/oauth/google/client_secret"
callback_urls                 = ["http://localhost:3000/auth/callback"]
logout_urls                   = ["http://localhost:3000/"]
```

## API
- `POST /diagnose`
- `GET /result/{id}`
- `POST /me/diagnose`（JWT必須）
- `GET /me/history`（JWT必須）

## フロントルート
- `/`
- `/diagnose/`
- `/result/?id=<result_id>`
- `/history/`
- `/auth/callback/`

## 注意点
- APIは仕様どおり `GET /result/{id}` を提供
- フロントは静的出力都合で結果画面を `/result/?id=...` で表示
- `callback_urls` / `logout_urls` は本番ドメインに合わせて更新が必要
- `infra/modules/web/main.tf` は `aws s3 sync` と CloudFront invalidate をローカル実行

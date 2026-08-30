# gogyou-app

MBTIの4軸と陰陽五行の考え方を組み合わせた、公開向け自己理解診断MVPです。

## 技術構成
- フロントエンド: Next.js 14 App Router（`output: "export"`）
- API: API Gateway HTTP API + Lambda（Node.js 20）
- データ: DynamoDB + S3（`config.json`）
- 認証: Cognito Hosted UI + Google IdP（`enable_auth=true`時）
- IaC: Terraform

## ランタイムアーキテクチャ

[![gogyou-appのランタイムアーキテクチャ](docs/runtime-architecture.visual-check.2048x1320.light.png)](https://kiyo37.github.io/gogyou-app/runtime-architecture.html)

[操作可能なランタイム構成図をブラウザで開く](https://kiyo37.github.io/gogyou-app/runtime-architecture.html)

## ディレクトリ
- `frontend/`
- `backend/lambda/`
- `infra/`
- `config/config.json`

## 前提
- Terraform 1.5以上
- AWS CLI
- AWS認証情報（`aws configure` など）
- Node.js 20以上 + npm
- `enable_auth=true` の場合は SSM Parameter Store に以下を作成
  - `/${project}/${stage}/oauth/google/client_id`
  - `/${project}/${stage}/oauth/google/client_secret`

## デプロイ手順
1. `infra/terraform.tfvars` を作成
```bash
cd infra
cp terraform.tfvars.example terraform.tfvars
```
2. `infra/terraform.tfvars` を編集
3. Terraformを実行
```bash
terraform init
terraform apply
```

## `terraform.tfvars` 例
```hcl
project                       = "gogyou"
stage                         = "dev"
region                        = "ap-northeast-1"
enable_auth                   = false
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

## 画面
- `/`
- `/diagnose/`
- `/result/?id=<result_id>`
- `/history/`
- `/auth/callback/`

## 運用メモ
- 匿名公開のみ先に行う場合は `enable_auth = false` を使用
- CloudFront配信更新は `terraform apply` で反映

## 表示言語ポリシー
- ユーザー向け文言は原則すべて日本語で実装します。
- 新規画面・新規機能追加時も同じポリシーを適用します。

## 陰陽五行の反映
- 各質問に `element`（`wood`/`fire`/`earth`/`metal`/`water`）と `polarity`（`yin`/`yang`）を設定
- 回答値（0〜4）を使って五行比率（%）と陰陽比率（%）を計算
- 結果APIに `five_elements` / `dominant_element` / `weakest_element` / `yin_yang` を含めて返却

あなたは本プロジェクトの専属開発AIです。
ここから「ゼロからの新規構築」として設計・実装を進めてください。

# 1. プロジェクト目的
MBTIの4軸の考え方と、東洋思想の「陰陽五行」を組み合わせた  
パブリック向け性格診断サービスを構築します（MVP → 拡張前提）。

重要：
- MBTI®の公式診断ではない
- 学習・自己理解を目的とした独自ロジック
- まずは“低コストで公開して検証”を最優先

# 2. サービス方針（確定）
## UX 方針（A案）
- 診断フォーム：ログイン不要
- 結果閲覧：URL共有OK（誰でも閲覧）
- 履歴のみログイン必須
- ログイン方式：Googleログインのみ

## 非機能方針
- SSRは使わない（静的SPA）
- モバイル/ブラウザ両対応（レスポンシブ）
- 低コスト・サーバレス中心
- Terraform でインフラ一括構築
- シークレットは SSM Parameter Store 管理

# 3. 技術スタック（採用）
## フロント
- Next.js 14（App Router）
- output: "export"（static）
- S3 + CloudFront 配信
- PWA化は後フェーズ

## API
- API Gateway HTTP API
- Lambda (Node.js 20)
- DynamoDB
- S3（config.json）

## 認証
- Amazon Cognito Hosted UI
- Google IdP のみ
- JWT Authorizer で /me 系APIを保護

## IaC
- Terraform
- terraform apply だけで
  - API
  - 認証
  - Web配信
  - Webビルド→S3アップロード
  まで完結

# 4. 機能要件

## 4-1. 診断機能（匿名）
- POST /diagnose  
  - 回答JSON → スコア計算  
  - 結果を DynamoDB に保存  
  - result_id を返却

- GET /result/{id}
  - 結果閲覧（公開）

## 4-2. ログイン診断（任意）
- POST /me/diagnose（JWT必須）
  - user_id=sub を付与して保存

## 4-3. 履歴
- GET /me/history（JWT必須）
  - user_id でGSI検索
  - 一覧返却

## 4-4. フロント画面
- /
  - トップ

- /diagnose
  - 質問フォーム

- /result/{id}
  - 結果表示

- /history
  - 未ログイン→Googleログインボタン
  - ログイン→履歴表示

- /auth/callback
  - Hosted UI コールバック処理

# 5. データ設計

## DynamoDB: results
PK: result_id  
GSI: gsi_user_created
- PK: user_id
- SK: created_at

Item:
- result_id
- created_at
- anon_id
- user_id（ログイン時のみ）
- answers
- mbti
- scores
- text

## config.json
- questions
- weights
- templates
- scoring rules
（設定駆動でロジック変更可能）

# 6. セキュリティ方針
- Google OAuth Client ID/Secret は SSM 管理
  - /${project}/${stage}/oauth/google/client_id
  - /${project}/${stage}/oauth/google/client_secret

- /me/* は API Gateway JWT Authorizer
- 診断APIは公開

# 7. 実装ルール
- まず“動く最小形”
- 差分実装
- 説明可能な設計
- 教材化を意識

# 8. まずあなたにやってほしいこと

## STEP 1: 構成設計
以下を提示してください。

1) ディレクトリ構成案  
2) Terraform構成ファイル一覧  
3) API仕様  
4) フロント画面遷移  
5) 実装順序（最短で公開できる流れ）

## STEP 2: その後
設計合意後に、
- Terraformコード
- Lambdaコード
- Next.jsコード
を順に作成します。

---

ここから開始してください。  
まず「構成設計」を提示してください。

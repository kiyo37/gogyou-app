variable "name" { type = string }
variable "region" { type = string }
variable "enable_auth" { type = bool }
variable "results_table" { type = string }
variable "config_bucket" { type = string }
variable "lambda_src_dir" { type = string }
variable "user_pool_id" {
  type    = string
  default = ""
}
variable "user_pool_client" {
  type    = string
  default = ""
}

data "aws_caller_identity" "current" {}

resource "null_resource" "lambda_prepare" {
  triggers = {
    source_hash = sha1(join("", [for f in fileset(var.lambda_src_dir, "*.js") : filesha1("${var.lambda_src_dir}/${f}")]))
    pkg_hash    = fileexists("${var.lambda_src_dir}/package.json") ? filesha1("${var.lambda_src_dir}/package.json") : ""
  }

  provisioner "local-exec" {
    interpreter = ["C:/Program Files/Git/bin/bash.exe", "-lc"]
    working_dir = var.lambda_src_dir
    command     = "npm install --omit=dev"
  }
}

data "archive_file" "lambda_bundle" {
  type        = "zip"
  source_dir  = var.lambda_src_dir
  output_path = "${path.module}/lambda.zip"
  depends_on  = [null_resource.lambda_prepare]
}

data "aws_iam_policy_document" "assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "lambda" {
  name               = "${var.name}-lambda"
  assume_role_policy = data.aws_iam_policy_document.assume.json
}

resource "aws_iam_role_policy" "lambda" {
  name = "${var.name}-lambda"
  role = aws_iam_role.lambda.id

  policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Action = ["dynamodb:PutItem", "dynamodb:GetItem", "dynamodb:Query"],
        Effect = "Allow",
        Resource = [
          "arn:aws:dynamodb:${var.region}:${data.aws_caller_identity.current.account_id}:table/${var.results_table}",
          "arn:aws:dynamodb:${var.region}:${data.aws_caller_identity.current.account_id}:table/${var.results_table}/index/*"
        ]
      },
      {
        Action = ["s3:GetObject"],
        Effect = "Allow",
        Resource = "arn:aws:s3:::${var.config_bucket}/*"
      },
      {
        Action = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"],
        Effect = "Allow",
        Resource = "*"
      }
    ]
  })
}

resource "aws_lambda_function" "diagnose" {
  function_name    = "${var.name}-diagnose"
  role             = aws_iam_role.lambda.arn
  runtime          = "nodejs20.x"
  handler          = "diagnose.handler"
  filename         = data.archive_file.lambda_bundle.output_path
  source_code_hash = data.archive_file.lambda_bundle.output_base64sha256

  environment {
    variables = {
      RESULTS_TABLE = var.results_table
      CONFIG_BUCKET = var.config_bucket
      CONFIG_KEY    = "config.json"
    }
  }
}

resource "aws_lambda_function" "me_diagnose" {
  function_name    = "${var.name}-me-diagnose"
  role             = aws_iam_role.lambda.arn
  runtime          = "nodejs20.x"
  handler          = "meDiagnose.handler"
  filename         = data.archive_file.lambda_bundle.output_path
  source_code_hash = data.archive_file.lambda_bundle.output_base64sha256

  environment {
    variables = {
      RESULTS_TABLE = var.results_table
      CONFIG_BUCKET = var.config_bucket
      CONFIG_KEY    = "config.json"
    }
  }
}

resource "aws_lambda_function" "result" {
  function_name    = "${var.name}-result"
  role             = aws_iam_role.lambda.arn
  runtime          = "nodejs20.x"
  handler          = "result.handler"
  filename         = data.archive_file.lambda_bundle.output_path
  source_code_hash = data.archive_file.lambda_bundle.output_base64sha256

  environment {
    variables = {
      RESULTS_TABLE = var.results_table
    }
  }
}

resource "aws_lambda_function" "me_history" {
  function_name    = "${var.name}-me-history"
  role             = aws_iam_role.lambda.arn
  runtime          = "nodejs20.x"
  handler          = "meHistory.handler"
  filename         = data.archive_file.lambda_bundle.output_path
  source_code_hash = data.archive_file.lambda_bundle.output_base64sha256

  environment {
    variables = {
      RESULTS_TABLE = var.results_table
      RESULTS_GSI   = "gsi_user_created"
    }
  }
}

resource "aws_apigatewayv2_api" "http" {
  name          = "${var.name}-api"
  protocol_type = "HTTP"

  cors_configuration {
    allow_headers = ["authorization", "content-type"]
    allow_methods = ["GET", "POST", "OPTIONS"]
    allow_origins = ["*"]
    expose_headers = ["content-type"]
    max_age = 86400
  }
}

resource "aws_apigatewayv2_authorizer" "jwt" {
  count            = var.enable_auth ? 1 : 0
  api_id           = aws_apigatewayv2_api.http.id
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]
  name             = "${var.name}-jwt"

  jwt_configuration {
    audience = [var.user_pool_client]
    issuer   = "https://cognito-idp.${var.region}.amazonaws.com/${var.user_pool_id}"
  }
}

resource "aws_apigatewayv2_integration" "diagnose" {
  api_id                 = aws_apigatewayv2_api.http.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.diagnose.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_integration" "me_diagnose" {
  api_id                 = aws_apigatewayv2_api.http.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.me_diagnose.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_integration" "result" {
  api_id                 = aws_apigatewayv2_api.http.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.result.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_integration" "me_history" {
  api_id                 = aws_apigatewayv2_api.http.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.me_history.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "diagnose" {
  api_id    = aws_apigatewayv2_api.http.id
  route_key = "POST /diagnose"
  target    = "integrations/${aws_apigatewayv2_integration.diagnose.id}"
}

resource "aws_apigatewayv2_route" "result" {
  api_id    = aws_apigatewayv2_api.http.id
  route_key = "GET /result/{id}"
  target    = "integrations/${aws_apigatewayv2_integration.result.id}"
}

resource "aws_apigatewayv2_route" "me_diagnose" {
  count              = var.enable_auth ? 1 : 0
  api_id             = aws_apigatewayv2_api.http.id
  route_key          = "POST /me/diagnose"
  target             = "integrations/${aws_apigatewayv2_integration.me_diagnose.id}"
  authorizer_id      = aws_apigatewayv2_authorizer.jwt[0].id
  authorization_type = "JWT"
}

resource "aws_apigatewayv2_route" "me_history" {
  count              = var.enable_auth ? 1 : 0
  api_id             = aws_apigatewayv2_api.http.id
  route_key          = "GET /me/history"
  target             = "integrations/${aws_apigatewayv2_integration.me_history.id}"
  authorizer_id      = aws_apigatewayv2_authorizer.jwt[0].id
  authorization_type = "JWT"
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.http.id
  name        = "$default"
  auto_deploy = true
}

resource "aws_lambda_permission" "diagnose" {
  statement_id  = "AllowInvokeDiagnose"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.diagnose.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http.execution_arn}/*/*"
}

resource "aws_lambda_permission" "me_diagnose" {
  statement_id  = "AllowInvokeMeDiagnose"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.me_diagnose.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http.execution_arn}/*/*"
}

resource "aws_lambda_permission" "result" {
  statement_id  = "AllowInvokeResult"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.result.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http.execution_arn}/*/*"
}

resource "aws_lambda_permission" "history" {
  statement_id  = "AllowInvokeHistory"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.me_history.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http.execution_arn}/*/*"
}

output "api_base_url" {
  value = aws_apigatewayv2_api.http.api_endpoint
}

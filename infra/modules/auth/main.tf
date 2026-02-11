variable "name" { type = string }
variable "region" { type = string }
variable "google_client_id_ssm_path" { type = string }
variable "google_client_secret_ssm_path" { type = string }

variable "callback_urls" {
  type    = list(string)
  default = ["http://localhost:3000/auth/callback"]
}

variable "logout_urls" {
  type    = list(string)
  default = ["http://localhost:3000/"]
}

data "aws_ssm_parameter" "google_client_id" {
  name = var.google_client_id_ssm_path
}

data "aws_ssm_parameter" "google_client_secret" {
  name            = var.google_client_secret_ssm_path
  with_decryption = true
}

resource "aws_cognito_user_pool" "main" {
  name = "${var.name}-pool"
}

resource "aws_cognito_identity_provider" "google" {
  user_pool_id  = aws_cognito_user_pool.main.id
  provider_name = "Google"
  provider_type = "Google"

  provider_details = {
    authorize_scopes = "openid profile email"
    client_id        = data.aws_ssm_parameter.google_client_id.value
    client_secret    = data.aws_ssm_parameter.google_client_secret.value
  }

  attribute_mapping = {
    email    = "email"
    username = "sub"
  }
}

resource "aws_cognito_user_pool_client" "client" {
  name         = "${var.name}-client"
  user_pool_id = aws_cognito_user_pool.main.id

  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_flows                  = ["implicit"]
  allowed_oauth_scopes                 = ["openid", "profile", "email"]
  supported_identity_providers         = ["Google"]
  callback_urls                        = var.callback_urls
  logout_urls                          = var.logout_urls

  depends_on = [aws_cognito_identity_provider.google]
}

resource "aws_cognito_user_pool_domain" "domain" {
  domain       = "${var.name}-auth"
  user_pool_id = aws_cognito_user_pool.main.id
}

output "user_pool_id" { value = aws_cognito_user_pool.main.id }
output "user_pool_client_id" { value = aws_cognito_user_pool_client.client.id }
output "hosted_ui_domain" { value = "https://${aws_cognito_user_pool_domain.domain.domain}.auth.${var.region}.amazoncognito.com" }
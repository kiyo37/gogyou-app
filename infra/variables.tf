variable "project" { type = string }
variable "stage" { type = string }
variable "region" { type = string }
variable "enable_auth" {
  type    = bool
  default = false
}

variable "config_path" {
  type    = string
  default = "../config/config.json"
}

variable "frontend_dir" {
  type    = string
  default = "../frontend"
}

variable "frontend_out_dir" {
  type    = string
  default = "../frontend/out"
}

variable "backend_lambda_dir" {
  type    = string
  default = "../backend/lambda"
}

variable "google_client_id_ssm_path" {
  type    = string
  default = ""
}
variable "google_client_secret_ssm_path" {
  type    = string
  default = ""
}

variable "callback_urls" {
  type    = list(string)
  default = ["http://localhost:3000/auth/callback"]
}

variable "logout_urls" {
  type    = list(string)
  default = ["http://localhost:3000/"]
}

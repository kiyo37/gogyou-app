module "data" {
  source      = "./modules/data"
  name        = local.name
  config_path = var.config_path
}

module "auth" {
  source                        = "./modules/auth"
  name                          = local.name
  region                        = var.region
  google_client_id_ssm_path     = var.google_client_id_ssm_path
  google_client_secret_ssm_path = var.google_client_secret_ssm_path
  callback_urls                 = var.callback_urls
  logout_urls                   = var.logout_urls
}

module "api" {
  source           = "./modules/api"
  name             = local.name
  region           = var.region
  results_table    = module.data.results_table_name
  config_bucket    = module.data.config_bucket_name
  lambda_src_dir   = var.backend_lambda_dir
  user_pool_id     = module.auth.user_pool_id
  user_pool_client = module.auth.user_pool_client_id
}

module "web" {
  source            = "./modules/web"
  name              = local.name
  frontend_dir      = var.frontend_dir
  frontend_out_dir  = var.frontend_out_dir
  api_base_url      = module.api.api_base_url
  cognito_domain    = module.auth.hosted_ui_domain
  cognito_client_id = module.auth.user_pool_client_id
}

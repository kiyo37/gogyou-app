output "api_base_url" {
  value = module.api.api_base_url
}

output "cloudfront_domain" {
  value = module.web.cloudfront_domain
}

output "web_site_url" {
  value = module.web.site_url
}

output "user_pool_id" {
  value = var.enable_auth ? module.auth[0].user_pool_id : null
}

output "user_pool_client_id" {
  value = var.enable_auth ? module.auth[0].user_pool_client_id : null
}

output "hosted_ui_domain" {
  value = var.enable_auth ? module.auth[0].hosted_ui_domain : null
}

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
  value = module.auth.user_pool_id
}

output "user_pool_client_id" {
  value = module.auth.user_pool_client_id
}

output "hosted_ui_domain" {
  value = module.auth.hosted_ui_domain
}
variable "name" { type = string }
variable "frontend_dir" { type = string }
variable "frontend_out_dir" { type = string }
variable "api_base_url" { type = string }
variable "cognito_domain" { type = string }
variable "cognito_client_id" { type = string }

resource "aws_s3_bucket" "web" {
  bucket = "${var.name}-web"
}

resource "aws_s3_bucket_public_access_block" "web" {
  bucket = aws_s3_bucket.web.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_cloudfront_origin_access_control" "oac" {
  name                              = "${var.name}-oac"
  description                       = "OAC for ${var.name}"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_distribution" "cdn" {
  enabled             = true
  default_root_object = "index.html"

  origin {
    domain_name              = aws_s3_bucket.web.bucket_regional_domain_name
    origin_id                = "s3-web"
    origin_access_control_id = aws_cloudfront_origin_access_control.oac.id
  }

  default_cache_behavior {
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    target_origin_id       = "s3-web"
    viewer_protocol_policy = "redirect-to-https"

    forwarded_values {
      query_string = true
      cookies {
        forward = "none"
      }
    }
  }

  custom_error_response {
    error_code            = 403
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 0
  }

  custom_error_response {
    error_code            = 404
    response_code         = 200
    response_page_path    = "/index.html"
    error_caching_min_ttl = 0
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }
}

data "aws_iam_policy_document" "web_bucket" {
  statement {
    sid     = "AllowCloudFrontRead"
    effect  = "Allow"
    actions = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.web.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.cdn.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "web" {
  bucket = aws_s3_bucket.web.id
  policy = data.aws_iam_policy_document.web_bucket.json
}

resource "null_resource" "frontend_build" {
  triggers = {
    build_input = sha1(join("", [for f in fileset(var.frontend_dir, "**") : filesha1("${var.frontend_dir}/${f}")]))
    api_base    = sha1(var.api_base_url)
    cognito     = sha1(var.cognito_domain)
    client_id   = sha1(var.cognito_client_id)
  }

  provisioner "local-exec" {
    working_dir = var.frontend_dir
    command     = "npm install && npm run build"
    environment = {
      NEXT_PUBLIC_API_BASE          = var.api_base_url
      NEXT_PUBLIC_COGNITO_DOMAIN    = var.cognito_domain
      NEXT_PUBLIC_COGNITO_CLIENT_ID = var.cognito_client_id
      NEXT_PUBLIC_COGNITO_REDIRECT  = "http://localhost:3000/auth/callback"
    }
  }
}

resource "null_resource" "frontend_sync" {
  triggers = {
    build_input = null_resource.frontend_build.triggers.build_input
    api_base    = null_resource.frontend_build.triggers.api_base
    cognito     = null_resource.frontend_build.triggers.cognito
    client_id   = null_resource.frontend_build.triggers.client_id
  }

  provisioner "local-exec" {
    command = "aws s3 sync \"${var.frontend_out_dir}\" \"s3://${aws_s3_bucket.web.bucket}\" --delete"
  }

  depends_on = [
    null_resource.frontend_build,
    aws_s3_bucket_policy.web
  ]
}

resource "null_resource" "frontend_invalidation" {
  triggers = {
    sync_id = null_resource.frontend_sync.id
  }

  provisioner "local-exec" {
    command = "aws cloudfront create-invalidation --distribution-id ${aws_cloudfront_distribution.cdn.id} --paths \"/*\""
  }

  depends_on = [null_resource.frontend_sync]
}

output "cloudfront_domain" {
  value = aws_cloudfront_distribution.cdn.domain_name
}

output "site_url" {
  value = "https://${aws_cloudfront_distribution.cdn.domain_name}"
}

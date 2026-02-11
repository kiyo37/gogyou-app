variable "name" { type = string }
variable "config_path" { type = string }

resource "aws_s3_bucket" "config" {
  bucket = "${var.name}-config"
}

resource "aws_s3_object" "config" {
  bucket = aws_s3_bucket.config.id
  key    = "config.json"
  source = var.config_path
  etag   = filemd5(var.config_path)
}

resource "aws_dynamodb_table" "results" {
  name         = "${var.name}-results"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "result_id"

  attribute {
    name = "result_id"
    type = "S"
  }

  attribute {
    name = "user_id"
    type = "S"
  }

  attribute {
    name = "created_at"
    type = "S"
  }

  global_secondary_index {
    name            = "gsi_user_created"
    hash_key        = "user_id"
    range_key       = "created_at"
    projection_type = "ALL"
  }
}

output "results_table_name" { value = aws_dynamodb_table.results.name }
output "config_bucket_name" { value = aws_s3_bucket.config.bucket }
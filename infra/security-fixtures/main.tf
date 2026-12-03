# Deliberately insecure test data. Never apply this.
resource "aws_security_group" "open_admin" {
  name = "fixture-open-admin"
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_s3_bucket" "unencrypted" {
  bucket = "fixture-unencrypted-bucket"
}

resource "aws_s3_bucket" "public" {
  bucket = "fixture-public-bucket"
  acl    = "public-read"
}

resource "aws_s3_bucket_public_access_block" "off" {
  bucket                  = aws_s3_bucket.public.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

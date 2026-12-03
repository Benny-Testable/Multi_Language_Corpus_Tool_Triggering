# DELIBERATELY INSECURE - scanner test data only. Never apply.
resource "aws_security_group" "fixture_open_admin" {
  name = "fixture-open-admin"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 3389
    to_port     = 3389
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_s3_bucket" "fixture_unencrypted" {
  bucket = "fixture-fake-unencrypted-bucket"
}

resource "aws_s3_bucket" "fixture_public" {
  bucket = "fixture-fake-public-bucket"
  acl    = "public-read"
}

resource "aws_s3_bucket_public_access_block" "fixture_public" {
  bucket                  = aws_s3_bucket.fixture_public.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

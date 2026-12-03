# FAKE SAMPLE — scanner fixture only. Do not apply.

resource "aws_s3_bucket" "fixture_public_plain" {
  bucket = "fixture-public-plain-sample"
  acl    = "public-read"
}

# No server-side encryption block intentionally.
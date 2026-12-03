# Deliberately insecure infrastructure for the IaC scanners. Fake names; no real account, VPC or bucket.

# Open security group: every port open to the whole internet.
resource "aws_security_group" "fake_open_ingress" {
  name        = "fake-open-ingress"
  description = "FAKE: allows all traffic from anywhere"
  vpc_id      = "vpc-00000000fake"

  ingress {
    from_port   = 0
    to_port     = 65535
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# Unencrypted bucket: no server-side encryption configuration at all.
resource "aws_s3_bucket" "fake_unencrypted" {
  bucket = "fake-example-unencrypted-bucket-0001"
}

# Public bucket: public ACL and the public-access block switched off.
resource "aws_s3_bucket" "fake_public" {
  bucket = "fake-example-public-bucket-0002"
}

resource "aws_s3_bucket_acl" "fake_public" {
  bucket = aws_s3_bucket.fake_public.id
  acl    = "public-read"
}

resource "aws_s3_bucket_public_access_block" "fake_public" {
  bucket                  = aws_s3_bucket.fake_public.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

# Unencrypted volume and database.
resource "aws_ebs_volume" "fake_unencrypted" {
  availability_zone = "us-east-1a"
  size              = 8
  encrypted         = false
}

resource "aws_db_instance" "fake_unencrypted" {
  identifier        = "fake-unencrypted-db"
  engine            = "postgres"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  username          = "fakeadmin"
  password          = "Fake-Passw0rd-NotReal-4821"
  storage_encrypted = false
}

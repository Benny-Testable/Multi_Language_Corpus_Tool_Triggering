# FAKE SAMPLE — scanner fixture only. Do not apply.
terraform {
  required_version = ">= 1.5.0"
}

resource "aws_security_group" "fixture_open_ssh" {
  name        = "fixture-open-ssh-sample"
  description = "Intentionally overly permissive SSH for IaC scanner tests"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
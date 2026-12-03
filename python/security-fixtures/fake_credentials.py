"""Fake credentials for secret scanners. Fabricated; none of these is real."""

# The AWS documentation example pair (published by AWS as non-functional examples).
AWS_ACCESS_KEY_ID = "AKIAIOSFODNN7EXAMPLE"
AWS_SECRET_ACCESS_KEY = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"

DATABASE_PASSWORD = "Fake-Passw0rd-NotReal-4821"

# A made-up JWT: header and payload are base64 of fake JSON, the signature is filler.
FAKE_JWT = (
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9."
    "eyJzdWIiOiJmYWtlLXVzZXIiLCJuYW1lIjoiRmFrZSBVc2VyIn0."
    "ZmFrZS1zaWduYXR1cmUtbm90LXJlYWwtMDAwMDAwMDAwMDAw"
)

CONNECTION_URL = "postgres://fakeuser:Fake-Passw0rd-NotReal-4821@db.example.invalid:5432/fakedb"

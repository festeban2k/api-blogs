terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = ">= 5.0"
    }
  }

  backend "s3" {
    bucket  = "shared-prod-s3-tfstate"
    region  = "us-east-1"
    encrypt = true
    # dev:  -backend-config="key=dev/blog/terraform.tfstate"
    # prod: -backend-config="key=prod/blog/terraform.tfstate"
  }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = {
      ManagedBy  = "terraform"
      Repository = "api-blog"
      Stack      = "blog"
      Stage      = var.stage
      Owner      = "doormanlatam"
    }
  }
}

data "aws_caller_identity" "current" {}

variable "rest_api_id" {
  type = string
}

variable "resource_id" {
  type = string
}

variable "http_method" {
  type = string
}

variable "lambda_arn" {
  type = string
}

variable "authorizer_id" {
  type    = string
  default = ""
}

variable "use_authorizer" {
  type    = bool
  default = true
}

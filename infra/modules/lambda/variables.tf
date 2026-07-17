variable "function_name" {
  description = "Nombre de la funcion Lambda"
  type        = string
}

variable "role_arn" {
  description = "ARN del IAM Role del Lambda"
  type        = string
}

variable "zip_path" {
  description = "Path al zip del Lambda"
  type        = string
}

variable "runtime" {
  description = "Runtime del Lambda. Ej: nodejs24.x, provided.al2"
  type        = string
  default     = "nodejs24.x"
}

variable "architecture" {
  description = "Arquitectura del Lambda. arm64 o x86_64"
  type        = string
  default     = "arm64"
}

variable "handler" {
  description = "Handler del Lambda. Node: index.handler, Go: bootstrap"
  type        = string
  default     = "index.handler"
}

variable "memory_size" {
  description = "Memoria del Lambda en MB"
  type        = number
  default     = 512
}

variable "timeout" {
  description = "Timeout del Lambda en segundos"
  type        = number
  default     = 30
}

variable "kms_key_arn" {
  description = "ARN de la KMS key para logs"
  type        = string
}

variable "log_retention_days" {
  description = "Dias de retencion de logs en CloudWatch"
  type        = number
  default     = 7
}

variable "environment_variables" {
  description = "Variables de entorno del Lambda"
  type        = map(string)
  default     = {}
}

variable "tags" {
  description = "Tags adicionales"
  type        = map(string)
  default     = {}
}

variable "vpc_subnet_ids" {
  description = "Lista de subnet IDs para VPC config del Lambda"
  type        = list(string)
  default     = []
}

variable "vpc_security_group_ids" {
  description = "Lista de security group IDs para VPC config del Lambda"
  type        = list(string)
  default     = []
}

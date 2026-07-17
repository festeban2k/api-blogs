variable "project" {
  description = "Nombre del proyecto"
  type        = string
}

variable "stage" {
  description = "Ambiente de despliegue"
  type        = string

  validation {
    condition     = contains(["dev", "prod"], var.stage)
    error_message = "stage solo acepta: dev, prod."
  }
}

variable "region" {
  description = "Region AWS"
  type        = string
  default     = "us-east-1"
}

variable "lambda_zip_path" {
  description = "Path al zip del bundle"
  type        = string
}

variable "memory_size" {
  description = "Memoria del Lambda en MB"
  type        = number
  default     = 512
}

variable "timeout" {
  description = "Timeout del Lambda API en segundos"
  type        = number
  default     = 30
}

variable "log_retention_days" {
  description = "Dias de retencion de logs"
  type        = number
  default     = 7
}

variable "lambda_environment_variables" {
  description = "Variables de entorno del Lambda"
  type        = map(string)
  default     = {}
}

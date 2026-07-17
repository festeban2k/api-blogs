output "lambda_api_arn" {
  description = "ARN del Lambda API"
  value       = module.lambda_api.function_arn
}

output "lambda_api_name" {
  description = "Nombre del Lambda API"
  value       = module.lambda_api.function_name
}

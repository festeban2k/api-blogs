output "function_arn" {
  description = "ARN de la funcion Lambda"
  value       = aws_lambda_function.this.arn
}

output "function_name" {
  description = "Nombre de la funcion Lambda"
  value       = aws_lambda_function.this.function_name
}

output "invoke_arn" {
  description = "ARN de invocacion del Lambda - usado por API Gateway"
  value       = aws_lambda_function.this.invoke_arn
}

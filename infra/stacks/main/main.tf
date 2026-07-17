# ------------------------------------------------------------------------------
# Stack: blog
# Lambda Node.js para blog via API Gateway + EventBridge.
# PREREQUISITO:
#   1. npm run build:zip
#   2. stacks kms, agw, dynamodb, evb, s3, opensearch, authorizer desplegados
#   3. tabla doorman-{stage}-dynamo-blog + GSI-BlogPost-Slug + GSI-BlogPost-Status
#      agregada al stack central de DynamoDB (fuera de este repo)
#   4. indice blog-posts en el dominio OpenSearch compartido (ver setup.controller)
# ------------------------------------------------------------------------------

data "terraform_remote_state" "kms" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/kms/terraform.tfstate"
    region = "us-east-1"
  }
}

data "terraform_remote_state" "api_gateway" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/agw/terraform.tfstate"
    region = "us-east-1"
  }
}

data "terraform_remote_state" "dynamodb" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/dynamodb/terraform.tfstate"
    region = "us-east-1"
  }
}

data "terraform_remote_state" "evb" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/evb/terraform.tfstate"
    region = "us-east-1"
  }
}

data "terraform_remote_state" "s3" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/s3/terraform.tfstate"
    region = "us-east-1"
  }
}

data "terraform_remote_state" "opensearch" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/opensearch/terraform.tfstate"
    region = "us-east-1"
  }
}

data "terraform_remote_state" "secrets" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/secrets-manager/terraform.tfstate"
    region = "us-east-1"
  }
}

data "terraform_remote_state" "authorizer" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/authorizer/terraform.tfstate"
    region = "us-east-1"
  }
}

data "terraform_remote_state" "vpc" {
  backend = "s3"
  config = {
    bucket = "shared-prod-s3-tfstate"
    key    = "${var.stage}/vpc/terraform.tfstate"
    region = "us-east-1"
  }
}

# ------------------------------------------------------------------------------
# IAM Role
# ------------------------------------------------------------------------------
resource "aws_iam_role" "this" {
  name = "${var.project}-${var.stage}-role-blog"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })

  tags = {
    Name  = "${var.project}-${var.stage}-role-blog"
    Stage = var.stage
  }
}

resource "aws_iam_role_policy_attachment" "basic" {
  role       = aws_iam_role.this.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy_attachment" "vpc" {
  role       = aws_iam_role.this.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
}

resource "aws_iam_role_policy" "permissions" {
  name = "${var.project}-${var.stage}-policy-blog"
  role = aws_iam_role.this.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "DynamoDB"
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:Scan",
          "dynamodb:Query",
          "dynamodb:PutItem",
          "dynamodb:UpdateItem",
          "dynamodb:DeleteItem"
        ]
        Resource = [
          data.terraform_remote_state.dynamodb.outputs.table_arns["blog"],
          "${data.terraform_remote_state.dynamodb.outputs.table_arns["blog"]}/index/*",
        ]
      },
      {
        Sid      = "S3"
        Effect   = "Allow"
        Action   = ["s3:GetObject", "s3:PutObject"]
        Resource = ["${data.terraform_remote_state.s3.outputs.bucket_arn}/*"]
      },
      {
        Sid    = "EventBridge"
        Effect = "Allow"
        Action = ["events:PutEvents"]
        Resource = [
          data.terraform_remote_state.evb.outputs.event_bus_arns["blog"]
        ]
      },
      {
        Sid    = "OpenSearch"
        Effect = "Allow"
        Action = [
          "es:ESHttpGet",
          "es:ESHttpPost",
          "es:ESHttpPut",
          "es:ESHttpDelete",
          "es:ESHttpHead"
        ]
        Resource = ["${data.terraform_remote_state.opensearch.outputs.domain_arn}/*"]
      },
      {
        Sid    = "SecretsManagerRead"
        Effect = "Allow"
        Action = ["secretsmanager:GetSecretValue"]
        Resource = [
          data.terraform_remote_state.secrets.outputs.secret_arns["opensearch_host"],
          data.terraform_remote_state.secrets.outputs.secret_arns["opensearch_username"],
          data.terraform_remote_state.secrets.outputs.secret_arns["opensearch_password"],
          data.terraform_remote_state.secrets.outputs.secret_arns["sys_user_email"],
          data.terraform_remote_state.secrets.outputs.secret_arns["sys_user_password"],
        ]
      },
      {
        Sid      = "KMSDecryptLambda"
        Effect   = "Allow"
        Action   = ["kms:Decrypt", "kms:GenerateDataKey"]
        Resource = [data.terraform_remote_state.kms.outputs.kms_lambda_key_arn]
      },
      {
        Sid      = "KMSDecryptDynamoDB"
        Effect   = "Allow"
        Action   = ["kms:Decrypt", "kms:GenerateDataKey"]
        Resource = [data.terraform_remote_state.kms.outputs.kms_dynamodb_key_arn]
      },
      {
        Sid      = "KMSDecryptSecretsManager"
        Effect   = "Allow"
        Action   = ["kms:Decrypt", "kms:GenerateDataKey"]
        Resource = [data.terraform_remote_state.kms.outputs.kms_secrets_manager_key_arn]
      },
      {
        Sid      = "KMSDecryptS3"
        Effect   = "Allow"
        Action   = ["kms:Decrypt", "kms:GenerateDataKey"]
        Resource = [data.terraform_remote_state.kms.outputs.kms_s3_key_arn]
      },
      {
        Sid      = "KMSDecryptOpenSearch"
        Effect   = "Allow"
        Action   = ["kms:Decrypt", "kms:GenerateDataKey"]
        Resource = [data.terraform_remote_state.kms.outputs.kms_opensearch_key_arn]
      },
      {
        Sid      = "KMSDecryptEventBridge"
        Effect   = "Allow"
        Action   = ["kms:Decrypt", "kms:GenerateDataKey"]
        Resource = [data.terraform_remote_state.kms.outputs.kms_eventbridge_key_arn]
      }
    ]
  })
}

# ------------------------------------------------------------------------------
# Lambda API
# ------------------------------------------------------------------------------
module "lambda_api" {
  source = "../../modules/lambda"

  function_name      = "${var.project}-${var.stage}-ld-blog-api"
  role_arn           = aws_iam_role.this.arn
  zip_path           = var.lambda_zip_path
  runtime            = "nodejs24.x"
  architecture       = "arm64"
  handler            = "index.handler"
  memory_size        = var.memory_size
  timeout            = var.timeout
  kms_key_arn        = data.terraform_remote_state.kms.outputs.kms_lambda_key_arn
  log_retention_days = var.log_retention_days

  vpc_subnet_ids         = data.terraform_remote_state.vpc.outputs.private_subnet_ids_list
  vpc_security_group_ids = [data.terraform_remote_state.opensearch.outputs.opensearch_client_security_group_id]

  environment_variables = merge(
    { STAGE = var.stage },
    var.lambda_environment_variables
  )

  tags = { Stage = var.stage, Project = var.project }
}

# ------------------------------------------------------------------------------
# Lambdas EventBridge — sync a OpenSearch
# ------------------------------------------------------------------------------
module "lambda_on_blog_post_created" {
  source = "../../modules/lambda"

  function_name      = "${var.project}-${var.stage}-ld-blog-on-blog-post-created"
  role_arn           = aws_iam_role.this.arn
  zip_path           = var.lambda_zip_path
  runtime            = "nodejs24.x"
  architecture       = "arm64"
  handler            = "index.onBlogPostCreated"
  memory_size        = var.memory_size
  timeout            = 60
  kms_key_arn        = data.terraform_remote_state.kms.outputs.kms_lambda_key_arn
  log_retention_days = var.log_retention_days

  vpc_subnet_ids         = data.terraform_remote_state.vpc.outputs.private_subnet_ids_list
  vpc_security_group_ids = [data.terraform_remote_state.opensearch.outputs.opensearch_client_security_group_id]

  environment_variables = merge(
    { STAGE = var.stage },
    var.lambda_environment_variables
  )

  tags = { Stage = var.stage, Project = var.project }
}

module "lambda_on_blog_post_updated" {
  source = "../../modules/lambda"

  function_name      = "${var.project}-${var.stage}-ld-blog-on-blog-post-updated"
  role_arn           = aws_iam_role.this.arn
  zip_path           = var.lambda_zip_path
  runtime            = "nodejs24.x"
  architecture       = "arm64"
  handler            = "index.onBlogPostUpdated"
  memory_size        = var.memory_size
  timeout            = 60
  kms_key_arn        = data.terraform_remote_state.kms.outputs.kms_lambda_key_arn
  log_retention_days = var.log_retention_days

  vpc_subnet_ids         = data.terraform_remote_state.vpc.outputs.private_subnet_ids_list
  vpc_security_group_ids = [data.terraform_remote_state.opensearch.outputs.opensearch_client_security_group_id]

  environment_variables = merge(
    { STAGE = var.stage },
    var.lambda_environment_variables
  )

  tags = { Stage = var.stage, Project = var.project }
}

module "lambda_on_blog_post_deleted" {
  source = "../../modules/lambda"

  function_name      = "${var.project}-${var.stage}-ld-blog-on-blog-post-deleted"
  role_arn           = aws_iam_role.this.arn
  zip_path           = var.lambda_zip_path
  runtime            = "nodejs24.x"
  architecture       = "arm64"
  handler            = "index.onBlogPostDeleted"
  memory_size        = var.memory_size
  timeout            = 60
  kms_key_arn        = data.terraform_remote_state.kms.outputs.kms_lambda_key_arn
  log_retention_days = var.log_retention_days

  vpc_subnet_ids         = data.terraform_remote_state.vpc.outputs.private_subnet_ids_list
  vpc_security_group_ids = [data.terraform_remote_state.opensearch.outputs.opensearch_client_security_group_id]

  environment_variables = merge(
    { STAGE = var.stage },
    var.lambda_environment_variables
  )

  tags = { Stage = var.stage, Project = var.project }
}

# ------------------------------------------------------------------------------
# Lambda Permissions — API Gateway
# ------------------------------------------------------------------------------
resource "aws_lambda_permission" "apigw" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = module.lambda_api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "arn:aws:execute-api:${var.region}:${data.aws_caller_identity.current.account_id}:${data.terraform_remote_state.api_gateway.outputs.api_id}/*/*"
}

# ------------------------------------------------------------------------------
# Lambda Permissions — EventBridge
# ------------------------------------------------------------------------------
resource "aws_lambda_permission" "evb_on_blog_post_created" {
  statement_id  = "AllowEventBridgeInvoke"
  action        = "lambda:InvokeFunction"
  function_name = module.lambda_on_blog_post_created.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.on_blog_post_created.arn
}

resource "aws_lambda_permission" "evb_on_blog_post_updated" {
  statement_id  = "AllowEventBridgeInvoke"
  action        = "lambda:InvokeFunction"
  function_name = module.lambda_on_blog_post_updated.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.on_blog_post_updated.arn
}

resource "aws_lambda_permission" "evb_on_blog_post_deleted" {
  statement_id  = "AllowEventBridgeInvoke"
  action        = "lambda:InvokeFunction"
  function_name = module.lambda_on_blog_post_deleted.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.on_blog_post_deleted.arn
}

# ------------------------------------------------------------------------------
# EventBridge Rules + Targets
# ------------------------------------------------------------------------------
resource "aws_cloudwatch_event_rule" "on_blog_post_created" {
  name           = "${var.project}-${var.stage}-evb-blog-on-blog-post-created"
  event_bus_name = data.terraform_remote_state.evb.outputs.event_bus_names["blog"]

  event_pattern = jsonencode({
    source      = ["custom.blogPost.created"]
    detail-type = ["blogPost"]
  })

  tags = { Stage = var.stage, Project = var.project }
}

resource "aws_cloudwatch_event_rule" "on_blog_post_updated" {
  name           = "${var.project}-${var.stage}-evb-blog-on-blog-post-updated"
  event_bus_name = data.terraform_remote_state.evb.outputs.event_bus_names["blog"]

  event_pattern = jsonencode({
    source      = ["custom.blogPost.updated"]
    detail-type = ["blogPost"]
  })

  tags = { Stage = var.stage, Project = var.project }
}

resource "aws_cloudwatch_event_rule" "on_blog_post_deleted" {
  name           = "${var.project}-${var.stage}-evb-blog-on-blog-post-deleted"
  event_bus_name = data.terraform_remote_state.evb.outputs.event_bus_names["blog"]

  event_pattern = jsonencode({
    source      = ["custom.blogPost.deleted"]
    detail-type = ["blogPost"]
  })

  tags = { Stage = var.stage, Project = var.project }
}

resource "aws_cloudwatch_event_target" "on_blog_post_created" {
  rule           = aws_cloudwatch_event_rule.on_blog_post_created.name
  event_bus_name = data.terraform_remote_state.evb.outputs.event_bus_names["blog"]
  target_id      = "lambda-on-blog-post-created"
  arn            = module.lambda_on_blog_post_created.function_arn
}

resource "aws_cloudwatch_event_target" "on_blog_post_updated" {
  rule           = aws_cloudwatch_event_rule.on_blog_post_updated.name
  event_bus_name = data.terraform_remote_state.evb.outputs.event_bus_names["blog"]
  target_id      = "lambda-on-blog-post-updated"
  arn            = module.lambda_on_blog_post_updated.function_arn
}

resource "aws_cloudwatch_event_target" "on_blog_post_deleted" {
  rule           = aws_cloudwatch_event_rule.on_blog_post_deleted.name
  event_bus_name = data.terraform_remote_state.evb.outputs.event_bus_names["blog"]
  target_id      = "lambda-on-blog-post-deleted"
  arn            = module.lambda_on_blog_post_deleted.function_arn
}

# ------------------------------------------------------------------------------
# API Gateway Resources
#
# "blog" y "blog/{slug}" quedan SIN authorizer (lectura pública, consumida por
# landing-doorman sin sesión de usuario). "blog/admin{proxy+}" SÍ lo exige
# (panel de admin, JWT del usuario logueado en admin-web-platform). API Gateway
# prioriza el segmento literal "admin" sobre el comodín "{slug}" automáticamente,
# así que no hay ambigüedad de ruteo entre ambos.
# ------------------------------------------------------------------------------
resource "aws_api_gateway_resource" "blog" {
  rest_api_id = data.terraform_remote_state.api_gateway.outputs.api_id
  parent_id   = data.terraform_remote_state.api_gateway.outputs.root_resource_id
  path_part   = "blog"
}

resource "aws_api_gateway_resource" "blog_slug" {
  rest_api_id = data.terraform_remote_state.api_gateway.outputs.api_id
  parent_id   = aws_api_gateway_resource.blog.id
  path_part   = "{slug}"
}

resource "aws_api_gateway_resource" "blog_admin" {
  rest_api_id = data.terraform_remote_state.api_gateway.outputs.api_id
  parent_id   = aws_api_gateway_resource.blog.id
  path_part   = "admin"
}

resource "aws_api_gateway_resource" "blog_admin_proxy" {
  rest_api_id = data.terraform_remote_state.api_gateway.outputs.api_id
  parent_id   = aws_api_gateway_resource.blog_admin.id
  path_part   = "{proxy+}"
}

module "method_get_blog" {
  source         = "./method"
  rest_api_id    = data.terraform_remote_state.api_gateway.outputs.api_id
  resource_id    = aws_api_gateway_resource.blog.id
  http_method    = "GET"
  lambda_arn     = module.lambda_api.invoke_arn
  use_authorizer = false
}

module "method_get_blog_slug" {
  source         = "./method"
  rest_api_id    = data.terraform_remote_state.api_gateway.outputs.api_id
  resource_id    = aws_api_gateway_resource.blog_slug.id
  http_method    = "GET"
  lambda_arn     = module.lambda_api.invoke_arn
  use_authorizer = false
}

module "method_blog_admin" {
  source         = "./method"
  rest_api_id    = data.terraform_remote_state.api_gateway.outputs.api_id
  resource_id    = aws_api_gateway_resource.blog_admin.id
  http_method    = "ANY"
  lambda_arn     = module.lambda_api.invoke_arn
  authorizer_id  = data.terraform_remote_state.authorizer.outputs.authorizer_id
  use_authorizer = true
}

module "method_blog_admin_proxy" {
  source         = "./method"
  rest_api_id    = data.terraform_remote_state.api_gateway.outputs.api_id
  resource_id    = aws_api_gateway_resource.blog_admin_proxy.id
  http_method    = "ANY"
  lambda_arn     = module.lambda_api.invoke_arn
  authorizer_id  = data.terraform_remote_state.authorizer.outputs.authorizer_id
  use_authorizer = true
}

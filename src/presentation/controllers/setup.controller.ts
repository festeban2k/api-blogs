import { APIGatewayProxyEvent } from 'aws-lambda';

import { AppSuccess } from '@doorman-soft/lb-lambda';

import { BlogPostIndexesConfigureSetupService } from '@application/services/setup/blog-post-indexes-configure.setup.service';

export default class SetupController {
  constructor(
    private readonly blogPostIndexesConfigureSetupService: BlogPostIndexesConfigureSetupService
  ) {}

  async configureIndexes(_: APIGatewayProxyEvent) {
    await this.blogPostIndexesConfigureSetupService.execute();
    return AppSuccess.status(200).json({
      message: 'Indexes configured successfully',
    });
  }
}

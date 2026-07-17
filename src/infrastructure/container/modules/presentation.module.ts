import { AwilixContainer, asClass } from 'awilix';

import { Cradle } from '../cradle';
import BlogPostController from '@presentation/controllers/blog-post.controller';
import EventController from '@presentation/controllers/event.controller';
import SetupController from '@presentation/controllers/setup.controller';

export const registerPresentationModule = (container: AwilixContainer<Cradle>): void => {
  container.register({
    blogPostController: asClass(BlogPostController).singleton(),
    eventController: asClass(EventController).singleton(),
    setupController: asClass(SetupController).singleton(),
  });
};

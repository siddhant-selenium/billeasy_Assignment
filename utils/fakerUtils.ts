import { faker } from '@faker-js/faker';

export const fakerUtils = {
  firstName(): string {
    return faker.person.firstName();
  },

  lastName(): string {
    return faker.person.lastName();
  },

  fullName(): string {
    return `${faker.person.firstName()} ${faker.person.lastName()}`;
  },

  email(): string {
    return faker.internet.email();
  },

  postalCode(): string {
    return faker.location.zipCode('######');
  },

  username(): string {
    return faker.internet.username();
  }
};

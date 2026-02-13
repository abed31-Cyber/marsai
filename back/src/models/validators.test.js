import { afterEach, describe, expect, it } from 'vitest';
import { Sequelize } from 'sequelize';
import createCollaborator from './Collaborator.js';
import createFilm from './Film.js';
import createUser from './User.js';

const buildSequelize = () =>
  new Sequelize('marsai_test', 'user', 'password', {
    dialect: 'mariadb',
    logging: false,
  });

let sequelize;

afterEach(async () => {
  if (sequelize) {
    await sequelize.close();
    sequelize = null;
  }
});

describe('sequelize model validators', () => {
  it('rejects invalid user email', async () => {
    sequelize = buildSequelize();
    const User = createUser(sequelize);
    const user = User.build({
      email: 'not-an-email',
      password: 'password123',
      role: 'admin',
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it('rejects film with out-of-range year', async () => {
    sequelize = buildSequelize();
    const Film = createFilm(sequelize);
    const film = Film.build({
      title: 'Valid title',
      year: 1800,
      duration_seconds: 60,
    });

    await expect(film.validate()).rejects.toThrow();
  });

  it('accepts local upload paths on media URLs', async () => {
    sequelize = buildSequelize();
    const Film = createFilm(sequelize);
    const film = Film.build({
      title: 'Valid title',
      year: 2026,
      duration_seconds: 120,
      poster_url: '/uploads/poster.png',
      video_url: 'uploads/films/demo.mp4',
    });

    await expect(film.validate()).resolves.toBeTruthy();
  });

  it('rejects collaborator with invalid email', async () => {
    sequelize = buildSequelize();
    const Collaborator = createCollaborator(sequelize);
    const collaborator = Collaborator.build({
      fullname: 'John Doe',
      email: 'bad-email',
      phone: '+33123456789',
    });

    await expect(collaborator.validate()).rejects.toThrow();
  });
});

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { authHeader, createProject, registerUser } from './helpers/api.js';
import { createTestApp, type TestApp } from './helpers/create-test-app.js';

interface SearchBody {
  projects: { items: { slug: string }[] };
  users: { items: { username: string }[] };
  tags: { items: { label: string }[] };
}

describe('Recherche (integration)', () => {
  let t: TestApp;
  let slug: string;
  let username: string;

  beforeAll(async () => {
    t = await createTestApp();
    const owner = await registerUser(t, { prefix: 'cherche' });
    username = owner.username;
    await t.http
      .patch('/api/me')
      .set(authHeader(owner.token))
      .send({ displayName: 'Éloïse Cœur' })
      .expect(200);
    ({ slug } = await createProject(t, owner, {
      title: 'Atelier réparation de vélos',
      tagline: 'Une Œuvre collective',
      publish: true,
    }));
  });
  afterAll(async () => {
    await t.close();
  });

  const search = async (q: string): Promise<SearchBody> => {
    const response = await t.http.get('/api/search').query({ q }).expect(200);
    return response.body as SearchBody;
  };

  it.each(['reparation', 'RÉPARATION', 'velos', 'oeuvre', 'œuvre'])(
    'trouve le projet avec « %s »',
    async (q) => {
      const body = await search(q);
      expect(body.projects.items.map((p) => p.slug)).toEqual([slug]);
    },
  );

  it('applique la meme regle au fil public', async () => {
    const response = await t.http
      .get('/api/projects')
      .query({ q: 'reparation' })
      .expect(200);
    const body = response.body as { items: { slug: string }[] };
    expect(body.items.map((p) => p.slug)).toEqual([slug]);
  });

  it('trouve une personne sans taper les accents', async () => {
    const body = await search('eloise coeur');
    expect(body.users.items.map((u) => u.username)).toEqual([username]);
  });

  it('trouve un theme sans taper les accents', async () => {
    const body = await search('evenement');
    expect(body.tags.items.map((tag) => tag.label)).toContain('Événement');
  });
});

import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function deleteAll() {
    await prisma.tag.deleteMany();
}

async function main() {
  await prisma.comment.deleteMany();
  await prisma.article.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: { login: 'admin', password: 'hashed_pw_1', role: 'ADMIN' },
  });

  const editor = await prisma.user.create({
    data: { login: 'editor', password: 'hashed_pw_2', role: 'EDITOR' },
  });

  const techCategory = await prisma.category.create({
    data: { name: 'Technology', description: 'Tech articles' },
  });

  await prisma.tag.create({ data: { name: 'javascript' } });

  const article1 = await prisma.article.create({
    data: {
      title: 'Getting started with Prisma',
      content: 'Prisma is a modern ORM...',
      status: 'PUBLISHED',
      authorId: admin.id,
      categoryId: techCategory.id,
      tags: {
        connectOrCreate: ['javascript', 'prisma', 'backend'].map((name) => ({
          where: { name },
          create: { name },
        })),
      },
    },
    include: { tags: true },
  });

  const article2 = await prisma.article.create({
    data: {
      title: 'Node.js best practices',
      content: 'Some tips for writing clean Node code...',
      status: 'DRAFT',
      authorId: editor.id,
      categoryId: techCategory.id,
      tags: {
        connectOrCreate: ['javascript', 'backend', 'nodejs'].map((name) => ({
          where: { name },
          create: { name },
        })),
      },
    },
    include: { tags: true },
  });

  await prisma.comment.create({
    data: {
      content: 'Great article!',
      authorId: editor.id,
      articleId: article1.id,
    },
  });

  console.log('Article 1 tags:', article1.tags.map((t) => t.name));
  console.log('Article 2 tags:', article2.tags.map((t) => t.name));

  const tagCount = await prisma.tag.count();
  console.log(`Total tags: ${tagCount} (should be 4, no duplicates)`);
}

deleteAll()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
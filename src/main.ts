import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  const config = new DocumentBuilder()
    .setTitle('My NestJS API')
    .setDescription('The API description')
    .setVersion('1.0')
    .addTag('api') 
    .build()
  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('doc', app, documentFactory);

/*
  app.useGlobalFilters();

  app.useGlobalInterceptors();

  app.useGlobalGuards();

  app.enableCors();
*/

  const port = process.env.PORT || 3000;

await app.listen(port);

console.log(`Server running on http://localhost:${port}`);
}
bootstrap();
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS in dev
  app.enableCors({
    origin: 'http://localhost:5173', // o ['http://localhost:5173', …]
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Validazione dto
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Investment Simulation API')
    .setDescription('API per simulare investimenti')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Inserisci qui il token "Bearer <jwt>"',
      },
      'access-token',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
  console.log(`App running on http://localhost:3000`);
  console.log(`Swagger on http://localhost:3000/api`);
}
bootstrap()
  .then(() => {
    console.log('NestJS app started successfully');
  })
  .catch((error) => {
    console.error('Error starting NestJS app:', error);
  });

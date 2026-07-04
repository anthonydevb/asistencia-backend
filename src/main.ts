import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🚀 Habilitar CORS para permitir solicitudes desde Angular (localhost:4200) y Ionic (localhost:8100)
  app.enableCors({
    origin: [
      'http://localhost:4200',  // Angular Web
      'http://localhost:8100',   // Ionic Dev
      'http://localhost:5173',   // Vite (si usas)
      'capacitor://localhost',   // Capacitor iOS
      'ionic://localhost',       // Capacitor Android
      'https://asistencia-cetpro.netlify.app'
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });


  const port = process.env.PORT || 3002;

await app.listen(port);

console.log(`Servidor iniciado en el puerto ${port}`);
}

bootstrap();

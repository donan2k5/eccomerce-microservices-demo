import { bootstrapHttpApp } from '@shared';

import { AppModule } from './app.module';

bootstrapHttpApp(AppModule, parseInt(process.env.PORT || '3002', 10));

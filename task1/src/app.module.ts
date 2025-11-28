import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    MongooseModule.forRoot(
      'mongodb+srv://abdulla88121:abdy%401234@cluster0.xhyt20d.mongodb.net/task1?retryWrites=true&w=majority',
      {
        dbName: 'task1',
      },
    ),
    AuthModule,
  ],
})
export class AppModule {}

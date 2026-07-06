import { Controller, Post, UseInterceptors, UploadedFile, BadRequestException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('upload')
export class UploadController {
  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('model')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './public/models',
      filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        return cb(null, `${randomName}${extname(file.originalname)}`);
      }
    }),
    fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(glb|gltf)$/)) {
            return cb(new BadRequestException('Only .glb or .gltf files are allowed!'), false);
        }
        cb(null, true);
    }
  }))
  uploadModel(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    // Return relative URL for the frontend
    return {
      url: `/models/${file.filename}`
    };
  }

  @Roles('ADMIN')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Post('image')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './public/images',
      filename: (req, file, cb) => {
        const randomName = Array(32).fill(null).map(() => (Math.round(Math.random() * 16)).toString(16)).join('');
        return cb(null, `${randomName}${extname(file.originalname)}`);
      }
    }),
    fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png|webp|gif)$/i)) {
            return cb(new BadRequestException('Only .jpg, .jpeg, .png, .webp, or .gif files are allowed!'), false);
        }
        cb(null, true);
    }
  }))
  uploadImage(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }
    // Return relative URL for the frontend
    return {
      url: `/images/${file.filename}`
    };
  }
}

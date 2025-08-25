import {
  Controller,
  Post,
  Body,
  BadRequestException,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { FeedbackService } from './feedback.service';

@Controller('feedback')
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  analyzeFeedback(
    @Body('customerFeedback') text: string,
    @Body('schema') schema: string[],
  ) {
    if (!text || text.trim() === '') {
      throw new BadRequestException('customerFeedback is required');
    }

    return this.feedbackService.analyzeFeedback(text, schema);
  }

  @Get()
  getAllFeedbacks(
    @Query('limit') limit?: string,
    @Query('page') page?: string,
  ) {
    const pageNumber = page ? parseInt(page, 10) : 1;
    const limitNumber = limit ? parseInt(limit, 10) : 10;

    return this.feedbackService.getAllFeedbacks(pageNumber, limitNumber);
  }

  @Get(':id')
  getFeedbackById(@Param('id') id: string) {
    return this.feedbackService.getFeedbackById(id);
  }
}

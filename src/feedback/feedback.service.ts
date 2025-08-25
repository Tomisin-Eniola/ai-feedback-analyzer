import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CohereClientV2 } from 'cohere-ai';
import { Feedback } from './entities/feedback.entity';

@Injectable()
export class FeedbackService {
  private cohere: CohereClientV2;

  constructor(
    @InjectRepository(Feedback)
    private feedbackRepository: Repository<Feedback>,
  ) {
    this.cohere = new CohereClientV2({
      token: process.env.COHERE_API_KEY,
    });
  }

  async analyzeFeedback(text: string, schema: string[]) {
    const schemaFields = schema.join(', ');

    try {
      const response = await this.cohere.chat({
        model: 'command-a-03-2025',
        messages: [
          {
            role: 'user',
            //             content: `
            // Extract customerName, productMentioned, sentiment (Positive, Negative, Ambiguous), and summary from this feedback:

            // """${text}"""
            // Return the result in valid JSON. Just return the JSON, nothing else.
            // { "customerName": string, "productMentioned": string, "sentiment": string, "summary": string }
            //             `,
            content: `
Extract the following fields: ${schemaFields}

Text:
"""${text}"""

Return the result in valid JSON with the keys exactly as specified: ${JSON.stringify(schema)}. Just return the JSON, nothing else.
`,
          },
        ],
      });

      const contentArray = response.message?.content || [];

      const textItem = contentArray.find((item) => item.type === 'text');

      let analyzedFeedback = {};
      if (textItem?.text) {
        try {
          analyzedFeedback = JSON.parse(textItem.text);
        } catch {
          analyzedFeedback = {
            customerName: 'Unknown',
            productMentioned: 'Unknown',
            sentiment: 'Neutral',
            summary: textItem.text,
          };
        }
      }

      const feedback = this.feedbackRepository.create({
        customer_feedback: text,
        analyzed_feedback: analyzedFeedback,
      });

      const savedFeedback = await this.feedbackRepository.save(feedback);

      return {
        message: 'Feedback analyzed and saved successfully',
        data: savedFeedback,
      };
    } catch (err: any) {
      console.warn('Cohere call failed, using mock:', err.message);
      return this.mockResponse(text);
    }
  }

  async getAllFeedbacks(page = 1, limit = 10) {
    const [data, total] = await this.feedbackRepository
      .createQueryBuilder('feedback')
      .orderBy('feedback.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  async getFeedbackById(id: string) {
    return this.feedbackRepository.findOne({ where: { id } });
  }

  private mockResponse(text: string) {
    // Simple mock logic based on keywords to determine sentiment
    let sentiment: 'Positive' | 'Negative' | 'Neutral' = 'Neutral';
    if (/thank|great|fantastic|love/i.test(text)) sentiment = 'Positive';
    if (/disappointed|bad|unacceptable|stop/i.test(text))
      sentiment = 'Negative';

    return {
      customerName: 'Demo User',
      productMentioned: 'Demo Product',
      sentiment,
      summary: `This is a demo summary for testing: "${text.slice(0, 50)}..."`,
    };
  }
}

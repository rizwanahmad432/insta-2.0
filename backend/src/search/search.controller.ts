import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';
import {
  SearchAllQuerySchema,
  SearchQuerySchema,
} from './dto/search-query.dto';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('users')
  async searchUsers(@Query() query: unknown) {
    const { q, page, limit } = SearchQuerySchema.parse(query);
    return await this.searchService.searchUsers(q, page, limit);
  }

  @Get('posts')
  async searchPosts(@Query() query: unknown) {
    const { q, page, limit } = SearchQuerySchema.parse(query);
    return await this.searchService.searchPosts(q, page, limit);
  }

  @Get('reels')
  async searchReels(@Query() query: unknown) {
    const { q, page, limit } = SearchQuerySchema.parse(query);
    return await this.searchService.searchReels(q, page, limit);
  }

  @Get('hashtags')
  async searchHashtags(@Query() query: unknown) {
    const { q, page, limit } = SearchQuerySchema.parse(query);
    return await this.searchService.searchHashtags(q, page, limit);
  }

  @Get('all')
  async searchAll(@Query() query: unknown) {
    const { q, limit } = SearchAllQuerySchema.parse(query);
    return await this.searchService.searchAll(q, limit);
  }
}

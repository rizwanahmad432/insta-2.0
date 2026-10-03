import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { AdminService } from './admin.service';
import { AdminQuerySchema } from './dto/admin-query.dto';
import {
  BanUserSchema,
  CreateReportSchema,
  ReviewReportSchema,
  UpdateRoleSchema,
  VerifyBadgeSchema,
} from './dto/report.dto';

@Controller()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @UseGuards(JwtAuthGuard)
  @Post('reports')
  async createReport(
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
  ) {
    const dto = CreateReportSchema.parse(body);
    return await this.adminService.createReport(currentUserId, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/dashboard')
  async getDashboard() {
    return await this.adminService.getDashboard();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/analytics')
  async getAnalytics() {
    return await this.adminService.getAnalytics();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/users')
  async getUsers(@Query() query: unknown) {
    const dto = AdminQuerySchema.parse(query);
    return await this.adminService.getUsers(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/reports')
  async getReports(@Query() query: unknown) {
    const dto = AdminQuerySchema.parse(query);
    return await this.adminService.getReports(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/content/posts')
  async getContentPosts(@Query() query: unknown) {
    const dto = AdminQuerySchema.parse(query);
    return await this.adminService.getContentPosts(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/users/:userId')
  async getUserById(@Param('userId') userId: string) {
    return await this.adminService.getUserById(userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('admin/users/:userId/ban')
  async banUser(
    @Param('userId') userId: string,
    @Body() body: unknown,
  ) {
    const dto = BanUserSchema.parse(body);
    return await this.adminService.banUser(userId, dto.isBanned);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('admin/users/:userId/verify')
  async verifyBadge(
    @Param('userId') userId: string,
    @Body() body: unknown,
  ) {
    const dto = VerifyBadgeSchema.parse(body);
    return await this.adminService.verifyBadge(userId, dto.isVerifiedBadge);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('admin/users/:userId/role')
  async updateRole(
    @Param('userId') userId: string,
    @Body() body: unknown,
  ) {
    const dto = UpdateRoleSchema.parse(body);
    return await this.adminService.updateRole(userId, dto.role as Role);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete('admin/users/:userId')
  async deleteUser(@Param('userId') userId: string) {
    return await this.adminService.deleteUser(userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('admin/reports/:reportId')
  async getReportById(@Param('reportId') reportId: string) {
    return await this.adminService.getReportById(reportId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch('admin/reports/:reportId/review')
  async reviewReport(
    @Param('reportId') reportId: string,
    @GetUser('id') currentUserId: string,
    @Body() body: unknown,
  ) {
    const dto = ReviewReportSchema.parse(body);
    return await this.adminService.reviewReport(
      reportId,
      currentUserId,
      dto,
    );
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete('admin/content/:type/:id')
  async deleteContent(
    @Param('type') type: string,
    @Param('id') id: string,
  ) {
    return await this.adminService.deleteContent(type, id);
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Post,
  Put,
  Req,
  Res,
} from "@nestjs/common";
import type { Response } from "express";
import { AuthRequest, Public } from "../auth/auth.guard";
import { cookieOptions } from "../auth/auth.controller";
import { ProfileDto, SupportPostDto } from "./community.dto";
import { CommunityService } from "./community.service";

@Controller()
export class CommunityController {
  constructor(
    @Inject(CommunityService) private readonly service: CommunityService,
  ) {}

  @Get("account/profile") profile(@Req() request: AuthRequest) {
    return this.service.profile(request.user.id);
  }

  @Put("account/profile") saveProfile(
    @Req() request: AuthRequest,
    @Body() input: ProfileDto,
  ) {
    return this.service.saveProfile(request.user.id, input);
  }

  @Delete("account")
  async deleteAccount(
    @Req() request: AuthRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.service.deleteAccount(request.user.id);
    response.clearCookie("session", cookieOptions);
    return result;
  }

  @Public() @Get("support/posts") posts() {
    return this.service.posts();
  }

  @Post("support/posts") createPost(
    @Req() request: AuthRequest,
    @Body() input: SupportPostDto,
  ) {
    return this.service.createPost(request.user.id, input);
  }
}

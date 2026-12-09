import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import type { AccountProfile, CreateSupportPost } from "@emobility/contracts";
import { CommunityRepository } from "./community.repository";

@Injectable()
export class CommunityService {
  constructor(
    @Inject(CommunityRepository) private readonly repo: CommunityRepository,
  ) {}

  async profile(id: string) {
    const profile = await this.repo.profile(id);
    if (!profile) throw new UnauthorizedException("Vui lòng đăng nhập.");
    return profile;
  }

  async saveProfile(id: string, input: AccountProfile) {
    const name = input.name.trim();
    if (!name) throw new BadRequestException("Vui lòng nhập tên.");
    const profile = await this.repo.saveProfile(id, {
      name,
      university: input.university?.trim() || null,
      studentNumber: input.studentNumber?.trim() || null,
      contactEmail: input.contactEmail?.trim() || null,
      phone: input.phone?.trim() || null,
      avatar: input.avatar || null,
    });
    if (!profile) throw new UnauthorizedException("Vui lòng đăng nhập.");
    return profile;
  }

  async deleteAccount(id: string) {
    const result = await this.repo.deleteAccount(id);
    if (result === "busy")
      throw new ConflictException(
        "Hãy kết thúc chuyến đi, lịch đỗ và yêu cầu sạc hoặc hủy lượt giữ xe trước khi xóa tài khoản.",
      );
    if (result === "missing")
      throw new UnauthorizedException("Vui lòng đăng nhập.");
    return { success: true };
  }

  posts() {
    return this.repo.posts();
  }

  async createPost(id: string, input: CreateSupportPost) {
    const content = input.content.trim();
    if (!content)
      throw new BadRequestException("Vui lòng nhập nội dung hỗ trợ.");
    const post = await this.repo.createPost(id, {
      hubId: input.hubId,
      content,
    });
    if (!post)
      throw new NotFoundException("Không tìm thấy Hub hoặc tài khoản.");
    return post;
  }
}

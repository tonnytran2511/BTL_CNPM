import {
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from "class-validator";
import type { AccountProfile, CreateSupportPost } from "@emobility/contracts";

export class ProfileDto implements AccountProfile {
  @IsString() @MaxLength(100) name!: string;
  @IsOptional() @IsString() @MaxLength(160) university!: string | null;
  @IsOptional() @IsString() @MaxLength(40) studentNumber!: string | null;
  @IsOptional() @IsEmail() @MaxLength(254) contactEmail!: string | null;
  @IsString() @Matches(/^\+?[0-9][0-9 .()-]{5,24}$/) phone!: string;
  @IsOptional()
  @IsString()
  @MaxLength(90000)
  @Matches(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/)
  avatar!: string | null;
}

export class SupportPostDto implements CreateSupportPost {
  @IsUUID() hubId!: string;
  @IsString() @MaxLength(2000) content!: string;
}

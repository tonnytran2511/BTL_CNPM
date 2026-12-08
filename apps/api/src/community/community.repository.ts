import { Inject, Injectable } from "@nestjs/common";
import type {
  AccountProfile,
  SupportPost,
  CreateSupportPost,
} from "@emobility/contracts";
import { Database } from "../database/database.module";

@Injectable()
export class CommunityRepository {
  constructor(@Inject(Database) private readonly db: Database) {}

  async profile(id: string) {
    const result = await this.db.query<AccountProfile>(
      `SELECT u.name,p.university,p.student_number AS "studentNumber",p.contact_email AS "contactEmail",p.phone,p.avatar
       FROM users u LEFT JOIN user_profiles p ON p.user_id=u.id WHERE u.id=$1 AND u.active`,
      [id],
    );
    return result.rows[0] ?? null;
  }

  saveProfile(id: string, profile: AccountProfile) {
    return this.db.transaction(async (client) => {
      const result = await client.query(
        "UPDATE users SET name=$2 WHERE id=$1 AND active RETURNING id",
        [id, profile.name],
      );
      if (!result.rowCount) return null;
      await client.query(
        `INSERT INTO user_profiles (user_id,university,student_number,contact_email,phone,avatar)
         VALUES ($1,$2,$3,$4,$5,$6)
         ON CONFLICT (user_id) DO UPDATE SET university=excluded.university,
           student_number=excluded.student_number,contact_email=excluded.contact_email,
           phone=excluded.phone,avatar=excluded.avatar`,
        [
          id,
          profile.university,
          profile.studentNumber,
          profile.contactEmail,
          profile.phone,
          profile.avatar,
        ],
      );
      return profile;
    });
  }

  deleteAccount(id: string) {
    return this.db.transaction(async (client) => {
      const user = await client.query(
        "SELECT 1 FROM users WHERE id=$1 AND active FOR UPDATE",
        [id],
      );
      if (!user.rowCount) return "missing";
      const active = await client.query<{ busy: boolean }>(
        `SELECT EXISTS(SELECT 1 FROM vehicle_reservations WHERE user_id=$1 AND status='active' AND expires_at>now())
          OR EXISTS(SELECT 1 FROM trips WHERE user_id=$1 AND status='active')
          OR EXISTS(SELECT 1 FROM parking_bookings WHERE user_id=$1 AND
            (status='checked_in' OR (status='reserved' AND ends_at>now())))
          OR EXISTS(SELECT 1 FROM charging_requests WHERE user_id=$1 AND status IN ('queued','allocated')) AS busy`,
        [id],
      );
      if (active.rows[0].busy) return "busy";
      await client.query(
        `UPDATE users SET active=false, name='Tài khoản đã xóa',
           email=gen_random_uuid()::text || '@deleted.invalid', password_hash='disabled' WHERE id=$1`,
        [id],
      );
      await client.query("DELETE FROM user_profiles WHERE user_id=$1", [id]);
      await client.query("DELETE FROM sessions WHERE user_id=$1", [id]);
      await client.query(
        "UPDATE support_posts SET author_id=NULL WHERE author_id=$1",
        [id],
      );
      return "deleted";
    });
  }

  async posts() {
    const result = await this.db.query<SupportPost>(
      `SELECT id,hub_id AS "hubId",hub_name AS "hubName",hub_location AS "hubLocation",
         content,created_at AS "createdAt" FROM support_posts ORDER BY created_at DESC,id DESC LIMIT 100`,
    );
    return result.rows;
  }

  async createPost(userId: string, post: CreateSupportPost) {
    const result = await this.db.query<SupportPost>(
      `WITH author AS (SELECT id FROM users WHERE id=$1 AND active FOR SHARE)
       INSERT INTO support_posts (author_id,hub_id,hub_name,hub_location,content)
       SELECT author.id,h.id,h.name,h.location,$3 FROM hubs h CROSS JOIN author WHERE h.id=$2
       RETURNING id,hub_id AS "hubId",hub_name AS "hubName",hub_location AS "hubLocation",content,created_at AS "createdAt"`,
      [userId, post.hubId, post.content],
    );
    return result.rows[0] ?? null;
  }
}

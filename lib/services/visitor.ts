import { generateVisitorId, generateDeviceFingerprint } from '@/lib/utils';
import { VisitorService } from '@/lib/supabase/database';
import type { Visitor } from '@/types';

// 访客管理服务
export class VisitorManager {
  private static readonly VISITOR_ID_KEY = 'zhiying_visitor_id';
  private static readonly VISITOR_DATA_KEY = 'zhiying_visitor_data';

  // 获取或创建访客ID
  static async getOrCreateVisitorId(
    ipAddress?: string,
    userAgent?: string
  ): Promise<string> {
    // 首先尝试从localStorage获取
    if (typeof window !== 'undefined') {
      const existingVisitorId = localStorage.getItem(this.VISITOR_ID_KEY);
      if (existingVisitorId) {
        // 验证访客ID是否有效
        const visitor = await VisitorService.getVisitor(existingVisitorId);
        if (visitor) {
          // 更新最后访问时间
          await VisitorService.updateLastVisit(existingVisitorId);
          return existingVisitorId;
        }
      }
    }

    // 生成新的访客ID
    const deviceFingerprint = this.generateFingerprint(ipAddress, userAgent);
    const visitorId = generateVisitorId(deviceFingerprint);

    try {
      // 尝试获取现有访客记录
      let visitor = await VisitorService.getVisitor(visitorId);

      if (!visitor) {
        // 创建新的访客记录
        visitor = await VisitorService.createVisitor(
          visitorId,
          ipAddress,
          deviceFingerprint
        );
      } else {
        // 更新最后访问时间
        await VisitorService.updateLastVisit(visitorId);
      }

      // 保存到localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.VISITOR_ID_KEY, visitorId);
        localStorage.setItem(
          this.VISITOR_DATA_KEY,
          JSON.stringify({
            id: visitor.id,
            visitorId: visitor.visitorId,
            firstVisit: visitor.firstVisit,
            totalUsage: visitor.totalUsage,
          })
        );
      }

      return visitorId;
    } catch (error) {
      console.error('Error creating visitor:', error);
      // 如果数据库操作失败，仍然返回生成的ID
      if (typeof window !== 'undefined') {
        localStorage.setItem(this.VISITOR_ID_KEY, visitorId);
      }
      return visitorId;
    }
  }

  // 获取访客信息
  static async getVisitorInfo(visitorId: string): Promise<Visitor | null> {
    try {
      return await VisitorService.getVisitor(visitorId);
    } catch (error) {
      console.error('Error getting visitor info:', error);
      return null;
    }
  }

  // 清除访客数据
  static clearVisitorData(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.VISITOR_ID_KEY);
      localStorage.removeItem(this.VISITOR_DATA_KEY);
    }
  }

  // 生成设备指纹
  private static generateFingerprint(
    ipAddress?: string,
    userAgent?: string
  ): Record<string, any> {
    const fingerprint: Record<string, any> = {};

    // 服务端信息
    if (ipAddress) {
      fingerprint.ipAddress = ipAddress;
    }
    if (userAgent) {
      fingerprint.userAgent = userAgent;
    }

    // 客户端信息
    if (typeof window !== 'undefined') {
      const clientFingerprint = generateDeviceFingerprint();
      Object.assign(fingerprint, clientFingerprint);
    }

    return fingerprint;
  }

  // 验证访客ID格式
  static isValidVisitorId(visitorId: string): boolean {
    return /^[a-f0-9]{32}$/.test(visitorId);
  }

  // 从请求头获取访客ID
  static getVisitorIdFromHeaders(headers: Headers): string | null {
    const visitorId = headers.get('x-visitor-id');
    return visitorId && this.isValidVisitorId(visitorId) ? visitorId : null;
  }

  // 从Cookie获取访客ID
  static getVisitorIdFromCookie(cookieString: string): string | null {
    const cookies = cookieString.split(';').reduce(
      (acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = value;
        return acc;
      },
      {} as Record<string, string>
    );

    const visitorId = cookies['zhiying_visitor_id'];
    return visitorId && this.isValidVisitorId(visitorId) ? visitorId : null;
  }

  // 设置访客ID到Cookie
  static setVisitorIdCookie(visitorId: string): string {
    const expires = new Date();
    expires.setFullYear(expires.getFullYear() + 1); // 1年后过期

    return `zhiying_visitor_id=${visitorId}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
  }
}

/**
 * 分页查询参数接口
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

/**
 * 分页结果接口
 */
export interface PaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/**
 * 分页工具类
 */
export class PaginationUtil {
  /**
   * 获取跳过的记录数
   */
  static getSkip(page: number = 1, limit: number = 10): number {
    return (page - 1) * limit;
  }

  /**
   * 构建分页响应
   */
  static buildPaginationResult<T>(
    data: T[],
    total: number,
    page: number = 1,
    limit: number = 10,
  ): PaginationResult<T> {
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    };
  }
}

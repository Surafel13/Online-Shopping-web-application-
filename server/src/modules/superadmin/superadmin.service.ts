import Users from "../../database/users.model.js";
import Product from "../../database/product.model.js";
import Order from "../../database/order.model.js";
import ActivityLog from "../../database/activityLog.model.js";
import { AppError } from "../../utils/appError.utils.js";
import mongoose from "mongoose";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export class SuperAdminService {
  async getOverview() {
    const year = new Date().getFullYear();
    const yearStart = new Date(year, 0, 1);
    const yearEnd = new Date(year + 1, 0, 1);
    const notCancelled = { orderStatus: { $ne: "cancelled" } };

    const [
      totalUsers,
      totalAdmins,
      totalProducts,
      totalOrders,
      pendingOrders,
      revenueAgg,
      monthlyAgg,
      lowStockProducts,
      outOfStockProducts,
      recentOrders,
      recentUsers,
    ] = await Promise.all([
      Users.countDocuments(),
      Users.countDocuments({ role: { $in: ["admin", "super_admin"] } }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "pending" }),
      Order.aggregate([
        { $match: notCancelled },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Order.aggregate([
        {
          $match: {
            ...notCancelled,
            createdAt: { $gte: yearStart, $lt: yearEnd },
          },
        },
        {
          $group: {
            _id: { $month: "$createdAt" },
            revenue: { $sum: "$totalAmount" },
          },
        },
      ]),
      Product.countDocuments({
        $expr: {
          $and: [
            { $gt: ["$stock", 0] },
            { $lte: ["$stock", "$lowStockThreshold"] },
          ],
        },
      }),
      Product.countDocuments({ stock: { $lte: 0 } }),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("userId", "username email")
        .lean(),
      Users.find().select("-password").sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const monthlyRevenue = MONTHS.map((name, index) => ({
      name,
      revenue:
        monthlyAgg.find((entry: { _id: number }) => entry._id === index + 1)
          ?.revenue ?? 0,
    }));

    return {
      stats: {
        totalUsers,
        totalAdmins,
        totalProducts,
        totalOrders,
        pendingOrders,
        totalRevenue: revenueAgg[0]?.total ?? 0,
        lowStockProducts,
        outOfStockProducts,
      },
      monthlyRevenue,
      recentOrders,
      recentUsers,
    };
  }

  async listUsers(query: {
    page?: number | undefined;
    limit?: number | undefined;
    search?: string | undefined;
    role?: string | undefined;
    status?: string | undefined;
    sortBy?: string | undefined;
    sortOrder?: string | undefined;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 15));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};

    if (query.search && query.search.trim()) {
      const regex = new RegExp(query.search.trim(), "i");
      filter.$or = [{ username: regex }, { email: regex }, { phone: regex }];
    }

    if (query.role && query.role !== "all") {
      filter.role = query.role;
    }

    if (query.status && query.status !== "all") {
      if (query.status === "active") {
        filter.isActive = true;
        filter.status = { $ne: "suspended" };
      } else if (query.status === "inactive") {
        filter.$or = [
          ...(Array.isArray(filter.$or) ? filter.$or : []),
        ];
        filter.isActive = false;
      } else if (query.status === "suspended") {
        filter.status = "suspended";
      }
    }

    const allowedSort = ["createdAt", "username", "email"];
    const sortBy = allowedSort.includes(query.sortBy || "")
      ? (query.sortBy as string)
      : "createdAt";
    const sortOrder = query.sortOrder === "asc" ? 1 : -1;

    const [users, total, activeCount, inactiveCount, customerCount, adminCount] =
      await Promise.all([
        Users.find(filter)
          .select("-password")
          .sort({ [sortBy]: sortOrder })
          .skip(skip)
          .limit(limit)
          .lean(),
        Users.countDocuments(filter),
        Users.countDocuments({ isActive: true, status: { $ne: "suspended" } }),
        Users.countDocuments({
          $or: [{ isActive: false }, { status: "suspended" }],
        }),
        Users.countDocuments({ role: "customer" }),
        Users.countDocuments({ role: { $in: ["admin", "super_admin"] } }),
      ]);

    const allUsersTotal = await Users.countDocuments();

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pageCount: Math.max(1, Math.ceil(total / limit)),
      },
      summary: {
        total: allUsersTotal,
        active: activeCount,
        inactive: inactiveCount,
        customers: customerCount,
        admins: adminCount,
      },
    };
  }

  async getUserById(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid user ID", 400);
    }

    const user = await Users.findById(id).select("-password").lean();
    if (!user) {
      throw new AppError("User not found", 404);
    }

    const [orderStats, recentOrders] = await Promise.all([
      Order.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(id),
            orderStatus: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalSpent: { $sum: "$totalAmount" },
          },
        },
      ]),
      Order.find({ userId: id })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("orderNumber totalAmount orderStatus paymentStatus createdAt")
        .lean(),
    ]);

    return {
      user,
      stats: {
        totalOrders: orderStats[0]?.totalOrders ?? 0,
        totalSpent: orderStats[0]?.totalSpent ?? 0,
      },
      recentOrders,
    };
  }

  async updateUser(
    id: string,
    payload: {
      username?: string;
      email?: string;
      phone?: string;
      isActive?: boolean;
      status?: "active" | "inactive" | "suspended";
    },
    actorId: string,
  ) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid user ID", 400);
    }

    const user = await Users.findById(id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (
      String(user._id) === actorId &&
      (payload.isActive === false ||
        payload.status === "inactive" ||
        payload.status === "suspended")
    ) {
      throw new AppError("You cannot deactivate or suspend your own account", 400);
    }

    if (payload.email && payload.email !== user.email) {
      const existing = await Users.findOne({
        email: payload.email,
        _id: { $ne: id },
      });
      if (existing) {
        throw new AppError("Email is already in use by another account", 409);
      }
      user.email = payload.email;
    }

    if (payload.username !== undefined) user.username = payload.username;
    if (payload.phone !== undefined) user.phone = payload.phone;

    if (payload.status !== undefined) {
      user.status = payload.status;
      user.isActive = payload.status === "active";
    } else if (payload.isActive !== undefined) {
      user.isActive = payload.isActive;
      user.status = payload.isActive ? "active" : "inactive";
    }

    await user.save();
    const updated = user.toObject();
    delete (updated as { password?: string }).password;
    return updated;
  }

  async updateUserStatus(
    id: string,
    payload: {
      isActive?: boolean;
      status?: "active" | "inactive" | "suspended";
    },
    actorId: string,
  ) {
    return this.updateUser(id, payload, actorId);
  }

  async deleteUser(id: string, actorId: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError("Invalid user ID", 400);
    }

    if (id === actorId) {
      throw new AppError("You cannot delete your own account", 400);
    }

    const user = await Users.findById(id);
    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (user.role === "super_admin") {
      throw new AppError("Cannot delete a Super Admin account", 403);
    }

    await Users.findByIdAndDelete(id);
    return {
      deletedId: id,
      email: user.email,
      username: user.username,
      role: user.role,
    };
  }

  async getReports(query: {
    period?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
  }) {
    const now = new Date();
    let start: Date | null = null;
    let end: Date = now;
    const period = query.period || "30d";

    if (query.startDate) {
      start = new Date(query.startDate);
      if (query.endDate) {
        end = new Date(query.endDate);
        end.setHours(23, 59, 59, 999);
      }
    } else if (period === "7d") {
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === "30d") {
      start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (period === "90d") {
      start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    } else if (period === "12m") {
      start = new Date(now.getFullYear() - 1, now.getMonth(), 1);
    }

    const dateMatch = start ? { createdAt: { $gte: start, $lte: end } } : {};
    const useMonthlyGrouping = period === "12m" || period === "all";
    const dateFormat = useMonthlyGrouping ? "%Y-%m" : "%Y-%m-%d";

    const [
      orderSummaryAgg,
      ordersByStatusAgg,
      revenueTrendAgg,
      topProductsAgg,
      userGrowthAgg,
      newUsersCount,
      paymentMethodsAgg,
    ] = await Promise.all([
      Order.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalRevenue: {
              $sum: {
                $cond: [
                  { $ne: ["$orderStatus", "cancelled"] },
                  "$totalAmount",
                  0,
                ],
              },
            },
            cancelledOrders: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "cancelled"] }, 1, 0],
              },
            },
            deliveredOrders: {
              $sum: {
                $cond: [{ $eq: ["$orderStatus", "delivered"] }, 1, 0],
              },
            },
          },
        },
      ]),
      Order.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: "$orderStatus",
            count: { $sum: 1 },
            revenue: { $sum: "$totalAmount" },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Order.aggregate([
        {
          $match: {
            ...dateMatch,
            orderStatus: { $ne: "cancelled" },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
            revenue: { $sum: "$totalAmount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        {
          $match: {
            ...dateMatch,
            orderStatus: { $ne: "cancelled" },
          },
        },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            name: { $first: "$items.name" },
            totalQuantity: { $sum: "$items.quantity" },
            totalRevenue: {
              $sum: { $multiply: ["$items.price", "$items.quantity"] },
            },
          },
        },
        { $sort: { totalRevenue: -1 } },
        { $limit: 10 },
      ]),
      Users.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
            users: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Users.countDocuments(dateMatch),
      Order.aggregate([
        { $match: dateMatch },
        {
          $group: {
            _id: { $ifNull: ["$paymentMethod", "unknown"] },
            count: { $sum: 1 },
            amount: { $sum: "$totalAmount" },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    const summary = orderSummaryAgg[0] ?? {
      totalOrders: 0,
      totalRevenue: 0,
      cancelledOrders: 0,
      deliveredOrders: 0,
    };

    const nonCancelledOrders = summary.totalOrders - summary.cancelledOrders;
    const averageOrderValue =
      nonCancelledOrders > 0 ? summary.totalRevenue / nonCancelledOrders : 0;
    const fulfilmentRate =
      summary.totalOrders > 0
        ? (summary.deliveredOrders / summary.totalOrders) * 100
        : 0;

    return {
      period,
      kpis: {
        totalRevenue: summary.totalRevenue,
        totalOrders: summary.totalOrders,
        averageOrderValue,
        newUsers: newUsersCount,
        cancelledOrders: summary.cancelledOrders,
        deliveredOrders: summary.deliveredOrders,
        fulfilmentRate,
      },
      revenueTrend: revenueTrendAgg.map((item) => ({
        date: item._id,
        revenue: item.revenue,
        orders: item.orders,
      })),
      ordersByStatus: ordersByStatusAgg.map((item) => ({
        status: item._id || "unknown",
        count: item.count,
        revenue: item.revenue,
      })),
      topProducts: topProductsAgg.map((item) => ({
        productId: String(item._id),
        name: item.name || "Unknown Product",
        totalQuantity: item.totalQuantity,
        totalRevenue: item.totalRevenue,
      })),
      userGrowth: userGrowthAgg.map((item) => ({
        date: item._id,
        users: item.users,
      })),
      paymentMethods: paymentMethodsAgg.map((item) => ({
        method: item._id,
        count: item.count,
        amount: item.amount,
      })),
    };
  }

  private buildActivityLogFilter(query: {
    search?: string | undefined;
    module?: string | undefined;
    action?: string | undefined;
    status?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
  }) {
    const filter: Record<string, unknown> = {};

    if (query.search && query.search.trim()) {
      const regex = new RegExp(query.search.trim(), "i");
      filter.$or = [
        { actorEmail: regex },
        { action: regex },
        { description: regex },
        { targetId: regex },
      ];
    }

    if (query.module && query.module !== "all") {
      filter.module = query.module;
    }

    if (query.action && query.action !== "all") {
      filter.action = query.action;
    }

    if (query.status && query.status !== "all") {
      filter.status = query.status;
    }

    if (query.startDate || query.endDate) {
      const createdAt: Record<string, Date> = {};
      if (query.startDate) createdAt.$gte = new Date(query.startDate);
      if (query.endDate) {
        const end = new Date(query.endDate);
        end.setHours(23, 59, 59, 999);
        createdAt.$lte = end;
      }
      filter.createdAt = createdAt;
    }

    return filter;
  }

  async listActivityLogs(query: {
    page?: number | undefined;
    limit?: number | undefined;
    search?: string | undefined;
    module?: string | undefined;
    action?: string | undefined;
    status?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
  }) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;
    const filter = this.buildActivityLogFilter(query);

    const [logs, total, modules, actions] = await Promise.all([
      ActivityLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ActivityLog.countDocuments(filter),
      ActivityLog.distinct("module"),
      ActivityLog.distinct("action"),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pageCount: Math.max(1, Math.ceil(total / limit)),
      },
      modules: modules.sort(),
      actions: actions.sort(),
    };
  }

  async exportActivityLogs(query: {
    search?: string | undefined;
    module?: string | undefined;
    action?: string | undefined;
    status?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
  }) {
    const filter = this.buildActivityLogFilter(query);
    return ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(5000)
      .lean();
  }
}

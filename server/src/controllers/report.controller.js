import asyncHandler from "../utils/asyncHandler.js";

import {
  getDashboardReport,
} from "../services/report.service.js";

export const dashboard = asyncHandler(
  async (req, res) => {
    const report =
      await getDashboardReport();

    res.status(200).json({
      success: true,
      report,
    });
  }
);
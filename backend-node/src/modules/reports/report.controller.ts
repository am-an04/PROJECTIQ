import { Request, Response, NextFunction } from 'express';
import { reportService } from './report.service';
import { sendSuccess } from '../../utils/response';

export const generateReportHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { data, format, projectId } = req.body;
    const report = await reportService.generateReport(data || {}, format || 'json', projectId);
    return sendSuccess(res, report, 'Report generated successfully');
  } catch (error) {
    next(error);
  }
};

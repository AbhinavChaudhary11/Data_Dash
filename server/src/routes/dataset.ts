import express, { Request, Response } from 'express';
import { loadDatasetProfile, loadDatasetData } from '../services/profileCreator';

const router = express.Router();

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const profile = loadDatasetProfile(id);
    
    if (!profile) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    res.json({ success: true, profile });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id/data', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { limit = '1000', offset = '0' } = req.query;
    
    const data = loadDatasetData(id);
    if (!data) {
      return res.status(404).json({ error: 'Dataset data not found' });
    }

    const limitNum = parseInt(limit as string);
    const offsetNum = parseInt(offset as string);
    const paginated = data.slice(offsetNum, offsetNum + limitNum);

    res.json({
      success: true,
      data: paginated,
      total: data.length,
      limit: limitNum,
      offset: offsetNum,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export { router as datasetRouter };


import express, { Request, Response } from 'express';
import { loadDatasetProfile, loadDatasetData } from '../services/profileCreator';
import { getAIRecommendations } from '../services/ai';
import { generateHeuristicSuggestions } from '../services/heuristics';

const router = express.Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { datasetId, useAI = false } = req.body;

    if (!datasetId) {
      return res.status(400).json({ error: 'datasetId is required' });
    }

    // Load profile and data
    const profile = loadDatasetProfile(datasetId);
    if (!profile) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    const data = loadDatasetData(datasetId);
    if (!data) {
      return res.status(404).json({ error: 'Dataset data not found' });
    }

    // Get recommendations
    let recommendations;
    if (useAI) {
      recommendations = await getAIRecommendations(profile, data, {
        useCache: true,
      });
    } else {
      recommendations = generateHeuristicSuggestions(profile);
    }

    res.json({
      success: true,
      recommendations,
      profile,
    });
  } catch (error: any) {
    console.error('Analyze error:', error);
    res.status(500).json({
      error: error.message || 'Failed to analyze dataset',
    });
  }
});

export { router as analyzeRouter };


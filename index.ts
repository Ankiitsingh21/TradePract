import express, { Request, Response } from 'express';
import { NSEClient as NSE, BSE } from 'nse-bse-api';

const app = express();
const nse = new NSE('./stocks', { timeout: 30000 });
const bse = new BSE();

interface SymbolParams { symbol: string; }
interface ScripParams { scrip: string; }


process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (err: any) => {
  console.error('Unhandled Rejection:', err.message);
});

// 1. NSE — Single stock quote
app.get('/nse/stock/:symbol', async (req: Request<SymbolParams>, res: Response) => {
  try {
    const data = await nse.equityQuote(req.params.symbol);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. NSE — Search symbol
app.get('/nse/search', async (req: Request, res: Response) => {
  try {
    const q = req.query.q as string;
    const data = await nse.market.lookup(q);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. NSE — Market status
app.get('/nse/market/status', async (_req: Request, res: Response) => {
  try {
    const data = await nse.market.getStatus();
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. NSE — Historical data
app.get('/nse/stock/:symbol/history', async (req: Request<SymbolParams>, res: Response) => {
  try {
    const data = await nse.historical.fetchEquityHistoricalData({
      symbol: req.params.symbol,
      from_date: new Date(req.query.start as string),
      to_date: new Date(req.query.end as string)
    });
    res.json(data);
  } catch (err: any) {
    // Don't crash — return error gracefully
    res.status(503).json({ 
      error: 'NSE blocked this request. Try again after 30 seconds.',
      detail: err.message 
    });
  }
});

// 5. NSE — Option chain
app.get('/nse/options/:symbol', async (req: Request<SymbolParams>, res: Response) => {
  try {
    const data = await nse.options.getOptionChain(req.params.symbol);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. NSE — Current IPOs
app.get('/nse/ipo', async (_req: Request, res: Response) => {
  try {
    const data = await nse.ipo.listCurrentIPO();
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. BSE — Single stock quote (by scrip code)
app.get('/bse/stock/:scrip', async (req: Request<ScripParams>, res: Response) => {
  try {
    const data = await bse.quote(req.params.scrip);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 8. BSE — Top gainers
app.get('/bse/gainers', async (_req: Request, res: Response) => {
  try {
    const data = await bse.gainers();
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 9. BSE — Top losers
app.get('/bse/losers', async (_req: Request, res: Response) => {
  try {
    const data = await bse.losers();
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 10. BSE — Search symbol
app.get('/bse/search', async (req: Request, res: Response) => {
  try {
    const data = await bse.lookupSymbol(req.query.q as string);
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('Running on port 3000'));
export type Preferences = { assets: string[]; contentTypes: string[]; riskLevel: string };
export type Coin = { symbol: string; name: string; price: number; change: number; tone: string };
export type PortfolioSnapshot = { history: number[]; currentValue: number; startValue: number; gain: number; change: number; liveHistory: boolean };
export type Insight = { id: string; title: string; body: string };
export type Story = { id: string; title: string; summary: string; source: string; url: string; imageUrl?: string };
export type Meme = { id: string; headline: string; line1: string; line2: string; imageUrl?: string; live?: boolean };
export type Vote = "up" | "down";
export type VoteHandler = (id: string, value: Vote, contentType?: string) => void;
